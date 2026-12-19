import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
test('install manifest has local standalone entry and actual square PNG icons',async()=>{
 const manifest=JSON.parse(await fs.readFile('manifest.webmanifest','utf8'));assert.equal(manifest.name,'ReadTrack');assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
 for(const icon of manifest.icons){const file=await fs.readFile(icon.src);assert.equal(file.subarray(1,4).toString(),'PNG');const n=Number(icon.sizes.split('x')[0]);assert.equal(file.readUInt32BE(16),n);assert.equal(file.readUInt32BE(20),n);}
});
test('service worker only handles same-origin requests and precaches existing shell modules, not OCR',async()=>{
 const handlers={};let precached=[];const code=await fs.readFile('sw.js','utf8');const context={self:{location:{origin:'https://readtrack.example',href:'https://readtrack.example/sw.js'},addEventListener:(name,handler)=>handlers[name]=handler},URL,Request,caches:{open:async()=>({addAll:async files=>{assert(files.every(file=>file.cache==='no-store'));precached=files.map(file=>new URL(file.url).pathname.slice(1)||'./')}})}};
 vm.runInNewContext(code,context);await new Promise(resolve=>handlers.install({waitUntil:p=>p.then(resolve)}));
 assert(precached.includes('index.html'));assert(precached.some(p=>p.startsWith('assets/app/')));assert(!precached.some(p=>/por.traineddata|tesseract|worker.min/.test(p)));
 for(const file of precached.filter(p=>p!=='./'))await fs.access(file);
 let handled=false;handlers.fetch({request:{method:'GET',url:'https://unrelated.example/image'},respondWith:()=>handled=true});assert.equal(handled,false);
});
test('online navigation uses the latest document and falls back to the cached shell offline',async()=>{
 const code=await fs.readFile('sw.js','utf8');
 for(const offline of [false,true]){
  const handlers={};let response;
  const context={self:{location:{origin:'https://readtrack.example',href:'https://readtrack.example/sw.js'},addEventListener:(name,handler)=>handlers[name]=handler},URL,fetch:async()=>{if(offline)throw Error('Offline');return 'latest document';},caches:{open:async()=>({match:async()=> 'offline shell'})}};
  vm.runInNewContext(code,context);
  handlers.fetch({request:{method:'GET',mode:'navigate',url:'https://readtrack.example/'},respondWith:p=>response=p});
  assert.equal(await response,offline?'offline shell':'latest document');
 }
});
