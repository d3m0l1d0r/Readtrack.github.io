import {trackerReady,tracker} from './options.js';
import {startBackup} from './backup.js';
let readerPromise;
function notice(text){const message=document.querySelector('#message');message.textContent=text;message.hidden=false;setTimeout(()=>message.hidden=true,7000);}
function ensureReader(){return readerPromise??=import('./app.js').then(async module=>{await module.readerReady;return module;}).catch(error=>{readerPromise=null;notice('Não foi possível carregar o leitor. Tente novamente com conexão ou aguarde a preparação offline.');throw error;});}
startBackup(notice);
await trackerReady;
const api=tracker();
for(const [name,exportName] of [['inspect','inspectAttachment'],['encode','base64File'],['cover','pdfCover']])api[name]=async(...args)=>(await import('./attachments.js'))[exportName](...args);
api.onRead=(book,held,outside)=>{
 if(!held&&!book.pdfData)return false;
 ensureReader().then(()=>api.onRead(book,held,outside)).catch(()=>{});return true;
};
document.querySelector('#back').onclick=()=>{ensureReader().then(()=>api.resumeReader()).catch(()=>{});};
const input=document.querySelector('#file');input.onchange=()=>{if(input.files.length)ensureReader().then(()=>input.dispatchEvent(new Event('change'))).catch(()=>{});};
for(const id of ['open','intro-open'])document.getElementById(id).onclick=()=>input.click();
function tools(event){event.stopImmediatePropagation();ensureReader().then(()=>{window.removeEventListener('study-settings',tools,true);window.dispatchEvent(new CustomEvent('study-settings',{detail:event.detail}));}).catch(()=>{});}
window.addEventListener('study-settings',tools,true);
