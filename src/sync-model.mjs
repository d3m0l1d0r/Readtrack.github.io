// Explicit projection: PDFs, auth tokens, OCR caches and running timers never enter this map.
const pick=(value,fields)=>Object.fromEntries(fields.filter(k=>value[k]!==undefined).map(k=>[k,value[k]]));
const fields={
 book:['id','title','author','category','summary','otherSources','sources','totalPages','currentPage','status','startDate','finishDate','createdAt','lastReadAt','pdfKey','pdfName','pdfPage','publisher','publicationYear','edition','isbn','cover','coverMode','coverSource','coverWork','tags'],
 session:['id','bookId','startTime','duration','pagesRead','startPage','endPage','pomodoroCycles','source','manualDate'],
 goal:['id','type','target','name','deadline','manual','period','doneAt'],
 highlight:['id','page','text','comment','color','rects'],
 writing:['key','page','text','x','y','w'],
 note:['id','at','text'],
};
const settings=['nav','work','short','long','cycles','calendarGoal','habitFreeze','habitUnit','habitFrequency','habitAnchor','habitTimes','habitChapter','habitTarget'];
const preferences=new Set(['readtrack.theme','reader.autoFocus','reader.dates','reader.keepActive','focus.dock','focus.hide','readtrack.covers.auto','readtrack.workspace.v1','readtrack.experience','reader.showDates']);
const part=value=>encodeURIComponent(String(value));
export const same=(a,b)=>stable(a)===stable(b);
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
const parse=(value,fallback)=>{try{return JSON.parse(value)??fallback;}catch{return fallback;}};
export function cloudProjection(snapshot){
 const records=new Map(),library=parse(snapshot.readtrack_v1,{});
 const add=(key,type,data)=>records.set(key,{type,data});
 for(const [collection,type] of [['books','book'],['articles','article']])for(const item of library[collection]||[]){
  add(type+'/'+part(item.id),type,pick(item,fields.book));
  if(Array.isArray(item.notes))item.notes.forEach((n,i)=>add('note/'+part(item.id)+'/'+part(n.id||'legacy-'+i),'note',{bookId:item.id,...pick(n,fields.note),id:n.id||'legacy-'+i}));
 }
 // Legacy duplicate session ids remain distinct instead of silently dropping study time.
 const seen=new Map();
 for(const item of library.sessions||[]){const n=seen.get(item.id)||0;seen.set(item.id,n+1);add('session/'+part(item.id)+(n?'~'+n:''),'session',pick(item,fields.session));}
 for(const item of library.goals||[])add('goal/'+part(item.id),'goal',pick(item,fields.goal));
 for(const key of settings)if(library.set?.[key]!==undefined)add('setting/'+key,'setting',{key,value:library.set[key]});
 for(const [key,value] of Object.entries(snapshot)){
  if(key.startsWith('knowledge-os.highlights.v1.')){const pdf=key.slice(27);parse(value,[]).forEach((n,i)=>add('highlight/'+part(pdf)+'/'+part(n.id||'legacy-'+i),'highlight',{pdf,...pick(n,fields.highlight),id:n.id||'legacy-'+i}));}
  else if(key.startsWith('page-writing.')){const pdf=key.slice(13);parse(value,[]).forEach(n=>add('writing/'+part(pdf)+'/'+part(n.key),'writing',{pdf,...pick(n,fields.writing)}));}
  else if(key.startsWith('bookmarks.'))for(const page of parse(value,[]))add('bookmark/'+part(key.slice(10))+'/'+page,'bookmark',{pdf:key.slice(10),page});
  else if(key.startsWith('offset.'))add('position/'+part(key.slice(7)),'position',{pdf:key.slice(7),...pick(parse(value,{}),['x','y','page','zoom'])});
  else if(key.startsWith('knowledge-os.filename.'))add('filename/'+part(key.slice(22)),'filename',{pdf:key.slice(22),name:value});
  else if(preferences.has(key))add('preference/'+part(key),'preference',{key,value});
 }
 return records;
}
export function materialize(snapshot,records){
 const next={...snapshot},old=parse(snapshot.readtrack_v1,{books:[],articles:[],sessions:[],goals:[],set:{}}),library={...old,books:[],articles:[],sessions:[],goals:[],set:{...old.set}},localBooks=new Map([...(old.books||[]),...(old.articles||[])].map(b=>[b.id,b]));
 const highlights=new Map(),writing=new Map(),bookmarks=new Map(),notes=new Map();
 for(const key of Object.keys(next))if(/^(knowledge-os.highlights.v1\.|page-writing\.|bookmarks\.|offset\.|knowledge-os.filename\.)/.test(key)||preferences.has(key))delete next[key];
 for(const key of settings)delete library.set[key];
 for(const {type,data:d} of records.values()){
  if(type==='book'||type==='article'){
   const existing=localBooks.get(d.id),item={...d,cover:d.cover||'',notes:[]};
   // Preserve a binary only when the fingerprint is unchanged. It is never reconstructed from cloud data.
   if(existing?.pdfData&&existing.pdfKey===d.pdfKey)item.pdfData=existing.pdfData;
   if(type==='article')item.kind='article';library[type==='book'?'books':'articles'].push(item);
  }else if(type==='session')library.sessions.push(d);
  else if(type==='goal')library.goals.push(d);
  else if(type==='setting'&&settings.includes(d.key))library.set[d.key]=d.value;
  else if(type==='preference'&&preferences.has(d.key)&&typeof d.value==='string')next[d.key]=d.value;
  else if(type==='highlight'){const {pdf,...n}=d;const list=highlights.get(pdf)||[];list.push(n);highlights.set(pdf,list);}
  else if(type==='writing'){const {pdf,...n}=d;const list=writing.get(pdf)||[];list.push(n);writing.set(pdf,list);}
  else if(type==='bookmark'){const list=bookmarks.get(d.pdf)||[];list.push(d.page);bookmarks.set(d.pdf,list);}
  else if(type==='position'){const {pdf,...position}=d;next['offset.'+pdf]=JSON.stringify(position);}
  else if(type==='filename')next['knowledge-os.filename.'+d.pdf]=d.name;
  else if(type==='note'){const {bookId,...n}=d;const list=notes.get(bookId)||[];list.push(n);notes.set(bookId,list);}
 }
 for(const item of [...library.books,...library.articles])item.notes=(notes.get(item.id)||[]).sort((a,b)=>(a.at||0)-(b.at||0));
 for(const [pdf,items] of highlights)next['knowledge-os.highlights.v1.'+pdf]=JSON.stringify(items);
 for(const [pdf,items] of writing)next['page-writing.'+pdf]=JSON.stringify(items);
 for(const [pdf,items] of bookmarks)next['bookmarks.'+pdf]=JSON.stringify(items.sort((a,b)=>a-b));
 next.schema='1';next.readtrack_v1=JSON.stringify(library);return next;
}
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function mergePayload(base,local,remote){
 if(same(local,remote))return {value:local,conflict:false};
 if(same(base,local))return {value:remote,conflict:false};
 if(same(base,remote))return {value:local,conflict:false};
 if(object(local)&&object(remote)&&(!base||object(base))){
  let conflict=false;const value={};
  for(const key of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){
   if(["__proto__","constructor","prototype"].includes(key))continue;
   const result=mergePayload(base?.[key],local[key],remote[key]);conflict ||= result.conflict;if(result.value!==undefined)value[key]=result.value;
  }return {value,conflict};
 }
 // Concurrent edits to the same field keep the server value; the local version is archived for a deliberate choice.
 return {value:remote,conflict:true};
}
export function diffProjection(before,after){return [...new Set([...before.keys(),...after.keys()])].filter(key=>!same(before.get(key),after.get(key))).map(key=>[key,after.get(key)||null]);}
export function freshSyncState(){return {version:1,shadow:{},outbox:{},sent:{},conflicts:{},lastSync:0};}
export function queueChanges(state,before,after){
 for(const [key,payload] of diffProjection(before,after)){
  if(same(state.shadow[key]?.payload??null,payload)&&(!state.sent[key]||same(state.sent[key].payload,payload))){delete state.outbox[key];continue;}
  state.outbox[key]={key,payload,timestamp:Date.now(),mutation:crypto.randomUUID()};
 }
 return state;
}
export function reconcile(state,local,rows){
 const records=new Map(local);
 for(const row of rows){
  const {key,version}=row,remote=row.deleted?null:row.payload,previous=state.shadow[key];
  if(previous&&previous.version>=version)continue;
  const pending=state.outbox[key];
  if(pending&&row.mutation_id===pending.mutation){delete state.outbox[key];delete state.sent[key];}
  else if(pending&&row.mutation_id===state.sent[key]?.mutation){delete state.sent[key];}
  else if(pending){
   const merged=mergePayload(previous?.payload??null,pending.payload,remote);
   if(merged.conflict){
    const id='conflict/'+crypto.randomUUID(),conflict={type:'conflict',data:{recordKey:key,local:pending.payload,remote,at:new Date().toISOString()}};
    state.conflicts[id]=conflict;state.outbox[id]={key:id,payload:conflict,timestamp:Date.now(),mutation:crypto.randomUUID()};
   }
   if(same(merged.value,remote))delete state.outbox[key];else state.outbox[key]={key,payload:merged.value,timestamp:Date.now(),mutation:crypto.randomUUID()};
  }
  state.shadow[key]={version,payload:remote};
  const value=state.outbox[key]?state.outbox[key].payload:remote;
  if(key.startsWith('conflict/')){if(row.deleted)delete state.conflicts[key];else state.conflicts[key]=row.payload;}
  else if(value)records.set(key,value);else records.delete(key);
 }
 return {state,records};
}
export function acknowledge(state,job,row){
 state.shadow[job.key]={version:row.version,payload:row.deleted?null:row.payload};
 if(state.outbox[job.key]?.mutation===job.mutation)delete state.outbox[job.key];
 delete state.sent[job.key];return state;
}
export function assertOutbound(payload){
 const raw=JSON.stringify(payload);
 if(new TextEncoder().encode(raw).length>1000000)throw Error('Um registro excede 1 MB. Reduza a capa ou o texto para sincronizar.');
 if(/"(?:pdfData|pdfBytes|pdf_data|access_token|refresh_token|password)"\s*:/i.test(raw))throw Error('Arquivo ou credencial bloqueado na sincronização.');
 return payload;
}

export function applyIntent(latest,base,incoming,preferIncoming=true){
 const before=cloudProjection(base),changes=cloudProjection(incoming),result=cloudProjection(latest);
 for(const [key,value] of diffProjection(before,changes)){
  const merge=preferIncoming?mergePayload(before.get(key),result.get(key),value):mergePayload(before.get(key),value,result.get(key));
  if(merge.value)result.set(key,merge.value);else result.delete(key);
 }
 const next=materialize(latest,result),after=parse(next.readtrack_v1,{}),old=parse(base.readtrack_v1,{}),input=parse(incoming.readtrack_v1,{}),oldBooks=new Map([...(old.books||[]),...(old.articles||[])].map(b=>[b.id,b]));
 for(const item of [...(input.books||[]),...(input.articles||[])]){
  if(item.pdfData!==oldBooks.get(item.id)?.pdfData){const book=[...(after.books||[]),...(after.articles||[])].find(b=>b.id===item.id);if(book){if(item.pdfData)book.pdfData=item.pdfData;else delete book.pdfData;}}
 }
 for(const [key,value] of Object.entries(incoming))if(key!=='readtrack_v1'&&!same(base[key],value)&&!cloudProjection({[key]:value}).size)next[key]=value;
 for(const key of Object.keys(base))if(!(key in incoming)&&!cloudProjection({[key]:base[key]}).size)delete next[key];
 for(const key of ['lastPdf'])if(input[key]!==old[key])after[key]=input[key];
 next.readtrack_v1=JSON.stringify(after);return next;
}
