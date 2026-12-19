export function setupTooltips(doc) {
  const win=doc.defaultView,tip=doc.createElement('div');
  tip.id='readtrack-info-tip';tip.className='info-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;doc.body.append(tip);
  let target,timer,touchTimer,touchStart,suppressClick=false;
  function hide(){clearTimeout(timer);if(target){const ids=(target.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==tip.id);if(ids.length)target.setAttribute('aria-describedby',ids.join(' '));else target.removeAttribute('aria-describedby');}target=null;tip.hidden=true;}
  function reveal(node){
    if(!node||target===node)return;hide();target=node;
    timer=setTimeout(()=>{
      if(!node.isConnected)return hide();tip.replaceChildren();
      if(node.dataset.tipHeading){const heading=doc.createElement('strong');heading.textContent=node.dataset.tipHeading;tip.append(heading);}
      const parts=node.dataset.tip.split(/\s*·\s*|\n/).filter(Boolean);
      for(const part of parts){const row=doc.createElement('span');row.textContent=part;tip.append(row);}
      if(!parts.length)return hide();
      (node.closest('dialog')||doc.body).append(tip);tip.hidden=false;
      const box=node.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
      tip.style.left=Math.max(8,Math.min(win.innerWidth-w-8,box.left+(box.width-w)/2))+'px';
      tip.style.top=Math.max(8,Math.min(win.innerHeight-h-8,box.top-h-10>=8?box.top-h-10:box.bottom+10))+'px';
      const ids=new Set((node.getAttribute('aria-describedby')||'').split(' ').filter(Boolean));ids.add(tip.id);node.setAttribute('aria-describedby',[...ids].join(' '));
    },180);
  }
  function convert(el){if(el.matches('iframe'))return;const title=el.getAttribute('title');if(title){el.dataset.tip=title;if(el.matches('button,a')&&!el.textContent.trim()&&!el.hasAttribute('aria-label'))el.setAttribute('aria-label',title);el.removeAttribute('title');}}
  function upgrade(root){if(root.nodeType===1)convert(root);root.querySelectorAll('[title]').forEach(convert);}
  upgrade(doc);
  new win.MutationObserver(records=>{if(target&&!target.isConnected)hide();for(const record of records){if(record.type==='attributes')convert(record.target);else for(const node of record.addedNodes)if(node.nodeType===1)upgrade(node);}}).observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
  doc.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')reveal(e.target.closest('[data-tip]'));});
  doc.addEventListener('pointerout',e=>{if(target&&!target.contains(e.relatedTarget))hide();});
  doc.addEventListener('focusin',e=>reveal(e.target.closest('[data-tip]')));
  doc.addEventListener('focusout',hide);
  doc.addEventListener('pointerdown',e=>{
    clearTimeout(touchTimer);suppressClick=false;hide();
    if(e.pointerType==='touch'){
      const node=e.target.closest('[data-tip]');touchStart={x:e.clientX,y:e.clientY};
      if(node)touchTimer=setTimeout(()=>{suppressClick=true;reveal(node);},420);
    }
  });
  doc.addEventListener('pointermove',e=>{if(touchStart&&Math.hypot(e.clientX-touchStart.x,e.clientY-touchStart.y)>10)clearTimeout(touchTimer);});
  for(const name of ['pointerup','pointercancel'])doc.addEventListener(name,()=>{clearTimeout(touchTimer);touchStart=null;});
  doc.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation();suppressClick=false;}},true);
doc.addEventListener('scroll',()=>{const focused=doc.activeElement;hide();if(focused?.matches('[data-tip]'))reveal(focused);},true);win.addEventListener('resize',hide);doc.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
}
