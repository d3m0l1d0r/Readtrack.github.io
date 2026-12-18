let promptEvent,registration;
addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;dispatchEvent(new Event('readtrack-installable'));});
export function registerPwa(){
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{registration=r;r.update().catch(()=>{});}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(sessionStorage.getItem('readtrack-updating')){sessionStorage.removeItem('readtrack-updating');location.reload();}});
}
export function pwaSettings(doc,parent){
 const section=doc.createElement('section');section.className='settings-card';
 section.innerHTML='<h3>Instalação e offline</h3><p data-pwa-state role="status"></p><button type="button" data-install>Instalar ReadTrack</button><button type="button" data-update>Verificar atualização</button>';
 parent.append(section);const state=section.querySelector('[data-pwa-state]'),install=section.querySelector('[data-install]');
 function refresh(){install.disabled=!promptEvent;state.textContent=promptEvent?'Instalação opcional disponível.':'Use o menu do navegador para instalar ou adicionar à tela inicial.';}
 refresh();addEventListener('readtrack-installable',refresh);
 install.onclick=async()=>{if(promptEvent){await promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;refresh();}};
 section.querySelector('[data-update]').onclick=async()=>{try{await registration?.update();if(registration?.waiting){if(!confirm('Atualizar agora? Conclua e salve edições abertas antes de continuar.'))return;sessionStorage.setItem('readtrack-updating','1');registration.waiting.postMessage('ACTIVATE');}else state.textContent='Nenhuma atualização pronta. Se houver download em andamento, verifique novamente em instantes.';}catch{state.textContent='Sem conexão. Sua versão offline continua disponível.';}};
}
