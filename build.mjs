import fs from "node:fs/promises";
import { build } from "esbuild";
import {PDF_RESOURCE_CACHE} from "./src/pdf-resources.mjs";
// PDF.js resources remain independent binary files, requested only by a PDF page.
for (const dir of ["cmaps", "standard_fonts"]) {
  const target="assets/pdfjs/"+dir;
  await fs.mkdir(target,{recursive:true});
  for (const name of await fs.readdir("node_modules/pdfjs-dist/"+dir))
    if (/\.(bcmap|ttf|pfb)$/.test(name)) await fs.copyFile("node_modules/pdfjs-dist/"+dir+"/"+name,target+"/"+name);
}
const names={flame:"flame",share:"share-2",copy:"copy",download:"download",scale:"scale",brain:"brain",compass:"compass",landmark:"landmark",flask:"flask-conical",heart:"heart-pulse",leaf:"leaf",code:"code-xml",sigma:"sigma",briefcase:"briefcase-business",coins:"coins",megaphone:"megaphone",graduation:"graduation-cap",feather:"feather",palette:"palette",flower:"flower-2",sparkles:"sparkles",person:"contact-round",globe:"globe",languages:"languages",ruler:"ruler",music:"music-2",activity:"activity",chef:"chef-hat",sprout:"sprout","bookmark-cover":"bookmark",layers:"layers","library-cover":"library-big",notebook:"notebook-pen",up:"chevron-up",down:"chevron-down",write:"type",outline:"list-tree",savePdf:"save",exit:"minimize-2",sun:"sun",moon:"moon",search:"search",bubble:"message-square-text",trash:"trash-2",eye:"eye",book:"book-open",folder:"folder-open",file:"file-text",left:"chevron-left",right:"chevron-right",minus:"minus",plus:"plus",panel:"panel-right",marker:"highlighter",close:"x",disk:"hard-drive",check:"check",note:"bookmark",reader:"book-open",dash:"layout-dashboard",lib:"library",read:"timer",goals:"flag",stats:"chart-column",hist:"calendar-days",set:"settings",more:"ellipsis"};
const icons={};
for(const [key,name] of Object.entries(names)){
 const svg=await fs.readFile("node_modules/lucide-static/icons/"+name+".svg","utf8");
 icons[key]=svg.slice(svg.indexOf("<svg")).replace("<svg",'<svg aria-hidden="true"');
}
await build({entryPoints:['src/workers/backup.worker.js'],bundle:true,minify:true,outfile:'assets/backup-worker.js'});
await build({entryPoints:['src/workers/estatisticas.worker.ts'],bundle:true,minify:true,outfile:'assets/statistics-worker.js'});
const dashboardBundle=await build({entryPoints:['src/dashboard.js'],bundle:true,format:'iife',write:false,minify:true,define:{APP_ICONS:JSON.stringify(icons)},target:'es2022',logLevel:'silent'});
await fs.rm('assets/app',{recursive:true,force:true});
const compiled=await build({
 plugins:[{name:'dashboard-runtime',setup(b){b.onResolve({filter:/^readtrack:dashboard$/},()=>({path:'runtime',namespace:'dashboard'}));b.onLoad({filter:/.*/,namespace:'dashboard'},()=>({contents:dashboardBundle.outputFiles[0].text,loader:'text'}));}}],
 define:{APP_ICONS:JSON.stringify(icons)},entryPoints:['src/boot.ts'],bundle:true,
 format:'esm',splitting:true,minify:true,write:true,outdir:'assets/app',entryNames:'[name]-[hash]',chunkNames:'chunks/[name]-[hash]',metafile:true,
 loader:{'.pdf':'base64'},logLevel:'silent',target:'es2022'
});
if(process.env.READTRACK_BUILD_REPORT)await fs.writeFile(process.env.READTRACK_BUILD_REPORT,JSON.stringify(compiled.metafile));
const entry=Object.entries(compiled.metafile.outputs).find(([,value])=>value.entryPoint==='src/boot.ts')[0];
const appFiles=Object.keys(compiled.metafile.outputs);
const tokens = await fs.readFile("src/design.css","utf8");
const components = await fs.readFile("src/style.css","utf8");
const reader = components.split("/* Dashboard components */")[0];
const shared = components.split("/* Shared components */")[1];
const css = [tokens,reader,shared,await fs.readFile("assets/workspace.css","utf8"),await fs.readFile("src/reading-space.css","utf8"),await fs.readFile("src/components.css","utf8")].join("\n");
let html = await fs.readFile("src/template.html", "utf8");
const theme = await fs.readFile("src/theme.js","utf8");
html = html
  .replace('<script src="src/theme.js"></script>',()=>"<script>"+theme+"</script>")
  .replace("/*STYLE*/", () => css)
  .replace('<script>/*APP*/</script>',()=>'<script type="module" src="'+entry+'"></script>');

html = html.replace('<meta name="robots" content="noindex,follow">','');

// The root is the application itself; no separate landing page or redirect.
await fs.writeFile("index.html", html);
// Legacy routes remain available as lightweight redirects to the single app shell.
function routePage(title,query='') {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="ReadTrack: leitura e estudo com dados locais."><meta property="og:title" content="${title}"><meta property="og:description" content="Leitura e estudo com dados locais."><meta property="og:image" content="https://d3m0l1d0r.github.io/Readtrack.github.io/assets/icon-512.png"><link rel="canonical" href="https://d3m0l1d0r.github.io/Readtrack.github.io/${query}"><link rel="icon" href="assets/favicon.svg"><meta http-equiv="refresh" content="0;url=./${query}"><script>const target=new URL('./',location.href);target.search=${JSON.stringify(query)}||location.search;target.hash=location.hash;location.replace(target.href);</script></head><body><a href="./${query}">Abrir ${title}</a></body></html>`;
}
await fs.writeFile('leitura.html',routePage('ReadTrack'));
await fs.writeFile('demo.html',routePage('ReadTrack — demonstração','?demo=1'));
// Keep the deployed OCR worker, engine and language model in lockfile parity.
for(const [source,target] of [
 ["tesseract.js/dist/worker.min.js","worker.min.js"],
 ["tesseract.js-core/tesseract-core-lstm.wasm.js","tesseract-core-lstm.wasm.js"],
 ["@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz","por.traineddata.gz"]
]) await fs.copyFile("node_modules/"+source,target);

const publicWorkspace=(await build({entryPoints:["src/workspace-public.js"],bundle:true,format:"iife",minify:true,write:false,logLevel:"silent"})).outputFiles[0].text;
await fs.writeFile("assets/workspace-public.js",publicWorkspace);

const fsUpdate=await fs.readFile('src/update.js','utf8');
await fs.writeFile('atualizar.html',(await fs.readFile('src/update-template.html','utf8')).replace('/*UPDATE*/',()=>fsUpdate));
// Version every shell build. User data stays in IndexedDB, never in CacheStorage.
const {createHash}=await import('node:crypto');
const shell=['assets/statistics-worker.js','assets/backup-worker.js','./','index.html','leitura.html','demo.html','atualizar.html','manifest.webmanifest','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable-512.png','assets/favicon.svg','assets/public-motion.js','assets/workspace-public.js','assets/workspace.css','src/design.css','src/theme.js','sobre.html','privacidade.html','termos.html','contato.html',...appFiles,...(await fs.readdir('assets/backgrounds')).map(n=>'assets/backgrounds/'+n)];
const version=createHash('sha256').update(html+JSON.stringify(appFiles)+fsUpdate+'network-first-navigation/no-store-precache-v1').digest('hex').slice(0,16);
const sw=`const CACHE='readtrack-shell-${version}',OCR='readtrack-ocr-v1',PDF=${JSON.stringify(PDF_RESOURCE_CACHE)},SHELL=${JSON.stringify(shell)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(new URL(url,self.location.href),{cache:'no-store'}))))));
self.addEventListener('message',e=>{if(e.data==='ACTIVATE')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith('readtrack-shell-')&&k!==CACHE)||(k.startsWith('readtrack-pdfjs-')&&k!==PDF))await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
if(e.request.mode==='navigate'){e.respondWith((async()=>{try{return await fetch(e.request,{cache:'no-store'})}catch(error){const cache=await caches.open(CACHE);return await cache.match(e.request,{ignoreSearch:true})||await cache.match('index.html')}})());return;}
const ocr=['worker.min.js','tesseract-core-lstm.wasm.js','por.traineddata.gz'].includes(u.pathname.split('/').pop());
const pdfResource=u.pathname.includes('/assets/pdfjs/');
if(ocr||pdfResource){e.respondWith(caches.open(ocr?OCR:PDF).then(async c=>{const cached=await c.match(e.request);if(cached)return cached;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return;}
e.respondWith(caches.open(CACHE).then(async c=>{const old=await c.match(e.request,{ignoreSearch:true});if(old)return old;try{return await fetch(e.request)}catch(error){if(e.request.mode==='navigate')return c.match('index.html');throw error}}));});`;
await fs.writeFile('sw.js',sw);
