import {packager} from '@electron/packager';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=process.cwd();
const work=path.resolve('..','desktop-build');
const stage=path.join(work,'source');
await fs.rm(stage,{recursive:true,force:true});
await fs.mkdir(path.join(stage,'desktop','site'),{recursive:true});
for(const f of ['main.cjs','preferences-preload.cjs','eco-preload.cjs','connection.html','connection.css','connection.js','icon.png','icon.ico'])await fs.copyFile('desktop/'+f,path.join(stage,'desktop',f));
for(const name of await fs.readdir(root))if(/^(?:index|leitura|sobre|privacidade|termos|contato|demo)\.html$|\.(?:txt|md)$|^(?:worker\.min\.js|por\.traineddata\.gz|tesseract-core-lstm\.wasm\.js)$/.test(name))await fs.copyFile(name,path.join(stage,'desktop','site',name));
await fs.copyFile('src/vendor/LICENSE-qrcode',path.join(stage,'desktop','site','Eco-qrcode-LICENSE.txt'));
await fs.copyFile('src/vendor/LICENSE-jsqr',path.join(stage,'desktop','site','Eco-jsqr-LICENSE.txt'));
await fs.cp('assets',path.join(stage,'desktop','site','assets'),{recursive:true});
await fs.copyFile('DESKTOP.md',path.join(stage,'LEIA-ME.md'));
await fs.writeFile(path.join(stage,'package.json'),JSON.stringify({name:'readtrack-desktop',productName:'ReadTrack',version:'1.2.0',description:'Biblioteca e leitor de PDF para estudo',author:'André Colombo',main:'desktop/main.cjs',license:'UNLICENSED'}));
const platform=process.argv[2]||process.platform;
if(platform==='stage')process.exit(0);
const {version}=JSON.parse(await fs.readFile('node_modules/electron/package.json','utf8'));
const cache=process.env.ELECTRON_ZIP_DIR;
if(cache){
 const file='electron-v'+version+'-'+platform+'-x64.zip';
 const checks=JSON.parse(await fs.readFile('node_modules/electron/checksums.json','utf8'));
 if(createHash('sha256').update(await fs.readFile(path.join(cache,file))).digest('hex')!==checks[file])throw Error('Checksum do Electron inválido');
}
const outputs=await packager({dir:stage,out:path.join(work,'packages'),name:'ReadTrack',platform,arch:'x64',electronVersion:version,overwrite:true,asar:true,prune:false,icon:path.join(root,'desktop','icon'),...(cache?{electronZipDir:path.resolve(cache)}:{})});
console.log(outputs.join('\n'));
