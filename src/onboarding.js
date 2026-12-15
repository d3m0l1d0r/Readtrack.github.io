const key = 'readtrack.onboarding.v1';
const steps = [
  {title:'Seu espaço de leitura', text:'Bem-vindo ao ReadTrack. Conheça seu espaço em uma apresentação rápida. Você pode pular agora e voltar pelas Configurações.', view:'dash'},
  {title:'Visão geral', text:'Retome a última leitura e acompanhe seu progresso. Calendário e metas ficam juntos para mostrar o ritmo da sua semana.', view:'dash', target:'[data-nav="dash"]'},
  {title:'Biblioteca', text:'Reúna livros e artigos. Ao cadastrar uma leitura, você pode vincular o PDF e preencher os dados disponíveis no documento.', view:'lib', target:'[data-nav="lib"]'},
  {title:'Sessões e Pomodoro', text:'Escolha uma leitura, ajuste o tempo de foco e as pausas. O cronômetro só começa quando você iniciar a sessão.', view:'read', target:'[data-nav="read"]'},
  {title:'Leitor de PDF', text:'Abra um PDF vinculado à sua leitura para destacar, comentar e retomar a página em que parou. A pesquisa, o sumário e o modo foco ficam no leitor.', view:'lib', target:'#pg'},
  {title:'Estatísticas', text:'Veja páginas lidas, tempo de estudo e evolução. Cada sessão registrada ajuda a formar uma visão mais clara dos seus hábitos.', view:'stats', target:'[data-nav="stats"]'},
  {title:'Histórico', text:'Consulte os dias de estudo e suas sessões. Destaques e comentários pertencem a cada livro e ficam no histórico da própria leitura.', view:'hist', target:'[data-nav="hist"]'},
  {title:'Configurações', text:'Escolha tema, cores, posição do menu e intensidade das animações. Aqui também ficam backup, privacidade, contato e esta apresentação.', view:'set', target:'[data-nav="set"]'},
];

export function setupOnboarding(doc, records, navigation) {
  const win = doc.defaultView;
  const dialog = doc.createElement('dialog');
  dialog.className = 'welcome-tour';
  dialog.setAttribute('aria-labelledby', 'tour-title');
  dialog.setAttribute('aria-describedby', 'tour-description');
  dialog.innerHTML = `<div class="tour-spotlight" aria-hidden="true" hidden></div><section class="tour-card"><div class="tour-top"><span class="tour-count"></span><button type="button" data-tour="skip">Pular</button></div><div class="tour-symbol" aria-hidden="true">${APP_ICONS.book}</div><h2 id="tour-title"></h2><p id="tour-description" aria-live="polite" aria-atomic="true"></p><div class="tour-actions"><button type="button" data-tour="back">Voltar</button><button type="button" class="pri" data-tour="next">Conhecer o ReadTrack</button></div></section>`;
  doc.body.append(dialog);
  const card = dialog.querySelector('.tour-card');
  const spotlight = dialog.querySelector('.tour-spotlight');
  const next = dialog.querySelector('[data-tour="next"]');
  const back = dialog.querySelector('[data-tour="back"]');
  let step = 0;
  let origin = 'dash';
  let trigger = null;
  let closing = false;

  function position() {
    if (!dialog.open) return;
    const current = steps[step];
    const target = current.target && doc.querySelector(current.target);
    const rect = target?.getBoundingClientRect();
    const visible = rect && rect.width > 0 && rect.height > 0 && rect.top < win.innerHeight && rect.bottom > 0;
    // Small screens show the actual page behind a compact bottom sheet.
    const spotlightVisible = step > 0 && visible && win.innerWidth > 700;
    spotlight.hidden = !spotlightVisible;
    if (spotlightVisible) Object.assign(spotlight.style, {
      left:Math.max(8, rect.left - 4)+'px', top:Math.max(8, rect.top - 4)+'px',
      width:Math.min(rect.width + 8, win.innerWidth - Math.max(8, rect.left - 4) - 8)+'px',
      height:Math.min(rect.height + 8, win.innerHeight - Math.max(8, rect.top - 4) - 8)+'px',
    });
    card.style.left = '';
    card.style.top = '';
    if (step > 0 && win.innerWidth > 700) {
      const width = card.offsetWidth, height = card.offsetHeight;
      const left = visible && rect.width < 300 ? rect.right + 24 : (win.innerWidth - width)/2;
      const top = visible && rect.width < 300 ? rect.top : (win.innerHeight - height)/2;
      card.style.left = Math.max(16, Math.min(left, win.innerWidth - width - 16))+'px';
      card.style.top = Math.max(16, Math.min(top, win.innerHeight - height - 16))+'px';
    }
  }
  function paint() {
    const current = steps[step];
    navigation.navigate(current.view);
    dialog.querySelector('.tour-count').textContent = step === 0 ? 'Um novo capítulo' : `${step} de ${steps.length - 1}`;
    dialog.querySelector('#tour-title').textContent = current.title;
    dialog.querySelector('#tour-description').textContent = current.text;
    dialog.querySelector('.tour-symbol').hidden = step !== 0;
    back.hidden = step === 0;
    next.textContent = step === 0 ? 'Conhecer o ReadTrack' : step === steps.length - 1 ? 'Começar a usar' : 'Próximo';
    dialog.classList.toggle('tour-welcome', step === 0);
    position();
    next.focus({preventScroll:true});
  }
  function open(source) {
    if (dialog.open || doc.querySelector('dialog[open]')) return;
    trigger = source || null;
    origin = navigation.currentView();
    step = 0;
    dialog.showModal();
    paint();
  }
  async function finish() {
    if (closing) return;
    closing = true;
    try { await records.setItemAsync(key, 'done'); }
    catch {
      const notice = doc.createElement('p');
      notice.className = 'tour-notice';notice.setAttribute('role','status');
      notice.textContent = 'A apresentação foi fechada, mas não foi possível salvar essa preferência. Ela poderá aparecer novamente.';
      doc.body.append(notice);
      win.setTimeout(() => notice.remove(), 8000);
    }
    dialog.close();
    navigation.navigate(origin);
    (trigger?.isConnected ? trigger : doc.querySelector('#nv [aria-current="page"]'))?.focus({preventScroll:true});
    closing = false;
  }
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const buttons = [...dialog.querySelectorAll('button:not(:disabled)')].filter(button => button.getClientRects().length);
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && (doc.activeElement === first || !dialog.contains(doc.activeElement))) {
      event.preventDefault();last.focus();
    } else if (!event.shiftKey && (doc.activeElement === last || !dialog.contains(doc.activeElement))) {
      event.preventDefault();first.focus();
    }
  });
  dialog.addEventListener('cancel', event => {event.preventDefault();finish();});
  dialog.addEventListener('click', event => {
    const action = event.target.closest('[data-tour]')?.dataset.tour;
    if (action === 'skip') finish();
    if (action === 'back' && step > 0) {step--;paint();}
    if (action === 'next') {
      if (step === steps.length - 1) finish();
      else {step++;paint();}
    }
  });
  doc.addEventListener('click', event => {
    const source = event.target.closest('[data-onboarding]');
    if (source) open(source);
  });
  win.addEventListener('resize', position);
  if (!records.getItem(key)) {
    let library;
    try {library = JSON.parse(records.getItem('readtrack_v1') || '{}');} catch {return;}
    const returning = ['books','articles','sessions','goals'].some(field => library[field]?.length) || records.getItem('readtrack_timer');
    if (!returning) open();
  }
}
