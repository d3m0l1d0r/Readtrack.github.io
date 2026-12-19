import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
test('install manifest has local standalone entry and actual square PNG icons',async()=>{
 const manifest=JSON.parse(await fs.readFile('manifest.webmanifest','utf8'));assert.equal(manifest.name,'ReadTrack');assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
 for(const icon of manifest.icons){const file=await fs.readFile(icon.src);assert.equal(file.subarray(1,4).toString(),'PNG');const n=Number(icon.sizes.split('x')[0]);assert.equal(file.readUInt32BE(16),n);assert.equal(file.readUInt32BE(20),n);}
});
test('service worker only handles same-origin requests and precaches existing shell modules, not OCR',async()=>{
 const handlers={};let precached=[];const code=await fs.readFile('sw.js','utf8');const context={self:{location:{origin:'https://readtrack.example'},addEventListener:(name,handler)=>handlers[name]=handler},URL,caches:{open:async()=>({addAll:async files=>{precached=files}})}};
 vm.runInNewContext(code,context);await new Promise(resolve=>handlers.install({waitUntil:p=>p.then(resolve)}));
 assert(precached.includes('index.html'));assert(precached.some(p=>p.startsWith('assets/app/')));assert(!precached.some(p=>/por.traineddata|tesseract|worker.min/.test(p)));
 for(const file of precached.filter(p=>p!=='./'))await fs.access(file);
 let handled=false;handlers.fetch({request:{method:'GET',url:'https://unrelated.example/image'},respondWith:()=>handled=true});assert.equal(handled,false);
});
