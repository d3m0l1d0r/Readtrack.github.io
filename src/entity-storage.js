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
 for(const {key,index,note} of parts.highlights.values()){const list=JSON.parse(snapshot[key]||'[]');list[index]=note;snapshot[key]=JSON.stringify(list);}
 return snapshot;
}
async function readParts(t){return Object.fromEntries(await Promise.all(stores.map(async name=>{
 const s=t.objectStore(name);const [keys,values]=await Promise.all([request(s.getAllKeys()),request(s.getAll())]);return [name,new Map(keys.map((key,i)=>[key,values[i]]))];
})));}
function apply(t,before,after){for(const name of stores){const s=t.objectStore(name),a=before[name],b=after[name];for(const key of a.keys())if(!b.has(key)&&key!=='entity:verified'&&(name!=='settings'||owned(key)))s.delete(key);for(const [key,value] of b)if(JSON.stringify(a.get(key))!==JSON.stringify(value))s.put(value,key);}}
export async function createRepository(db){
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
 let snapshot=assemble(parts),queue=Promise.resolve();
 async function replace(next,restoring=false){
  const workspace=restoring&&next['readtrack.workspace.v1']?normalizeWorkspace(JSON.parse(next['readtrack.workspace.v1'])):null;
  const normalized=validateBackup(next),after=project(normalized),t=db.transaction(stores,'readwrite'),done=completed(t);
  apply(t,parts,after);if(workspace)t.objectStore('settings').put(workspace,'readtrack.workspace.v1');await done;
  // Preserve settings managed by other modules, including file handles.
  const native=new Map([...parts.settings].filter(([k])=>!owned(k)));for(const [k,v] of native)after.settings.set(k,v);after.settings.set('entity:verified',true);
  parts=after;snapshot=normalized;
 }
 return {snapshot:()=>({...snapshot}),write(key,value){const task=queue.then(()=>{const next={...snapshot};if(value===null)delete next[key];else next[key]=value;return replace(next);});queue=task.catch(()=>{});return task;},restore(data){const task=queue.then(()=>replace(data,true));queue=task.catch(()=>{});return task;}};
}
