import 'fake-indexeddb/auto';
import {test,expect} from 'vitest';
import Dexie from 'dexie';
import {abrirExistente,lerLotes} from '../src/data/db';
test('consulta local lê 1001 sessões em ordem de chave sem perder itens nas fronteiras',async()=>{
  const db=new Dexie('readtrack-qa-lotes');db.version(1).stores({sessions:''});
  const ids=Array.from({length:1001},(_,i)=>String(i).padStart(4,'0'));
  await db.table('sessions').bulkAdd(ids.map(id=>({id})),ids);db.close();
  const local=await abrirExistente('readtrack-qa-lotes');const vistos:string[]=[];
  await lerLotes(local,'sessions',chave=>vistos.push(chave));
  expect(vistos).toEqual(ids);local.close();await Dexie.delete('readtrack-qa-lotes');
});
