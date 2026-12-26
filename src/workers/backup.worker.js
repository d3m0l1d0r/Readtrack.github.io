import {abrirExistente,lerLotes} from '../data/db.ts';
// Apenas registros de estudo. Os documentos binários nunca são lidos pelo worker.
async function collect(name) {
  const db=await abrirExistente(name);
  const records={schema:'1'}, books=[], articles=[], sessions=[], highlights=new Map();
  let revision;
  let meta={goals:[],set:{}};
  try {
    const stores=['settings','books','sessions','highlights'];
    await db.transaction('r',stores,async()=>{
      for(const store of stores)await lerLotes(db,store,(key,value)=>{
          if(store==='books')(value.kind==='articles'?articles:books).push(value);
          if(store==='sessions')sessions[Number(key)]=value;
          if(store==='settings'){
            if(key==='backup:revision')revision=value;
            if(key==='entity:library')meta=value;
            if(String(key).startsWith('kv:')&&!String(key).startsWith('kv:ocr.'))records[key.slice(3)]=value;
          }
          if(store==='highlights'){
            if(!highlights.has(value.key))highlights.set(value.key,[]);
            highlights.get(value.key)[value.index]=value.note;
          }
      });
    });
  } finally {db.close();}
  for(const [key,notes] of highlights)records[key]=JSON.stringify(notes);
  const ordered=items=>items.sort((a,b)=>a.index-b.index).map(item=>item.data);
  records.readtrack_v1=JSON.stringify({...meta,books:ordered(books),articles:ordered(articles),sessions});
  const resumo={livros:books.length,artigos:articles.length,sessoes:sessions.length,data:new Date().toISOString()};
  const raw=new Blob([JSON.stringify({versao:1,resumo,records})]);
  const blob=await new Response(raw.stream().pipeThrough(new CompressionStream('gzip'))).blob();
  return {blob,resumo,revision};
}
onmessage=async event=>{
  try{postMessage(await collect(event.data));}
  catch{postMessage({erro:'Não foi possível preparar a cópia neste navegador.'});}
};
