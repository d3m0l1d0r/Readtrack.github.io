import {cloudProjection,materialize,freshSyncState,queueChanges,reconcile,acknowledge,applyIntent} from './sync-model.mjs';
import {normalizeWorkspace} from './workspace-model.mjs';
import {validateBackup} from './validation.js';
const stores=['books','sessions','highlights','covers','documents','settings'];
const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b))):x);
// JSON object order is not significant; array order, binary strings and IDs are.
const comparable=snapshot=>canonical(Object.fromEntries(Object.entries(snapshot).map(([key,value])=>[key,key==='readtrack_v1'||key.startsWith('knowledge-os.highlights.v1.')?JSON.parse(value):value])));
const owned=k=>String(k).startsWith('entity:')||String(k).startsWith('kv:');
const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const completed=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=()=>no(t.error||Error('Transação cancelada.'));t.onerror=()=>{};});
export function project(snapshot){
 const result=Object.fromEntries(stores.map(s=>[s,new Map()]));
 for(const [key,value] of Object.entries(snapshot)){
  if(key==='readtrack_v1'){
   const {books=[],articles=[],sessions=[],...meta}=JSON.parse(value);
   result.settings.set('entity:library',meta);
   for(const [kind,items] of [['books',books],['articles',articles]])items.forEach((item,index)=>{
    const {cover,pdfData,...data}=item;
    result.books.set(item.id,{kind,index,data,cover:cover!==undefined,pdf:pdfData!==undefined});
    if(cover!==undefined)result.covers.set(item.id,cover);
    if(pdfData!==undefined)result.documents.set(item.id,pdfData);
   });
   sessions.forEach((item,index)=>result.sessions.set(String(index),item));
  }else if(key.startsWith('knowledge-os.highlights.v1.')){
   result.settings.set('entity:notes:'+key,true);
   JSON.parse(value).forEach((note,index)=>result.highlights.set(JSON.stringify([key,index]),{key,index,note}));
  }else result.settings.set('kv:'+key,value);
 }
 return result;
}
export function assemble(parts){
 const snapshot={};const settings=parts.settings;
 for(const [key,value] of settings)if(key.startsWith('kv:'))snapshot[key.slice(3)]=value;
 const meta=settings.get('entity:library');
 if(meta){const library={...meta,books:[],articles:[],sessions:[...parts.sessions].sort((a,b)=>Number(a[0])-Number(b[0])).map(([,v])=>v)};
  for(const [id,item] of [...parts.books].sort((a,b)=>a[1].index-b[1].index)){
   const data={...item.data};if(item.cover)data.cover=parts.covers.get(id);if(item.pdf)data.pdfData=parts.documents.get(id);library[item.kind].push(data);
  }snapshot.readtrack_v1=JSON.stringify(library);
 }
 for(const key of settings.keys())if(key.startsWith('entity:notes:'))snapshot[key.slice(13)]='[]';
 const grouped=new Map();
 for(const {key,index,note} of parts.highlights.values()){if(!grouped.has(key))grouped.set(key,[]);grouped.get(key)[index]=note;}
 for(const [key,list] of grouped)snapshot[key]=JSON.stringify(list);
 return snapshot;
}
async function readParts(t){return Object.fromEntries(await Promise.all(stores.map(async name=>{
 const s=t.objectStore(name);const [keys,values]=await Promise.all([request(s.getAllKeys()),request(s.getAll())]);return [name,new Map(keys.map((key,i)=>[key,values[i]]))];
})));}
function apply(t,before,after){for(const name of stores){const s=t.objectStore(name),a=before[name],b=after[name];for(const key of a.keys())if(!b.has(key)&&key!=='entity:verified'&&!(name==='documents'&&String(key).startsWith('local:'))&&(name!=='settings'||owned(key)))s.delete(key);for(const [key,value] of b)if(JSON.stringify(a.get(key))!==JSON.stringify(value))s.put(value,key);}}
export async function createRepository(db,{syncEnabled=false}={}){
 let parts=await readParts(db.transaction(stores));
 if(!parts.settings.get('entity:verified')){
  const t=db.transaction(['records',...stores],'readwrite'),done=completed(t);
  try{
   const s=t.objectStore('records'),keys=await request(s.getAllKeys()),values=await request(s.getAll());
   const source=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));if(!keys.length&&db.name==='knowledge-os')for(const k of Object.keys(localStorage))if(/^(knowledge-os\.|readtrack_)/.test(k))source[k]=localStorage.getItem(k);source.schema??='1';
   const normalized=validateBackup(source),next=project(normalized);apply(t,parts,next);
   const checked=assemble(await readParts(t));
   if(comparable(validateBackup(checked))!==comparable(normalized))throw Error('A verificação da migração falhou.');
   t.objectStore('settings').put(true,'entity:verified');s.clear();await done;
   parts=await readParts(db.transaction(stores));
  }catch(error){try{t.abort();}catch{}await done.catch(()=>{});throw error;}
 }
 let snapshot=assemble(parts),queue=Promise.resolve(),journal=parts.settings.get('sync:journal')||freshSyncState();
 let stamp=parts.settings.get('change:stamp');
 const run=fn=>{const task=queue.then(()=>{
  const locked=async()=>{const current=await request(db.transaction('settings').objectStore('settings').get('change:stamp'));if(current!==stamp){parts=await readParts(db.transaction(stores));snapshot=assemble(parts);journal=parts.settings.get('sync:journal')||freshSyncState();stamp=parts.settings.get('change:stamp');}return fn();};
  return globalThis.navigator?.locks?globalThis.navigator.locks.request('readtrack-db:'+db.name,locked):locked();
 });queue=task.catch(()=>{});return task;};
 async function replace(next,restoring=false,remoteJournal=null,purgeFiles=false){
  const localFiles=new Map([...parts.documents].filter(([k])=>String(k).startsWith('local:')));
  if(syncEnabled&&!purgeFiles){
   for(const [id,entry] of parts.books)if(entry.data.pdfKey&&parts.documents.has(id))localFiles.set('local:'+entry.data.pdfKey,parts.documents.get(id));
   if(next.readtrack_v1){
    const library=JSON.parse(next.readtrack_v1);
    for(const book of [...(library.books||[]),...(library.articles||[])])if(!book.pdfData&&book.pdfKey&&localFiles.has('local:'+book.pdfKey))book.pdfData=localFiles.get('local:'+book.pdfKey);
    next={...next,readtrack_v1:JSON.stringify(library)};
   }
  }
  const workspace=next['readtrack.workspace.v1']?normalizeWorkspace(JSON.parse(next['readtrack.workspace.v1'])):null;
  const normalized=validateBackup(next),after=project(normalized),t=db.transaction(stores,'readwrite'),done=completed(t);
  const updated=remoteJournal||structuredClone(journal);
  if(syncEnabled&&!remoteJournal)queueChanges(updated,cloudProjection(snapshot),cloudProjection(normalized));
  const nextStamp=crypto.randomUUID();
  t.objectStore('settings').put(nextStamp,'change:stamp');
  const studyChanged=Object.keys({...snapshot,...normalized}).some(key=>snapshot[key]!==normalized[key]);
  if(studyChanged)t.objectStore('settings').put(nextStamp,'backup:revision');
  apply(t,parts,after);if(syncEnabled){if(purgeFiles){for(const key of localFiles.keys())t.objectStore('documents').delete(key);}else for(const [key,value] of localFiles){const bound=[...after.books].some(([id,item])=>item.data.pdfKey===key.slice(6)&&after.documents.has(id));if(bound){if(parts.documents.has(key))t.objectStore('documents').delete(key);}else{if(parts.documents.get(key)!==value)t.objectStore('documents').put(value,key);after.documents.set(key,value);}}}if(workspace)t.objectStore('settings').put(workspace,'readtrack.workspace.v1');if(syncEnabled)t.objectStore('settings').put(updated,'sync:journal');await done;
  const native=new Map([...parts.settings].filter(([k])=>!owned(k)));for(const [k,v] of native)after.settings.set(k,v);after.settings.set('entity:verified',true);
  if(syncEnabled)after.settings.set('sync:journal',updated);if(workspace)after.settings.set('readtrack.workspace.v1',workspace);
  stamp=nextStamp;after.settings.set('change:stamp',stamp);parts=after;snapshot=normalized;journal=updated;return {...snapshot};
 }
 // Envio e confirmação de lotes alteram somente o diário da sincronização.
 async function persistJournal(next){
  const nextStamp=crypto.randomUUID();
  const transaction=db.transaction('settings','readwrite');
  const done=completed(transaction), settings=transaction.objectStore('settings');
  settings.put(next,'sync:journal');
  settings.put(nextStamp,'change:stamp');
  await done;
  parts.settings.set('sync:journal',next);
  parts.settings.set('change:stamp',nextStamp);
  journal=next;
  stamp=nextStamp;
  return {...snapshot};
 }
 return {
  snapshot:()=>({...snapshot}),
  write(key,value){const base={...snapshot};return run(()=>{let next={...(syncEnabled?base:snapshot)};if(value===null)delete next[key];else next[key]=value;if(syncEnabled)next=applyIntent(snapshot,base,next);return replace(next);});},
  restore(data){return run(()=>replace(data,true));},
  reload(){return run(()=>({...snapshot}));},
  syncState(){return run(()=>structuredClone(journal));},
  reconcile(rows){return run(()=>{const result=reconcile(structuredClone(journal),cloudProjection(snapshot),rows);return replace(materialize(snapshot,result.records),true,result.state);});},
  synced(at){return run(()=>{const next=structuredClone(journal);next.lastSync=at;return persistJournal(next);});},
  markBatchSent(jobs){return run(()=>{
    const next=structuredClone(journal);
    for(const job of jobs)next.sent[job.key]=job;
    return persistJournal(next);
  });},
  finishBatch(jobs,rows){return run(()=>{
    let next=structuredClone(journal);
    const submitted=new Map(jobs.map(job=>[job.key,job]));
    const conflicts=[];
    for(const row of rows){
      if(row.applied)next=acknowledge(next,submitted.get(row.key),row);
      else conflicts.push(row);
    }
    if(!conflicts.length)return persistJournal(next);
    const merged=reconcile(next,cloudProjection(snapshot),conflicts);
    return replace(materialize(snapshot,merged.records),true,merged.state);
  });},
  eraseStudies(){return run(()=>{
   const state=structuredClone(journal),keep=new Map([...cloudProjection(snapshot)].filter(([,v])=>['setting','preference'].includes(v.type)));
   for(const key of new Set([...cloudProjection(snapshot).keys(),...Object.keys(state.shadow),...Object.keys(state.outbox)]))if(!keep.has(key))state.outbox[key]={key,payload:null,mutation:crypto.randomUUID()};
   state.conflicts={};return replace(materialize({schema:'1'},keep),true,state,true);
  });},
  resolveConflict(id,choice){return run(()=>{
   const next=structuredClone(journal),conflict=next.conflicts[id];if(!conflict)throw Error('Conflito já resolvido.');
   const map=cloudProjection(snapshot),before=new Map(map),value=conflict.data[choice];
   if(value)map.set(conflict.data.recordKey,value);else map.delete(conflict.data.recordKey);
   queueChanges(next,before,map);delete next.conflicts[id];next.outbox[id]={key:id,payload:null,mutation:crypto.randomUUID()};
   return replace(materialize(snapshot,map),true,next);
  });},
 };
}
