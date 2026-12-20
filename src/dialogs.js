// Native <dialog> semantics: focus trap, Escape to cancel and restored focus.
function present(message, doc, confirm) {
  return new Promise(resolve=>{
    const previous=doc.activeElement,dialog=doc.createElement('dialog');
    dialog.className='app-dialog';dialog.setAttribute('aria-label',confirm?'Confirmar ação':'Aviso');
    const text=doc.createElement('p');text.textContent=message;
    const actions=doc.createElement('div');actions.className='row';
    let accepted=false;
    if(confirm){const cancel=doc.createElement('button');cancel.type='button';cancel.textContent='Cancelar';cancel.onclick=()=>dialog.close();actions.append(cancel);}
    const ok=doc.createElement('button');ok.type='button';ok.textContent=confirm?'Confirmar':'Entendi';ok.onclick=()=>{accepted=true;dialog.close();};actions.append(ok);
    dialog.append(text,actions);doc.body.append(dialog);
    dialog.addEventListener('close',()=>{dialog.remove();if(previous?.isConnected)previous.focus({preventScroll:true});resolve(accepted);},{once:true});
    dialog.showModal();(confirm?actions.firstChild:ok).focus();
  });
}
export function confirmDialog(message,doc=document){return present(message,doc,true);}
export function messageDialog(message,doc=document){return present(message,doc,false);}
