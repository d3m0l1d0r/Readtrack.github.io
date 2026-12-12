const key = 'readtrack.experience';
const defaults = {side:'right',font:'sans',size:18,line:1.75,motion:true};
function load() {
  try {return {...defaults,...JSON.parse(localStorage.getItem(key)||'{}')};}
  catch {return {...defaults};}
}
export function mediaSource(raw) {
  const url=new URL(raw);
  if(url.protocol!=='https:')throw Error('Use um link HTTPS de música ou áudio.');
  const host=url.hostname.toLowerCase();
  if(host==='open.spotify.com'){
    const match=url.pathname.match(/^\/(?:intl-[a-z]+\/)?(?:embed\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)\/?$/);
    if(!match)throw Error('Copie o link de uma faixa, álbum ou playlist do Spotify.');
    return {type:'embed',url:'https://open.spotify.com/embed/'+match[1]+'/'+match[2],title:'Spotify'};
  }
  if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(host)){
    const id=host==='youtu.be'?url.pathname.slice(1):url.searchParams.get('v')||url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    if(!/^[\w-]{11}$/.test(id||''))throw Error('Use o link de um vídeo do YouTube.');
    return {type:'embed',url:'https://www.youtube-nocookie.com/embed/'+id,title:'YouTube'};
  }
  if(!/\.(mp3|ogg|wav|m4a|aac|flac)$/i.test(url.pathname))throw Error('Para outro serviço, use um link direto de áudio (.mp3, .ogg, .wav ou .m4a).');
  return {type:'audio',url:url.href,title:'Áudio'};
}
export function focusExperience(frame) {
  const panel=document.createElement('section');
  panel.id='music-panel';panel.setAttribute('popover','manual');panel.setAttribute('aria-label','Música');
  panel.innerHTML='<div class="music-heading"><h2>Música</h2><button type="button" data-music-close aria-label="Recolher música">−</button></div><form><label for="music-url">Link do Spotify, YouTube ou áudio</label><input id="music-url" type="url" required placeholder="https://…"><button type="submit">Carregar</button></form><p class="music-status" role="status">A reprodução depende da conexão e das permissões do serviço.</p><div class="music-player"></div><div class="music-actions"><button type="button" data-music-stop>Parar</button><button type="button" data-music-side>Mudar de lado</button></div>';
  document.body.append(panel);
  let activeType;
  function apply(){
    const state=load();
    for(const doc of [document,frame.contentDocument]){
      if(!doc)continue;
      doc.documentElement.style.setProperty('--reading-font',state.font==='serif'?'Georgia,serif':'var(--sans)');
      doc.documentElement.style.setProperty('--reading-size',state.size+'px');
      doc.documentElement.style.setProperty('--reading-line',state.line);
      doc.documentElement.dataset.motion=state.motion?'on':'off';
    }
    panel.dataset.side=state.side;
  }
  function save(state){localStorage.setItem(key,JSON.stringify(state));apply();}
  function hide(){
    if(activeType==='YouTube')panel.querySelector('.music-player').replaceChildren();
    panel.hidePopover();
  }
  function toggle(){
    if(panel.matches(':popover-open'))return hide();
    const tracker=document.querySelector('#tracker');
    (tracker.open?tracker:document.body).append(panel);
    panel.showPopover();
  }
  panel.querySelector('[data-music-close]').onclick=hide;
  panel.querySelector('[data-music-stop]').onclick=()=>{panel.querySelector('.music-player').replaceChildren();activeType=null;panel.querySelector('.music-status').textContent='Reprodução encerrada.';};
  panel.querySelector('[data-music-side]').onclick=()=>{const s=load();s.side=s.side==='right'?'left':'right';save(s);};
  panel.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const status=panel.querySelector('.music-status');
    try{
      const source=mediaSource(panel.querySelector('input').value.trim());
      const player=document.createElement(source.type==='audio'?'audio':'iframe');
      if(source.type==='audio'){
        player.controls=true;
        player.onerror=()=>status.textContent='O áudio não pôde ser carregado. Confira o link e as permissões do servidor.';
      }else{
        player.title='Player '+source.title;
        player.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        player.referrerPolicy='strict-origin-when-cross-origin';
      }
      player.src=source.url;
      panel.querySelector('.music-player').replaceChildren(player);activeType=source.title;
      status.textContent='Use os controles do player. Se o serviço bloquear a reprodução, abra o link original.';
      const link=document.createElement('a');link.href=panel.querySelector('input').value;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Abrir link original';status.append(' ',link);
    }catch(error){status.textContent=error.message;}
  };
  document.addEventListener('fullscreenchange',()=>{
    if(!document.fullscreenElement && frame.contentDocument?.body.classList.contains('focus'))
      frame.contentDocument.querySelector('[data-act="foc"]')?.click();
  });
  const musicIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13M9 8l12-2"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
  function attach(doc){
    const trigger=doc.createElement('button');trigger.type='button';trigger.className='music-toggle';trigger.innerHTML=musicIcon;trigger.setAttribute('aria-label','Abrir música');trigger.title='Música';trigger.onclick=toggle;doc.body.append(trigger);
    doc.addEventListener('change',e=>{
      const name=e.target.dataset.experience;if(!name)return;
      const s=load();s[name]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?+e.target.value:e.target.value;save(s);
      const output=e.target.parentElement.querySelector('output');if(output)output.textContent=e.target.value;
    });
    doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.matches(':popover-open')){e.preventDefault();e.stopImmediatePropagation();hide();}});
  }
  attach(document);
  function setupFrame(){
    const doc=frame.contentDocument;attach(doc);
    new MutationObserver(()=>{
      if(doc.body.classList.contains('focus')&&!doc.querySelector('.focus-clock')){
        const clock=doc.createElement('time');clock.className='focus-clock';clock.textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});clock.setAttribute('aria-label','Horário atual');doc.querySelector('#pg')?.prepend(clock);
      }
      for(const field of doc.querySelectorAll('[data-experience]')){
        const value=load()[field.dataset.experience];
        if(field.type==='checkbox')field.checked=value;else field.value=value;
        const output=field.parentElement.querySelector('output');if(output)output.textContent=field.value;
      }
    }).observe(doc.querySelector('#pg'),{childList:true});
    apply();
    setInterval(()=>{const clock=doc.querySelector('.focus-clock');if(clock)clock.textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});},1000);
  }
  frame.addEventListener('load',setupFrame,{once:true});
  window.readTrackFullscreen=enabled=>{
    if(enabled){
      document.documentElement.requestFullscreen?.().catch(()=>{});
    }else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  };
  apply();
}
