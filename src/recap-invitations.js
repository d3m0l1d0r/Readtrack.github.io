import {INVITATION_KEY,normalizeDismissed,dueRecap,dismissRecap} from './recap-invitation-model.mjs';
export function setupRecapInvitations(doc,api,open) {
  let dismissed=[];
  try{dismissed=normalizeDismissed(JSON.parse(window.records.getItem(INVITATION_KEY)||'[]'));}catch{}
  let pending=false;
  function render() {
    let root=doc.querySelector('.recap-invitation');
    const eligible=api.currentView()==='dash'||api.currentView()==='lib';
    if(doc.documentElement.dataset.recapInvitations==='off'||!eligible||doc.body.classList.contains('focus')||doc.querySelector('dialog[open]')){if(root)root.hidden=true;return;}
    const item=dueRecap(api.monthlyShareSnapshot(),dismissed);
    if(!item){root?.remove();return;}
    if(root?.dataset.periodId===item.id){root.hidden=false;return;}
    root?.remove();root=doc.createElement('section');root.className='card recap-invitation';root.dataset.periodId=item.id;root.setAttribute('aria-label','Convite para retrospectiva');
    const text=doc.createElement('p');text.textContent=`Quer ver a retrospectiva ${item.period==='year'?'do ano':'do mês'} de ${item.label}?`;
    const actions=doc.createElement('div'),view=doc.createElement('button'),dismiss=doc.createElement('button'),status=doc.createElement('output');status.setAttribute('role','status');
    view.type=dismiss.type='button';view.innerHTML=APP_ICONS.share+' Ver retrospectiva';view.dataset.recapInvitation='open';dismiss.textContent='Agora não';dismiss.dataset.recapInvitation='dismiss';
    async function acknowledge() {
      if(pending)return false;pending=true;view.disabled=dismiss.disabled=true;
      const next=dismissRecap(dismissed,item);
      try{await window.records.setItemAsync(INVITATION_KEY,JSON.stringify(next));dismissed=next;return true;}
      catch{status.textContent='Não foi possível salvar sua escolha. Tente novamente.';return false;}
      finally{pending=false;view.disabled=dismiss.disabled=false;}
    }
    view.onclick=async()=>{if(await acknowledge()){open(doc.querySelector('[data-reading-recap],[data-overview-customize]'),item);root.remove();}};
    dismiss.onclick=async()=>{if(await acknowledge()){root.remove();doc.querySelector('[data-reading-recap],[data-overview-customize]')?.focus({preventScroll:true});}};
    actions.append(view,dismiss);root.append(text,actions,status);doc.querySelector('#pg').prepend(root);
  }
  doc.addEventListener('readtrack:render',render);
  doc.defaultView.addEventListener('readtrack-workspace',render);
  doc.addEventListener('close',()=>queueMicrotask(render),true);
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)render();});
  doc.defaultView.setInterval(render,60000);
  render();
}
