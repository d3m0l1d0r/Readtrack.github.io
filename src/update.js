const button=document.querySelector('#apply-update');
const status=document.querySelector('#update-status');
function installed(registration){
  if(registration.waiting)return Promise.resolve(registration.waiting);
  const worker=registration.installing;
  if(!worker)return Promise.resolve(null);
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>finish(Error('O download está demorando. Confira sua conexão e tente novamente.')),60000);
    function finish(error){clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve(registration.waiting);}
    function check(){if(worker.state==='installed')finish();else if(worker.state==='redundant')finish(Error('Não foi possível preparar a atualização. Tente novamente.'));}
    worker.addEventListener('statechange',check);check();
  });
}
async function activate(worker){
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>finish(Error('A atualização não respondeu. Feche outras abas do ReadTrack e tente novamente.')),20000);
    function finish(error){clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',changed);error?reject(error):resolve();}
    function changed(){finish();}
    navigator.serviceWorker.addEventListener('controllerchange',changed,{once:true});
    worker.postMessage('ACTIVATE');
  });
}
button.onclick=async()=>{
  button.disabled=true;status.textContent='Preparando a versão mais recente…';
  try{
    if('serviceWorker' in navigator){
      const registration=await navigator.serviceWorker.getRegistration(new URL('./',location.href).href);
      if(registration){await registration.update();const waiting=await installed(registration);if(waiting)await activate(waiting);}
    }
    location.replace('./');
  }catch(error){status.textContent=error.message||'Confira sua conexão e tente novamente.';button.disabled=false;}
};
