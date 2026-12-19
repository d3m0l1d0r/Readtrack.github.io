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
 section.querySelector('[data-update]').onclick=async()=>{try{await registration?.update();if(registration?.waiting){if(!confirm('Atualizar agora? Conclua e salve edições abertas antes de continuar.'))return;sessionStorage.setItem('readtrack-updating','1');registration.waiting.postMessage('ACTIVATE');}else state.textContent='Nenhuma atualização pronta. Se houver download em andamento, verifique novamente em instantes.';}catch{state.textContent='Sem conexão. Sua versão offline continua disponível.';}};
}

export function persistenceSettings(doc,parent){
 const section=doc.createElement('section');section.className='settings-card';section.innerHTML='<h3>Armazenamento neste dispositivo</h3><p data-storage-status role="status">Verificando proteção…</p><button type="button">Verificar proteção</button>';
 parent.append(section);const output=section.querySelector('p'),button=section.querySelector('button');
 async function refresh(request=false){button.disabled=true;try{if(!navigator.storage?.persisted){output.textContent='O navegador não informa proteção de armazenamento. Exporte backups regularmente.';return;}if(request)await navigator.storage.persist();const persisted=await navigator.storage.persisted(),estimate=await navigator.storage.estimate();output.textContent=(persisted?'Persistência concedida.':'Persistência não concedida pelo navegador.')+' '+(estimate.usage?Math.ceil(estimate.usage/1048576)+' MiB utilizados. ':'')+'Manter backups continua sendo importante.';}catch{output.textContent='Não foi possível consultar a proteção. Seus dados continuam locais.';}finally{button.disabled=false;}}
 button.onclick=()=>refresh(true);refresh();
}
