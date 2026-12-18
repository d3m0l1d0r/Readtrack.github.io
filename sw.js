const CACHE='readtrack-shell-c4fa49c635ec393c',OCR='readtrack-ocr-v1',SHELL=["./","index.html","leitura.html","manifest.webmanifest","assets/icon-192.png","assets/icon-512.png","assets/favicon.svg"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('message',e=>{if(e.data==='ACTIVATE')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('readtrack-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
const ocr=/\/(worker.min.js|tesseract-core-lstm.wasm.js|por.traineddata.gz)$/.test(u.pathname);
if(ocr){e.respondWith(caches.open(OCR).then(async c=>{const cached=await c.match(e.request);if(cached)return cached;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return;}
e.respondWith(caches.open(CACHE).then(async c=>{const old=await c.match(e.request,{ignoreSearch:true});if(old)return old;try{return await fetch(e.request)}catch(error){if(e.request.mode==='navigate')return c.match('index.html');throw error}}));});