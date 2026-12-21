import test from 'node:test';import assert from 'node:assert/strict';
import {cloudProjection,materialize,mergePayload,diffProjection,freshSyncState,queueChanges,reconcile,acknowledge,applyIntent,assertOutbound} from '../src/sync-model.mjs';
const book=(value={})=>({id:'b',title:'Study',author:'Author',pdfKey:'fingerprint',pdfName:'local.pdf',pdfData:'PRIVATE_PDF_BYTES',...value});
const snapshot=(b=book())=>({schema:'1',readtrack_v1:JSON.stringify({books:[b],articles:[],sessions:[],goals:[],set:{nav:'mini'}}),'knowledge-os.highlights.v1.fingerprint':JSON.stringify([{id:'n',page:2,text:'Quote',comment:'Comment',color:'Azul',rects:[[0,0,.5,.1]]}]),'ocr.fingerprint.2':'PRIVATE_PAGE_CACHE','readtrack_timer':'PRIVATE_TIMER','auth':'PRIVATE_TOKEN','offset.fingerprint':JSON.stringify({page:2,y:.4,zoom:125})});
const payload=(value)=>({type:'book',data:{id:'b',title:value}});
const row=(version,value,mutation_id='remote')=>({key:'book/b',version,payload:value,deleted:value===null,mutation_id});
test('cloud projection is an allowlist and excludes every PDF, OCR cache, token and running timer',()=>{
 const source=snapshot(book({extra:{pdfData:'NESTED_PRIVATE'}})),cloud=cloudProjection(source),raw=JSON.stringify([...cloud]);
 for(const secret of ['PRIVATE_PDF_BYTES','PRIVATE_PAGE_CACHE','PRIVATE_TIMER','PRIVATE_TOKEN','NESTED_PRIVATE','pdfData'])assert(!raw.includes(secret));
 assert.equal(cloud.get('highlight/fingerprint/n').data.comment,'Comment');assert.equal(cloud.get('position/fingerprint').data.page,2);
 assert.doesNotThrow(()=>{for(const data of cloud.values())assertOutbound(data);});
 assert.throws(()=>assertOutbound({type:'book',data:{pdfData:'secret'}}));
});
test('materializing cloud data retains matching local PDFs and never assigns one to a different fingerprint',()=>{
 const source=snapshot(),map=cloudProjection(source);map.set('book/b',{type:'book',data:{...map.get('book/b').data,title:'New title'}});
 assert.equal(JSON.parse(materialize(source,map).readtrack_v1).books[0].pdfData,'PRIVATE_PDF_BYTES');
 map.get('book/b').data.pdfKey='different';assert.equal(JSON.parse(materialize(source,map).readtrack_v1).books[0].pdfData,undefined);
 assert.equal(JSON.parse(materialize({schema:'1'},map).readtrack_v1).books[0].pdfData,undefined);
});
test('independent concurrent fields merge and overlapping edits archive the local alternative',()=>{
 const base=payload('Old'),local={...base,data:{...base.data,author:'Author'}},remote=payload('Remote');
 const merged=mergePayload(base,local,remote);assert.equal(merged.conflict,false);assert.deepEqual(merged.value.data,{id:'b',title:'Remote',author:'Author'});
 const state=freshSyncState();state.shadow['book/b']={version:1,payload:base};state.outbox['book/b']={key:'book/b',payload:payload('Local'),mutation:'local'};
 const result=reconcile(state,new Map([['book/b',payload('Local')]]),[row(2,remote)]);
 assert.equal(result.records.get('book/b').data.title,'Remote');assert.equal(Object.keys(state.conflicts).length,1);assert.equal(Object.values(state.conflicts)[0].data.local.data.title,'Local');
 assert.equal(Object.keys(state.outbox).filter(k=>k.startsWith('conflict/')).length,1);
});
test('offline deletions survive stale pulls and conflict deletion cannot resurrect an archived record',()=>{
 const state=freshSyncState();state.shadow['book/b']={version:1,payload:payload('Old')};state.outbox['book/b']={key:'book/b',payload:null,mutation:'delete'};
 assert(!reconcile(state,new Map(),[row(1,payload('Old'))]).records.has('book/b'));
 const result=reconcile(state,new Map(),[row(2,null)]);assert(!result.records.has('book/b'));assert.equal(Object.keys(state.conflicts).length,0);
 state.conflicts['conflict/x']={};reconcile(state,new Map(),[{key:'conflict/x',version:1,payload:null,deleted:true,mutation_id:'x'}]);assert(!state.conflicts['conflict/x']);
});
test('in-flight acknowledgements preserve newer edits and lost responses do not create self conflicts',()=>{
 const state=freshSyncState(),job={key:'book/b',payload:payload('First'),mutation:'first'};
 state.shadow[job.key]={version:1,payload:payload('Old')};state.sent[job.key]=job;state.outbox[job.key]={key:job.key,payload:payload('Second'),mutation:'second'};
 reconcile(state,new Map([[job.key,payload('Second')]]),[row(2,payload('First'),'first')]);assert.equal(state.outbox[job.key].payload.data.title,'Second');assert.equal(Object.keys(state.conflicts).length,0);
 acknowledge(state,job,row(2,payload('First'),'first'));assert.equal(state.outbox[job.key].mutation,'second');
});
test('returning a field to its original value still queues a reversal of an in-flight write',()=>{
 const state=freshSyncState(),original=payload('Original'),changed=payload('Changed');state.shadow['book/b']={version:1,payload:original};state.sent['book/b']={key:'book/b',payload:changed,mutation:'first'};
 queueChanges(state,new Map([['book/b',changed]]),new Map([['book/b',original]]));assert.equal(state.outbox['book/b'].payload.data.title,'Original');
});
test('legacy duplicate session identifiers retain all study time in synchronization',()=>{
 const source=snapshot(),library=JSON.parse(source.readtrack_v1);library.sessions=[{id:'same',duration:100},{id:'same',duration:200}];source.readtrack_v1=JSON.stringify(library);
 const result=JSON.parse(materialize(source,cloudProjection(source)).readtrack_v1);assert.deepEqual(result.sessions.map(s=>s.duration),[100,200]);
});
test('concurrent local intentions preserve unrelated remote entities and local-only attachments',()=>{
 const base=snapshot(),latest=snapshot(),incoming=snapshot(book({currentPage:20}));const lib=JSON.parse(latest.readtrack_v1);lib.books.push({id:'new',title:'Another'});lib.books[0].author='Updated remotely';latest.readtrack_v1=JSON.stringify(lib);
 const result=JSON.parse(applyIntent(latest,base,incoming).readtrack_v1);assert.equal(result.books.length,2);assert.equal(result.books[0].author,'Updated remotely');assert.equal(result.books[0].currentPage,20);assert.equal(result.books[0].pdfData,'PRIVATE_PDF_BYTES');
});
