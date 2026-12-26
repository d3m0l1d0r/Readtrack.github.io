import Dexie from 'dexie';
// A versão existente continua sob controle da migração transacional do ReadTrack.
export async function abrirExistente(nome:string){
  const db=new Dexie(nome,{allowEmptyDB:false});
  await db.open();
  return db;
}
export async function lerLotes(db:Dexie,tabela:string,receber:(key:string,value:unknown)=>void) {
  const table=db.table(tabela);
  let cursor:string|undefined;
  for(;;){
    const page=cursor===undefined?table.orderBy(':id'):table.where(':id').above(cursor);
    const keys=await page.limit(500).primaryKeys() as string[];
    if(!keys.length)return;
    const values=await table.bulkGet(keys);
    keys.forEach((key,i)=>receber(key,values[i]));
    if(keys.length<500)return;
    cursor=keys[keys.length-1];
  }
}
