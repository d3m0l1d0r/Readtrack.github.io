import {localReadingDate} from './manual-reading-model.mjs';
export function setupManualReading(doc,api) {
  const dialog=doc.createElement('dialog');dialog.className='manual-reading-dialog';dialog.setAttribute('aria-labelledby','manual-reading-title');
  dialog.innerHTML=`<form><header class="manual-reading-heading"><div><h2 id="manual-reading-title">Registrar leitura</h2><p class="manual-reading-book"></p></div><button type="button" data-manual-close aria-label="Fechar registro de leitura">${APP_ICONS.close}</button></header><div class="manual-reading-fields"><label for="manual-reading-date">Data da leitura<input id="manual-reading-date" name="date" type="date" min="1970-01-01" required></label><div class="manual-reading-quantities"><label for="manual-reading-pages">Páginas lidas<input id="manual-reading-pages" name="pages" type="number" min="0" max="1000000" step="1" placeholder="0" inputmode="numeric"></label><label for="manual-reading-minutes">Tempo em minutos<input id="manual-reading-minutes" name="minutes" type="number" min="0" max="1440" step="1" placeholder="0" inputmode="numeric"></label></div><p class="manual-reading-hint">Informe páginas ou tempo. A leitura entra nos seus totais, sem contar como Pomodoro.</p><details class="manual-reading-position"><summary>Atualizar página do livro (opcional)</summary><label for="manual-reading-position">Página atual<input id="manual-reading-position" name="position" type="number" min="0" max="1000000" step="1" inputmode="numeric"></label><p class="manual-reading-hint">Deixe em branco para manter a posição atual. Editar um registro antigo não altera a posição automaticamente.</p></details></div><section class="manual-reading-delete" hidden><p>Excluir este registro de leitura?</p><p class="manual-reading-hint">As páginas e o tempo sairão dos totais. A posição do livro será mantida.</p><div><button type="button" data-manual-keep>Manter registro</button><button type="button" class="button-destructive" data-manual-confirm-delete>Excluir registro</button></div></section><p class="manual-reading-error" role="alert"></p><footer class="manual-reading-actions"><button type="button" data-manual-delete class="button-destructive" hidden>Excluir</button><div><button type="button" data-manual-close>Cancelar</button><button type="submit" class="pri">Salvar leitura</button></div></footer></form>`;
  doc.body.append(dialog);
  const form=dialog.querySelector('form'),error=dialog.querySelector('.manual-reading-error'),fields=dialog.querySelector('.manual-reading-fields'),actions=dialog.querySelector('.manual-reading-actions'),deletion=dialog.querySelector('.manual-reading-delete');
  const date=form.elements.date,pages=form.elements.pages,minutes=form.elements.minutes,position=form.elements.position;
  let bookId,recordId,trigger,saving=false,disabled=new Map();
  const message=e=>e?.message||'Não foi possível salvar. Verifique o espaço disponível e tente novamente.';
  function busy(value) {
    saving=value;form.setAttribute('aria-busy',String(value));
    for(const field of form.querySelectorAll('button,input')) {
      if(value){disabled.set(field,field.disabled);field.disabled=true;}
      else field.disabled=disabled.get(field)||false;
    }
    if(!value)disabled.clear();
  }
  function confirm(value) {
    fields.hidden=actions.hidden=value;deletion.hidden=!value;error.textContent='';
    dialog.querySelector(value?'[data-manual-confirm-delete]':'[data-manual-delete]').focus();
  }
  doc.addEventListener('click',event=>{
    const source=event.target.closest('[data-manual-reading],[data-manual-edit]');
    if(!source||doc.querySelector('dialog[open]'))return;
    let snapshot;
    try{snapshot=api.manualReadingSnapshot(source.dataset.bookId,source.dataset.manualEdit);}
    catch(e){let alert=source.parentElement.querySelector('[data-manual-open-error]');if(!alert){alert=doc.createElement('p');alert.dataset.manualOpenError='';alert.setAttribute('role','alert');source.after(alert);}alert.textContent=message(e);return;}
    trigger=source;bookId=snapshot.book.id;recordId=snapshot.session?.id||null;
    form.reset();error.textContent='';fields.hidden=actions.hidden=false;deletion.hidden=true;
    dialog.querySelector('#manual-reading-title').textContent=recordId?'Editar leitura':'Registrar leitura';
    dialog.querySelector('.manual-reading-book').textContent=snapshot.book.title;
    date.max=localReadingDate();date.value=snapshot.session?.manualDate||localReadingDate();
    pages.value=snapshot.session?snapshot.session.pagesRead:'';minutes.value=snapshot.session?Math.round(snapshot.session.duration/60000):'';
    position.value='';position.max=snapshot.book.totalPages||1000000;position.placeholder=String(snapshot.book.currentPage);position.disabled=!snapshot.book.exists;
    dialog.querySelector('.manual-reading-position').hidden=!snapshot.book.exists;
    dialog.querySelector('.manual-reading-position').open=false;
    dialog.querySelector('[data-manual-delete]').hidden=!recordId;
    dialog.showModal();date.focus();
  });
  async function commit(remove=false) {
    if(saving)return;
    if(!remove&&!form.reportValidity())return;
    const input={date:date.value,pages:pages.value,minutes:minutes.value,position:position.value};
    error.textContent='';busy(true);
    try{if(remove)await api.removeManualReading(recordId);else await api.saveManualReading(bookId,input,recordId);dialog.close();}
    catch(e){error.textContent=message(e);}
    finally{busy(false);}
  }
  form.addEventListener('submit',event=>{event.preventDefault();commit();});
  dialog.addEventListener('click',event=>{
    if(saving)return;
    if(event.target.closest('[data-manual-close]'))dialog.close();
    if(event.target.closest('[data-manual-delete]'))confirm(true);
    if(event.target.closest('[data-manual-keep]'))confirm(false);
    if(event.target.closest('[data-manual-confirm-delete]'))commit(true);
  });
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  dialog.addEventListener('close',()=>{
    const candidates=[...doc.querySelectorAll('[data-manual-edit],[data-manual-reading]')];
    const next=recordId?candidates.find(button=>button.dataset.manualEdit===recordId):candidates.find(button=>button.dataset.bookId===bookId);
    (next||(trigger?.isConnected?trigger:null)||doc.querySelector('#session-history summary'))?.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const nodes=[...form.querySelectorAll('button,input,summary')].filter(node=>!node.disabled&&node.getClientRects().length),first=nodes[0],last=nodes.at(-1);
    if(event.shiftKey&&doc.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&doc.activeElement===last){event.preventDefault();first.focus();}
  });
}
