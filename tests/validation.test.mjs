import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import fs from 'node:fs/promises';
const bundled = await build({entryPoints:['src/validation.js'],bundle:true,format:'esm',write:false});
const validation = await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64'));
const library = () => ({books:[{id:'legacy-1',title:'Livro <seguro>',category:'Categoria antiga',totalPages:'100',currentPage:'12',cover:''}],sessions:[],articles:[],goals:[],set:{nav:'topo-mini'}});
test('supports legacy numeric values and preserves book identity and category',()=>{
 const result=validation.normalizeLibrary(library());assert.equal(result.books[0].currentPage,12);assert.equal(result.books[0].id,'legacy-1');assert.equal(result.books[0].category,'Categoria antiga');
});
test('rejects attribute injection in document identifiers',()=>{
 const value=library();value.books[0].id='x" onmouseover="alert(1)';assert.throws(()=>validation.normalizeLibrary(value));
});
test('rejects executable or remote cover URLs',()=>{
 for(const url of ['javascript:alert(1)','x" onerror="alert(1)','https://tracker.invalid/image.png','data:image/svg+xml,<svg onload="alert(1) />']){
  const value=library();value.books[0].cover=url;assert.throws(()=>validation.normalizeLibrary(value));assert.equal(validation.safeCover(url),'');
 }
 assert.equal(validation.safeCover('data:image/png;base64,aGVsbG8='),'data:image/png;base64,aGVsbG8=');
});
test('rejects numeric and date attribute injection',()=>{
 const value=library();value.books[0].totalPages='0" autofocus onfocus="alert(1)';assert.throws(()=>validation.normalizeLibrary(value));value.books[0].totalPages=100;value.books[0].startDate='x" onmouseover="alert(1)';assert.throws(()=>validation.normalizeLibrary(value));
});
test('validates complete backups before restoration',()=>{
 const valid={schema:'1',readtrack_v1:JSON.stringify(library())};assert.equal(JSON.parse(validation.validateBackup(valid).readtrack_v1).books.length,1);
 assert.throws(()=>validation.validateBackup({schema:'1',readtrack_v1:'{"books":[],"sessions":{}}'}));
 assert.throws(()=>validation.validateBackup({schema:'1','knowledge-os.highlights.v1.x':'[{}]'}));
 assert.throws(()=>validation.validateBackup({schema:'1',readtrack_timer:'{"mode":"work","cycles":"<img onerror=alert(1)>"}'}));
});
test('production pages carry metadata and deployed local SEO assets',async()=>{
 for(const path of ['index.html','leitura.html','demo.html','sobre.html','privacidade.html','termos.html','contato.html']){
  const html=await fs.readFile(path,'utf8');
  for(const pattern of [/<title>.+?<\/title>/,/<meta name="description"/,/property="og:title"/,/property="og:description"/,/property="og:image"/,/rel="icon"/,/rel="canonical"/])assert.match(html,pattern,path);
  assert.doesNotMatch(html.slice(0,html.indexOf('</head>')),/name="robots" content="noindex/);
 }
 assert.match(await fs.readFile('robots.txt','utf8'),/Sitemap: https:\/\/d3m0l1d0r.github.io\/Readtrack.github.io\/sitemap.xml/);
 for(const path of ['assets/social-preview.png','assets/favicon.svg','sitemap.xml'])assert.ok((await fs.stat(path)).size>0);
});
test('active Pomodoro duration and cycle target survive restore without changing legacy timers',()=>{
 const timer={mode:'work',running:true,done:false,rem:60000,phaseDuration:60000,cycleTarget:4};
 const normalized=validation.normalizeTimer(timer);assert.equal(normalized.phaseDuration,60000);assert.equal(normalized.cycleTarget,4);
 assert.equal(validation.normalizeTimer({mode:'work',running:false}).phaseDuration,undefined);
});
