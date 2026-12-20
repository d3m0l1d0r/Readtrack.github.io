import {coverTitle,coverSearchURL,coverImageURL,coverCandidates} from './cover-search-model.mjs';
const selected=new WeakMap(),cache=new Map();
let nextRequest=0,cooldown=0;
export const selectedOnlineCover=form=>selected.get(form)||null;
async function search(title,author,signal){
 const url=coverSearchURL(title,author),saved=cache.get(url);
 if(saved&&Date.now()-saved.time<600000)return saved.results;
 if(Date.now()<cooldown)throw Error('A busca está ocupada. Aguarde um minuto e tente novamente.');
 const pause=Math.max(0,nextRequest-Date.now());
 if(pause)await new Promise((ok,no)=>{const timer=setTimeout(done,pause);function done(){signal.removeEventListener('abort',abort);ok();}function abort(){clearTimeout(timer);no(new DOMException('Cancelado','AbortError'));}signal.addEventListener('abort',abort,{once:true});});
 signal.throwIfAborted();nextRequest=Date.now()+1100;
 const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(response.status===429){cooldown=Date.now()+60000;throw Error('A busca está ocupada. Aguarde um minuto e tente novamente.');}
 if(!response.ok)throw Error('Não foi possível consultar as capas agora. Tente novamente.');
 const results=coverCandidates(await response.json());cache.set(url,{time:Date.now(),results});if(cache.size>30)cache.delete(cache.keys().next().value);return results;
}
async function localImage(id,signal,doc){
 const response=await fetch(coverImageURL(id),{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error('Essa capa não está disponível. Escolha outra.');
 const blob=await response.blob();
 if(!/^image\/(jpeg|png|webp)$/i.test(blob.type)||!blob.size||blob.size>5*1024*1024)throw Error('A imagem da capa não é válida. Escolha outra.');
 const url=URL.createObjectURL(blob),image=new Image();
 try{
  image.src=url;await image.decode();signal.throwIfAborted();
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>16000000)throw Error('Imagem muito grande. Escolha outra capa.');
  const scale=Math.min(1,360/image.naturalWidth,540/image.naturalHeight),canvas=doc.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.85);
 }finally{URL.revokeObjectURL(url);}
}
export function setupCoverSearch(doc,records){
 let dispose=()=>{};
 function mount(){
  dispose();const form=doc.querySelector('#bf:not([data-k="art"])'),section=form?.querySelector('[data-online-covers]');if(!section)return;
  const title=form.elements.title,author=form.elements.author,mode=form.elements.coverMode,automatic=section.querySelector('[data-cover-auto]'),button=section.querySelector('[data-cover-search]'),status=section.querySelector('[data-cover-status]'),results=section.querySelector('[data-cover-results]');
  automatic.checked=records.getItem('readtrack.covers.auto')!=='false';
  let timer,controller,timeout,generation=0,closed=false;
  const current=ticket=>!closed&&form.isConnected&&generation===ticket;
  function cancel(){delete form.dataset.onlineCoverPending;clearTimeout(timer);clearTimeout(timeout);controller?.abort();generation++;button.disabled=false;section.removeAttribute('aria-busy');}
  dispose=()=>{closed=true;cancel();};
  function offline(){status.textContent='Sem conexão. Você pode cadastrar o livro sem capa ou escolher uma imagem do dispositivo.';}
  async function choose(item,node){
   cancel();const ticket=generation;controller=new AbortController();const signal=controller.signal;timeout=setTimeout(()=>controller.abort(),15000);
   form.dataset.onlineCoverPending='true';section.setAttribute('aria-busy','true');status.textContent='Salvando a imagem no dispositivo…';
   try{
    const image=await localImage(item.id,signal,doc);if(!current(ticket))return;
    selected.set(form,{image,source:'Open Library',work:item.work});
    mode.value='online';form.querySelector('#cover-upload').hidden=true;
    for(const card of results.querySelectorAll('button'))card.setAttribute('aria-pressed',String(card===node));
    status.textContent='Capa selecionada. Salve o livro para aplicar.';
   }catch(error){if(current(ticket))status.textContent=error.name==='AbortError'?'A imagem demorou a responder. Tente novamente.':error.message;}
   finally{if(current(ticket)){delete form.dataset.onlineCoverPending;clearTimeout(timeout);section.removeAttribute('aria-busy');}}
  }
  function show(items){
   results.replaceChildren();let visible=items.length;
   for(const item of items){
    const card=doc.createElement('button');card.type='button';card.className='online-cover-card';card.setAttribute('aria-label','Usar capa de '+item.title+(item.author?' — '+item.author:''));card.setAttribute('aria-pressed','false');
    const image=doc.createElement('img');image.alt='Capa de '+item.title;image.loading='lazy';image.crossOrigin='anonymous';image.referrerPolicy='no-referrer';image.src=coverImageURL(item.id);
    image.onerror=()=>{if(!card.isConnected||!form.isConnected)return;card.hidden=true;if(!--visible)status.textContent='As capas encontradas não estão disponíveis. Tente outro título ou escolha uma imagem.';};
    const name=doc.createElement('strong');name.textContent=item.title;const by=doc.createElement('small');by.textContent=item.author||'Autor não informado';card.append(image,name,by);card.onclick=()=>choose(item,card);results.append(card);
   }
   status.textContent=items.length?'Escolha a capa da sua edição.':'Nenhuma capa encontrada. Confira o título e o autor ou escolha uma imagem do dispositivo.';
  }
  async function run(manual=false){
   cancel();if(!form.isConnected)return;
   if(!manual&&(!automatic.checked||mode.value!=='online'))return;
   if(coverTitle(title.value).length<(manual?1:3)){status.textContent='Digite o título para buscar uma capa.';return;}
   if(!navigator.onLine)return offline();
   const ticket=generation;controller=new AbortController();timeout=setTimeout(()=>controller.abort(),15000);const signal=controller.signal;
   button.disabled=true;section.setAttribute('aria-busy','true');status.textContent='Buscando capas na Open Library…';
   try{const items=await search(title.value,author.value,signal);if(current(ticket))show(items);}
   catch(error){if(current(ticket))status.textContent=error.name==='AbortError'?'A busca demorou a responder. Tente novamente.':error instanceof TypeError?'Não foi possível consultar as capas. Confira a conexão e tente novamente.':error.message;}
   finally{if(current(ticket)){clearTimeout(timeout);button.disabled=false;section.removeAttribute('aria-busy');}}
  }
  function schedule(){cancel();selected.delete(form);results.replaceChildren();status.textContent='';if(automatic.checked&&mode.value==='online'&&coverTitle(title.value).length>=3)timer=setTimeout(()=>run(),1100);}
  form.addEventListener('input',event=>{if(event.target===title||event.target===author)schedule();});
  mode.addEventListener('change',()=>{cancel();if(mode.value==='online')schedule();else{results.replaceChildren();status.textContent='';selected.delete(form);}});
  automatic.onchange=()=>{records.setItem('readtrack.covers.auto',String(automatic.checked));if(automatic.checked){if(!selected.has(form))schedule();}else{cancel();status.textContent='Busca automática desativada. Use Buscar quando quiser.';}};
  button.onclick=()=>run(true);
  form.addEventListener('submit',event=>{if(form.dataset.onlineCoverPending){event.preventDefault();event.stopImmediatePropagation();status.textContent='Aguarde a imagem terminar de carregar antes de salvar.';}},true);
  if(mode.value==='online')schedule();
 }
 doc.addEventListener('readtrack:render',mount);mount();
}
