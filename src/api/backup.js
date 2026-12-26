import {validateBackup} from '../validation.js';
const key='backup:compact';
const setting=id=>new Promise((ok,no)=>{
  const r=window.studyDB.transaction('settings').objectStore('settings').get(id);
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
});
const get=()=>setting(key);
let active;
export async function createCopy(){
  if(active)return active;
  active=(async()=>{
    const worker=new Worker(new URL('assets/backup-worker.js',document.baseURI));
    try{
      const copy=await new Promise((ok,no)=>{
        worker.onerror=()=>no(Error('Falha ao iniciar o backup.'));
        worker.onmessage=({data})=>data.erro?no(Error(data.erro)):ok(data);
        worker.postMessage(window.studyDB.name);
      });
      await new Promise((ok,no)=>{
        const tx=window.studyDB.transaction('settings','readwrite');
        tx.objectStore('settings').put(copy,key);tx.oncomplete=ok;tx.onabort=()=>no(tx.error);
      });
      return copy;
    }finally{worker.terminate();}
  })().finally(()=>{active=null;});
  return active;
}
export async function inspectCopy(file){
  const data=JSON.parse(await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text());
  if(data.versao!==1)throw Error('Versão de backup incompatível.');
  const records=validateBackup(data.records),library=JSON.parse(records.readtrack_v1);
  const info=data.resumo;
  if(!info || !Number.isFinite(Date.parse(info.data)) || info.livros!==library.books.length || info.artigos!==library.articles.length || info.sessoes!==library.sessions.length)throw Error('Resumo inválido.');
  return {records,info};
}
export async function restoreCopy(data,merge){
  const current=window.records.snapshot();
  if(!merge){
    const incoming=JSON.parse(data.readtrack_v1),local=JSON.parse(current.readtrack_v1||'{}');
    const original=new Map([...(local.books||[]),...(local.articles||[])].map(b=>[b.id,b]));
    for(const book of [...incoming.books,...incoming.articles]){
      const old=original.get(book.id);
      if(old?.pdfData && old.pdfKey===book.pdfKey)book.pdfData=old.pdfData;
      if(old?.cover && !book.cover)book.cover=old.cover;
    }
    await window.records.restoreAsync({...data,readtrack_v1:JSON.stringify(incoming)});
    return;
  }
  const {cloudProjection,materialize}=await import('../sync-model.mjs');
  const incoming=cloudProjection(data), previous=cloudProjection(current);
  for(const [id,value] of previous){
    const restored=incoming.get(id);
    const incomingTime=Date.parse(restored?.data?.updated_at||'')||Number(restored?.data?.updatedAt)||0;
    const currentTime=Date.parse(value.data?.updated_at||'')||Number(value.data?.updatedAt)||0;
    if(!restored || currentTime>=incomingTime)incoming.set(id,value);
  }
  const next=materialize({...current,...data,readtrack_v1:current.readtrack_v1},incoming);
  await window.records.restoreAsync(next);
}
export function initCompactBackup(){
  async function cloudHistory(){
    const client=await window.readTrackAccount.client();
    const {data,error}=await client.rpc('readtrack_backup_days');
    if(error)throw error;return data;
  }
  async function cloudCopy(day){
    const client=await window.readTrackAccount.client(),map=new Map();
    let cursor='';
    while(true){
      const {data,error}=await client.rpc('readtrack_backup_page',{p_day:day,p_after:cursor});
      if(error)throw error;
      for(const row of data)map.set(row.key,row.payload);
      if(data.length<500)break;
      cursor=data.at(-1).key;
    }
    const {materialize}=await import('../sync-model.mjs');
    const records=materialize({schema:'1'},map),library=JSON.parse(records.readtrack_v1);
    const resumo={data:day+'T03:17:00Z',livros:library.books.length,artigos:library.articles.length,sessoes:library.sessions.length};
    return new Response(new Blob([JSON.stringify({versao:1,resumo,records})]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
  }
  window.compactBackup={createCopy,inspectCopy,restoreCopy,get,cloudHistory,cloudCopy};
  let scheduled=false;
  const run=async()=>{
    scheduled=false;
    const days=Number(window.records.getItem('backup.frequency')??1);
    if(!days)return;
    try{
      const library=window.records.getItem('readtrack_v1');
      // Uma biblioteca nova só tem preferências de apresentação.
      if(!library)return;
      const latest=await get();
      if(!latest || (Date.now()-Date.parse(latest.resumo.data)>days*86400000 && latest.revision!==await setting('backup:revision')))await createCopy();
    }catch{/* A criação manual apresenta o erro ao usuário. */}
  };
  function idle(){
    if(scheduled)return;scheduled=true;
    if(window.requestIdleCallback)requestIdleCallback(run,{timeout:10000});else setTimeout(run,1000);
  }
  idle();window.addEventListener('studychange',idle);
}
