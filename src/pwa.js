import {confirmDialog} from "./dialogs.js";
let promptEvent,registration;
addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;dispatchEvent(new Event('readtrack-installable'));});
export function registerPwa(){
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{registration=r;const announce=()=>dispatchEvent(new Event('readtrack-pwa-status'));announce();r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',announce));navigator.serviceWorker.ready.then(announce);r.update().catch(()=>{});}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(sessionStorage.getItem('readtrack-updating')){sessionStorage.removeItem('readtrack-updating');location.reload();}});
}
export function pwaSettings(doc,parent){
 const section=doc.createElement('section');section.className='settings-card';
 section.innerHTML='<h3>Instalação e offline</h3><p data-pwa-state role="status"></p><button type="button" data-install>Instalar ReadTrack</button><button type="button" data-update>Verificar atualização</button>';
 parent.append(section);const state=section.querySelector('[data-pwa-state]'),install=section.querySelector('[data-install]');
 function refresh(){install.disabled=!promptEvent;state.textContent=(registration?.waiting?'Nova versão pronta. Use Verificar atualização para aplicar quando terminar suas edições. ':navigator.serviceWorker?.controller?'Aplicativo preparado para uso offline. ':'O uso offline será preparado após o primeiro carregamento. ')+(promptEvent?'Instalação opcional disponível.':'Use o menu do navegador para adicionar à tela inicial.');}
 refresh();addEventListener('readtrack-installable',refresh);addEventListener('readtrack-pwa-status',refresh);
 install.onclick=async()=>{if(promptEvent){await promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;refresh();}};
 const update=section.querySelector('[data-update]');
 update.onclick=async()=>{
   update.disabled=true;state.textContent='Verificando e preparando a atualização…';
   try{
     registration ||= await navigator.serviceWorker?.getRegistration();
     await registration?.update();
     const worker=registration?.installing;
     if(worker)await new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>finish(Error('A atualização ainda está sendo preparada.')),60000);
       function finish(error){clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve();}
       function check(){if(worker.state==='installed'||worker.state==='activated')finish();else if(worker.state==='redundant')finish(Error('Falha ao preparar a atualização.'));}
       worker.addEventListener('statechange',check);check();
     });
     if(registration?.waiting){
       if(!await confirmDialog('Atualizar agora? Conclua e salve edições abertas antes de continuar.',doc))return;
       sessionStorage.setItem('readtrack-updating','1');registration.waiting.postMessage('ACTIVATE');
     }else state.textContent='Você está com a versão mais recente disponível.';
   }catch{state.textContent='Não foi possível concluir a atualização. Confira a conexão e tente novamente. Sua versão offline continua disponível.';}
   finally{update.disabled=false;}
 };
}

export function persistenceSettings(doc,parent){
 const section=doc.createElement('section');section.className='settings-card';section.innerHTML='<h3>Armazenamento neste dispositivo</h3><p data-storage-status role="status">Verificando proteção…</p><button type="button">Verificar proteção</button>';
 parent.append(section);const output=section.querySelector('p'),button=section.querySelector('button');
 async function refresh(request=false){button.disabled=true;try{if(!navigator.storage?.persisted){output.textContent='O navegador não informa proteção de armazenamento. Exporte backups regularmente.';return;}if(request)await navigator.storage.persist();const persisted=await navigator.storage.persisted(),estimate=await navigator.storage.estimate();output.textContent=(persisted?'Persistência concedida.':'Persistência não concedida pelo navegador.')+' '+(estimate.usage?Math.ceil(estimate.usage/1048576)+' MiB utilizados. ':'')+'Manter backups continua sendo importante.';}catch{output.textContent='Não foi possível consultar a proteção. Seus dados continuam locais.';}finally{button.disabled=false;}}
 button.onclick=()=>refresh(true);refresh();
}
