// A small local form; the tracker commits the goal before closing the dialog.
export function setupQuickGoal(doc, api) {
  const dialog = doc.createElement('dialog');
  dialog.className = 'quick-goal-dialog';
  dialog.setAttribute('aria-labelledby', 'quick-goal-title');
  dialog.innerHTML = `<form><div class="quick-goal-heading"><h2 id="quick-goal-title">Criar meta</h2><button type="button" data-dismiss aria-label="Fechar criação de meta">${APP_ICONS.close}</button></div><label for="quick-goal-type">O que acompanhar<select id="quick-goal-type" required></select></label><label for="quick-goal-target">Quantidade<input id="quick-goal-target" type="number" required min="1" max="1000000" step="1" value="20"></label><div class="quick-goal-presets" role="group" aria-label="Sugestões de páginas"><button type="button" data-value="20" aria-pressed="true">20 páginas</button><button type="button" data-value="25" aria-pressed="false">25 páginas</button></div><p class="quick-goal-hint">A meta se repete a cada dia. O progresso é acompanhado automaticamente.</p><p class="quick-goal-error" role="alert"></p><div class="quick-goal-actions"><button type="button" data-dismiss>Cancelar</button><button type="submit" class="pri">Criar meta</button></div></form>`;
  doc.body.append(dialog);
  const form = dialog.querySelector('form');
  const type = dialog.querySelector('select');
  const target = dialog.querySelector('input');
  const presets = dialog.querySelector('.quick-goal-presets');
  const error = dialog.querySelector('.quick-goal-error');
  const defaults = {pagesDay:20,minDay:25,hoursWeek:5,booksMonth:1,booksYear:12};
  let saving = false;
  for (const [value,label] of api.goalTypes()) {
    const option = doc.createElement('option');option.value=value;option.textContent=label;type.append(option);
  }
  function update(reset) {
    if (reset) target.value = defaults[type.value];
    target.min = type.value === 'hoursWeek' ? '.5' : '1';
    target.step = type.value === 'hoursWeek' ? '.5' : '1';
    presets.hidden = type.value !== 'pagesDay';
    presets.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed',String(+button.dataset.value === +target.value)));
    const period = {pagesDay:'a cada dia',minDay:'a cada dia',hoursWeek:'a cada semana',booksMonth:'a cada mês',booksYear:'a cada ano'}[type.value];
    dialog.querySelector('.quick-goal-hint').textContent = `A meta se repete ${period}. O progresso é acompanhado automaticamente.`;
    error.textContent = '';
  }
  doc.addEventListener('click', event => {
    if (!event.target.closest('[data-quick-goal]')) return;
    if (doc.querySelector('dialog[open]')) return;
    form.reset();update(true);dialog.showModal();target.focus();target.select();
  });
  type.addEventListener('change', () => update(true));
  target.addEventListener('input', () => update(false));
  dialog.addEventListener('click', event => {
    if (saving) return;
    if (event.target.closest('[data-dismiss]')) dialog.close();
    const preset = event.target.closest('[data-value]');
    if (preset) {target.value=preset.dataset.value;update(false);target.focus();}
  });
  dialog.addEventListener('cancel', event => {if(saving)event.preventDefault();});
  dialog.addEventListener('close', () => doc.querySelector('[data-quick-goal]')?.focus({preventScroll:true}));
  // Native nested dialogs can hand Tab to the outer frame; keep it in this form.
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const fields = [...dialog.querySelectorAll('button,input,select')].filter(field => !field.disabled && field.getClientRects().length);
    const first = fields[0],last = fields.at(-1);
    if (event.shiftKey && doc.activeElement === first) {event.preventDefault();last.focus();}
    else if (!event.shiftKey && doc.activeElement === last) {event.preventDefault();first.focus();}
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (saving || !form.reportValidity()) return;
    saving = true;error.textContent = '';
    form.setAttribute('aria-busy','true');
    form.querySelectorAll('button,input,select').forEach(field => field.disabled = true);
    try {await api.createQuickGoal(type.value, +target.value);dialog.close();}
    catch {error.textContent = 'Não foi possível salvar. Verifique o espaço disponível e tente novamente.';}
    finally {saving=false;form.setAttribute('aria-busy','false');form.querySelectorAll('button,input,select').forEach(field => field.disabled=false);}
  });
}
