// Prepare a local draft. No HTTP submission, tracking or persistence of form data.
const form = document.querySelector('#contact-form');
const status = document.querySelector('#contact-status');
const draft = document.querySelector('#draft-message');
form.addEventListener('input', event => {
  if (event.target.matches('input,textarea')) event.target.setCustomValidity('');
  document.querySelector('#contact-draft').hidden = true;
  status.textContent = '';
});
form.addEventListener('change', () => {document.querySelector('#contact-draft').hidden = true;});
form.addEventListener('submit', event => {
  event.preventDefault();
  const message = form.elements.message;
  message.setCustomValidity(message.value.trim().length < 10 ? 'Descreva sua mensagem com pelo menos 10 caracteres.' : '');
  if (!form.reportValidity()) return;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const topic = form.elements.topic.value;
  const body = `${name ? 'Nome: '+name+'\n' : ''}${email ? 'E-mail para retorno: '+email+'\n' : ''}Assunto: ${topic}\n\n${message.value.trim()}`;
  draft.value = body;
  document.querySelector('#contact-send').href = 'mailto:d3m0l1d0r2021@gmail.com?subject='+encodeURIComponent('[ReadTrack] '+topic)+'&body='+encodeURIComponent(body);
  document.querySelector('#contact-draft').hidden = false;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#draft-title').focus({preventScroll:false});
  status.textContent = 'Mensagem preparada para revisão. Nada foi enviado.';
});
document.querySelector('#contact-copy').addEventListener('click', async () => {
  const output = document.querySelector('#copy-status');
  try {await navigator.clipboard.writeText(draft.value);output.textContent = 'Mensagem copiada.';}
  catch {draft.focus();draft.select();output.textContent = 'Selecione e copie o texto acima.';}
});
