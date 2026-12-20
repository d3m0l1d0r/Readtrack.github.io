const key = 'readtrack.experience';
const defaults = {font:'sans',size:18,line:1.75,motion:true};
function load() {
  try {return {...defaults,...JSON.parse(localStorage.getItem(key)||'{}')};}
  catch {return {...defaults};}
}
export function focusExperience(frame) {
  function apply(){
    const state=load();
    for(const doc of [document,frame.contentDocument]){
      if(!doc)continue;
      doc.documentElement.style.setProperty('--reading-font',state.font==='serif'?'Georgia,serif':'var(--sans)');
      doc.documentElement.style.setProperty('--reading-size',state.size+'px');
      doc.documentElement.style.setProperty('--reading-line',state.line);
      doc.documentElement.dataset.motion=state.motion?'on':'off';
    }
  }
  function save(state){localStorage.setItem(key,JSON.stringify(state));apply();}
  document.addEventListener('fullscreenchange',()=>{
    if(!document.fullscreenElement && frame.contentDocument?.body.classList.contains('focus'))
      frame.contentDocument.querySelector('[data-act="foc"]')?.click();
  });
  function attach(doc){
    doc.addEventListener('change',e=>{
      const name=e.target.dataset.experience;if(!name)return;
      const s=load();s[name]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?+e.target.value:e.target.value;save(s);
      const output=e.target.parentElement.querySelector('output');if(output)output.textContent=e.target.value;
    });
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
    setInterval(()=>{const clock=doc.querySelector('.focus-clock');if(clock){const label=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});if(clock.textContent!==label)clock.textContent=label;}},1000);
  }
  frame.addEventListener('load',setupFrame,{once:true});
  window.readTrackFullscreen=enabled=>{
    if(enabled){
      document.documentElement.requestFullscreen?.().catch(()=>{});
    }else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  };
  apply();
}
