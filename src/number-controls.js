import {icon} from './icons.js';
export function setupNumberControls(doc){
 let sequence=0;
 function sync(input){
  const box=input.closest('.number-control');if(!box)return;
  const value=input.valueAsNumber,min=input.min===''?NaN:Number(input.min),max=input.max===''?NaN:Number(input.max);
  const decimals=(input.step.split('.')[1]||'').length;
  const digits=Math.min(18,Math.max(4,input.value.length,Number.isFinite(min)?String(min).length:0,Number.isFinite(max)?String(max).length+(decimals?decimals+1:0):0));
  if(box.style.getPropertyValue('--number-digits')!==String(digits))box.style.setProperty('--number-digits',digits);
  for(const button of box.querySelectorAll('[data-direction]')){
   const blocked=input.matches(':disabled')||input.readOnly||Number.isFinite(value)&&(+button.dataset.direction>0?Number.isFinite(max)&&value>=max:Number.isFinite(min)&&value<=min);
   if(button.disabled!==blocked)button.disabled=blocked;
  }
 }
 function upgrade(){
  for(const input of doc.querySelectorAll('input[type=number]:not([data-set])')){
   if(input.closest('.number-control')){sync(input);continue;}
   // Stable identity restores focus after the legacy view rerenders a book page.
   if(!input.id)input.id=input.dataset.id?'reading-page-'+input.dataset.id:'number-field-'+(++sequence);
   const label=input.getAttribute('aria-label')||input.closest('label')?.textContent.trim()||input.placeholder||(input.classList.contains('pg')?'Página atual':'Valor');
   input.setAttribute('aria-label',label);input.style.removeProperty('width');
   const box=doc.createElement('span');box.className='number-control';input.before(box);box.append(input);
   const actions=doc.createElement('span');actions.className='number-arrows';box.append(actions);
   for(const [direction,name] of [[1,'plus'],[-1,'minus']]){
    const button=doc.createElement('button');button.type='button';button.dataset.direction=direction;button.innerHTML=icon(name);button.setAttribute('aria-label',(direction>0?'Aumentar ':'Diminuir ')+label.toLowerCase());button.setAttribute('aria-controls',input.id);
    button.onclick=()=>{
     if(input.matches(':disabled')||input.readOnly)return;
     const previous=input.value;
     try{direction>0?input.stepUp():input.stepDown();}catch{return;}
     if(previous===input.value){sync(input);return;}
     input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
     queueMicrotask(()=>doc.getElementById(input.id)?.focus({preventScroll:true}));
    };
    actions.append(button);
   }
   sync(input);
  }
 }
 doc.addEventListener('input',event=>{if(event.target.matches('input[type=number]'))sync(event.target);});
 upgrade();
 new doc.defaultView.MutationObserver(records=>{
  // Timer text changes must not trigger a full scan of numeric inputs every frame.
  if(records.some(record=>record.type==='attributes'?record.target.matches('input[type=number],fieldset'):[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches('input[type=number]')||node.querySelector('input[type=number]')))))upgrade();
 }).observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['min','max','step','disabled','readonly']});
}
