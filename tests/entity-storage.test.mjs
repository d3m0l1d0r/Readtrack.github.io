import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const compiled=await build({entryPoints:['src/entity-storage.js'],bundle:true,format:'esm',write:false});
const {project,assemble}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'));
const snapshot=()=>({schema:'1',readtrack_v1:JSON.stringify({books:[{id:'b',title:'Livro',cover:'data:image/png;base64,YQ==',pdfData:'Yg==',currentPage:2}],articles:[{id:'a',title:'Artigo',cover:''}],sessions:[{id:'same',pagesRead:2},{id:'same',pagesRead:3}],goals:[],set:{nav:'mini'}}),'knowledge-os.highlights.v1.pdf':JSON.stringify([{id:'n',page:2,text:'Trecho',rects:[[0,0,1,1]],comment:'Comentário',color:'#abc123'}]),'offset.pdf':JSON.stringify({page:2,y:.2})});
test('entity projection preserves books, articles, duplicate legacy session ids and exact binary strings',()=>{
 const input=snapshot(),result=assemble(project(input));assert.deepEqual(JSON.parse(result.readtrack_v1),JSON.parse(input.readtrack_v1));assert.deepEqual(JSON.parse(result['knowledge-os.highlights.v1.pdf']),JSON.parse(input['knowledge-os.highlights.v1.pdf']));assert.equal(result['offset.pdf'],input['offset.pdf']);
});
test('book metadata changes do not alter cover, document or session partitions',()=>{
 const input=snapshot(),before=project(input),library=JSON.parse(input.readtrack_v1);library.books[0].currentPage=50;input.readtrack_v1=JSON.stringify(library);const after=project(input);
 for(const store of ['covers','documents','sessions','highlights'])assert.deepEqual(after[store],before[store]);assert.notDeepEqual(after.books,before.books);
});
test('empty highlight arrays remain explicit after reopening and cannot resurrect removed notes',()=>{
 const input=snapshot();input['knowledge-os.highlights.v1.pdf']='[]';assert.equal(assemble(project(input))['knowledge-os.highlights.v1.pdf'],'[]');
});
