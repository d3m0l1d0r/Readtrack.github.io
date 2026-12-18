// These controls affect the actual PDF viewport and palette, never its fixed typography.
export function setupReaderAppearance(current) {
  const $=selector=>document.querySelector(selector),canvas=$('#reader-settings-preview'),label=$('#reader-settings-preview-label'),theme=$('#pdf-theme-choice');
  function sync(){
    $('#reader-settings-zoom').textContent=$('#zoom').textContent;
    for(const button of document.querySelectorAll('[data-reader-zoom]'))button.disabled=$('#'+button.dataset.readerZoom).disabled;
    for(const button of document.querySelectorAll('[data-reader-theme]'))button.setAttribute('aria-pressed',String(button.dataset.readerTheme===document.documentElement.dataset.theme));
  }
  function preview(){
    sync();const state=current(),source=document.querySelector('#reader .paper[data-page="'+state.page+'"] canvas');
    canvas.hidden=!source;
    if(!source){label.textContent=state.doc?'Carregando a página…':'Abra um PDF para ver a prévia.';return;}
    const paper=source.closest('.paper'),box=paper.getBoundingClientRect(),span=paper.querySelector('.textLayer span[role=presentation]'),rect=span?.getBoundingClientRect();
    const x=Math.max(0,((rect?.left||box.left)-box.left-8)/box.width*source.width),y=Math.max(0,((rect?.top||box.top)-box.top-12)/box.height*source.height);
    const width=Math.min(source.width-x,source.width*.7),height=Math.min(source.height-y,width*.4);
    canvas.width=720;canvas.height=Math.max(1,Math.round(height/width*720));canvas.getContext('2d').drawImage(source,x,y,width,height,0,0,canvas.width,canvas.height);
    label.textContent=`${state.name} · Página ${state.page} de ${state.doc.numPages}`;
  }
  document.addEventListener('reader-settings-opened',preview);
  document.addEventListener('reader-view-updated',sync);
  window.addEventListener('readtrack-theme',sync);
  document.addEventListener('change',event=>{if(event.target===theme)sync();});
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-reader-theme],[data-reader-zoom]');if(!button)return;
    if(button.dataset.readerTheme){theme.value=button.dataset.readerTheme;theme.dispatchEvent(new Event('change',{bubbles:true}));sync();}
    else{$('#'+button.dataset.readerZoom).click();sync();}
  });
  const observer=new MutationObserver(()=>{if($('#study-dialog').open&&$('#study-dialog').classList.contains('reader-settings-mode'))preview();});
  observer.observe($('#reader'),{childList:true,subtree:true});
  sync();
}
