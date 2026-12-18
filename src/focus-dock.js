export function focusDock(onComments) {
  const $=selector=>document.querySelector(selector),dock=$('#focus-dock'),tools=$('#focus-tools'),auto=$('#dock-auto'),position=$('#dock-position'),handle=$('#focus-handle');
  let timer,manual=false,hoverOpened=false;
  function collapse(){clearTimeout(timer);tools.inert=true;dock.classList.add('retracted');handle.setAttribute('aria-expanded','false');handle.setAttribute('aria-label','Mostrar ferramentas de foco');}
  function reveal(force=false){
    if(manual&&!force)return;
    clearTimeout(timer);tools.inert=false;dock.classList.remove('retracted');handle.setAttribute('aria-expanded','true');handle.setAttribute('aria-label','Recolher ferramentas de foco');
    timer=setTimeout(()=>{if(auto.checked&&!dock.matches(':hover')&&!dock.querySelector(':focus-visible'))collapse();},1800);
  }
  const saved=records.getItem('focus.dock');position.value=['top','left','side'].includes(saved)?saved:'left';
  auto.checked=records.getItem('focus.hide')!=='false';
  function apply(){dock.dataset.position=position.value;manual=false;reveal(true);window.dispatchEvent(new Event('reader-dock-layout'));}
  position.onchange=()=>{records.setItem('focus.dock',position.value);apply();};
  auto.onchange=()=>{records.setItem('focus.hide',String(auto.checked));apply();};
  dock.addEventListener('pointerenter',()=>{if(dock.classList.contains('retracted')&&!manual)hoverOpened=true;reveal();});
  dock.addEventListener('pointerleave',()=>{hoverOpened=false;reveal();});
  dock.addEventListener('focusin',event=>{if(event.target!==handle||!dock.classList.contains('retracted'))reveal();});
  dock.addEventListener('focusout',()=>reveal());
  handle.onclick=event=>{if(hoverOpened&&event.detail>0){hoverOpened=false;manual=false;reveal(true);return;}if(dock.classList.contains('retracted')){manual=false;reveal(true);}else{manual=true;collapse();}};
  dock.addEventListener('click',event=>{if(!event.target.closest('#focus-handle'))hoverOpened=false;const target=event.target.closest('[data-forward]')?.dataset.forward;if(target==='focus-comments')onComments();else if(target)document.getElementById(target)?.click();});
  apply();
  return enabled=>{dock.hidden=!enabled;clearTimeout(timer);if(enabled){manual=false;reveal(true);}};
}
