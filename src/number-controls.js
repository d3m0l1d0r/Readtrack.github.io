import {icon} from './icons.js';
export function setupNumberControls(doc){
 let sequence=0;
 function upgrade(){
  for(const input of doc.querySelectorAll('input[type=number]:not([data-set])')){
   if(input.closest('.number-control'))continue;
   if(!input.id)input.id='number-field-'+(++sequence);
   const label=input.getAttribute('aria-label')||input.closest('label')?.textContent.trim()||input.placeholder||(input.classList.contains('pg')?'Página atual':'Valor');
   input.setAttribute('aria-label',label);
   input.style.removeProperty('width');
   const box=doc.createElement('span');box.className='number-control';input.before(box);box.append(input);
   const actions=doc.createElement('span');actions.className='number-arrows';box.append(actions);
   for(const [direction,name] of [[1,'plus'],[-1,'minus']]){
    const b=doc.createElement('button');b.type='button';b.dataset.direction=direction;b.innerHTML=icon(name);b.setAttribute('aria-label',(direction>0?'Aumentar ':'Diminuir ')+label.toLowerCase());b.setAttribute('aria-controls',input.id);
    b.onclick=()=>{if(input.disabled||input.readOnly)return;try{direction>0?input.stepUp():input.stepDown();}catch{return;}input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));doc.getElementById(input.id)?.focus();};
    actions.append(b);
   }
  }
 }
 upgrade();new doc.defaultView.MutationObserver(upgrade).observe(doc.body,{childList:true,subtree:true});
}
