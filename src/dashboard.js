import {sectionHeader,shareButton,statusBadge} from './ui-components.js';
import {eventos,gravar} from './api/config.ts';
import {localDay,habitStats,finishEstimate,sessionCSV,calendarReminder} from './reading-habit.mjs';
import {dailyReading,dailyStory} from './daily-reading.mjs';
import {download} from './backup.js';
import {validateBackup} from './validation.js';
import {installTracker} from './tracker.js';
import {activityLevel,activityLabels} from './activity-scale.mjs';
import {confirmDialog} from './dialogs.js';
/*
 * ReadTrack: acompanhamento de leitura.
 * Módulo do painel, sem backend. Os dados ficam no IndexedDB do navegador.
 *
 * Organização deste script (de cima para baixo):
 *   1. Estado e utilitários     S, save, dk, fmtT, esc, pct ...
 *   2. Timer / Pomodoro         T, tStart, tPause, tSkip, tick
 *   3. Telas                    vDash, vLib, vRead, vStats, vHist, vBook, vGoals, vSet
 *   4. Tema e renderização      applyTheme, render, go
 *   5. Mapa da semana
 *   6. Dicas ao passar o mouse  módulo tooltips.js e atributo data-tip
 *   7. Eventos e inicialização  cliques (data-act), formulários, importar/exportar
 */
// Estado, armazenamento local e utilitários
const $ = (s) => document.querySelector(s),
  KEY = 'readtrack_v1',
  TK = 'readtrack_timer';
let S = { books: [], articles: [], sessions: [], goals: [], set: {} },
  T = null;
try {
  const r = parent.records.getItem(KEY);
  if (r) S = Object.assign(S, parent.validateReadTrack(JSON.parse(r),false));
  T = parent.validateReadTrackTimer(JSON.parse(parent.records.getItem(TK)));
} catch (e) {}
S.articles = S.articles.map(article=>({...article,kind:"article"}));
const save = () => {
    try {
      parent.records.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  },
  saveT = () => {
    try {
      T ? parent.records.setItem(TK, JSON.stringify(T)) : parent.records.removeItem(TK);
    } catch (e) {}
  };
S.set = Object.assign(
  {
    bg: 'preto',
    ac: '#efb28c',
    ct: 70,
    work: 25,
    short: 5,
    long: 15,
    cycles: 4,
    shelf: 'claro',
    nav: 'lado', // menu: 'lado', 'mini' ou 'topo'
  },
  S.set,
);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dk = (t) => {
  const d = new Date(t);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
const fmtT = (ms) => {
  const m = parent.readTrackNumbers.minutes(ms);
  return m >= 60 ? Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') : m + ' min';
};
const clock = (ms,countdown=false) => parent.readTrackNumbers.clock(ms,countdown);
const pct = b => parent.readTrackNumbers.percent(b.currentPage,b.totalPages);
const ST = {
    todo: 'Quero ler',
    doing: 'Lendo',
    paused: 'Pausado',
    done: 'Concluído',
    dropped: 'Abandonado',
  },
  RG = {
    c: 'Personalizado',
    365: 'Últimos 12 meses',
    7: 'Últimos 7 dias',
    30: 'Últimos 30 dias',
    90: 'Últimos 90 dias',
    y: 'Este ano',
    all: 'Todo o período',
  };
const GT = {
  pagesDay: 'Páginas por dia',
  minDay: 'Minutos por dia',
  hoursWeek: 'Horas por semana',
  booksMonth: 'Livros por mês',
  booksYear: 'Livros por ano',
};
const NAV = [
    ['dash', '', 'Visão geral'],
    ['lib', '', 'Biblioteca'],
    ['read', '', 'Pomodoro'],
    ['reader', '', 'Leitor de PDF'],
    ['stats', '', 'Estatísticas'],
    ['hist', '', 'Histórico'],
    ['set', '', 'Configurações'],
  ],
  PT = {
    dash: 'Visão geral',
    lib: 'Minha biblioteca',
    read: 'Pomodoro e leitura',
    pomo: 'Pomodoro e leitura',
    stats: 'Estatísticas',
    hist: 'Histórico',
    goals: 'Metas',
    set: 'Configurações',
    book: 'Livro',
    bookhist: 'Histórico do livro',
    artd: 'Artigo',
  };
let mk = 'book', // tipo do formulário aberto: 'book' ou 'art'
  lt = 'all', // aba da biblioteca: 'all', 'book' ou 'art'
  wo = 0, // semana exibida na Visão geral (0 = esta, -1 = passada...)
  cur = 'dash',
  range = '30',
  grp = 'day',
  hb = '',
  fin = false,
  modal = false,
  editing = null,
  sel = '',
  focus = false,
  swp = false,
  q = '',
  fs = '',
  so = 'rec',
  ob = '',
  rf = '',
  rt = '',
  eg = '';
const nonnegative = value => Number.isFinite(Number(value)) ? Math.max(0,Number(value)) : 0;
const agg = (l) => ({
  p: l.reduce((a, s) => a + nonnegative(s.pagesRead), 0),
  ms: l.reduce((a, s) => a + nonnegative(s.duration), 0),
  n: l.length,
  c: l.reduce((a, s) => a + nonnegative(s.pomodoroCycles), 0),
});
const bkey = (t, g) => {
  const d = new Date(t);
  if (g === 'month') return dk(t).slice(0, 7);
  if (g === 'week') {
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return dk(d);
  }
  return dk(t);
};
const rend = () => (range === 'c' && rt ? new Date(rt + 'T23:59:59').getTime() : Infinity),
  rstart = (r) => {
    if (r === 'c' && rf) return new Date(rf + 'T00:00').getTime();
    if (r === 'c') r = 'all';
    if (r === 'all')
      return S.sessions.length ? Math.min(...S.sessions.map((s) => s.startTime)) : Date.now();
    const d = new Date();
    if (r === 'y') {
      d.setMonth(0, 1);
    } else d.setDate(d.getDate() - (r - 1));
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
function streak() {
  const ds = new Set(S.sessions.map((s) => dk(s.startTime)));
  const d = new Date();
  let n = 0;
  if (!ds.has(dk(d))) d.setDate(d.getDate() - 1);
  while (ds.has(dk(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
function beep() {
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(),
      o = c.createOscillator(),
      g = c.createGain();
    o.connect(g);
    g.connect(c.destination);
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1);
    o.start();
    o.stop(c.currentTime + 1);
  } catch (e) {}
}
/* ---- Timer (timestamps) ---- */
// Livros e artigos têm o mesmo formato; as sessões guardam o id de qualquer um dos dois em bookId
const findItem = (id) =>
  S.books.find((x) => x.id === id) || S.articles.find((x) => x.id === id);
const dur = (m) => Math.max(1, +S.set[m] || 25) * 60000;
const rdMs = () => T.readMs + (T.running && T.mode === 'work' ? Date.now() - T.wStart : 0);
function tNew(id) {
  const b = findItem(id);
  T = {
    bookId: b ? b.id : null,
    startPage: b ? b.currentPage : 0,
    startedAt: Date.now(),
    mode: 'work',
    running: false,
    rem: dur('work'),
    phaseDuration: dur('work'),
    cycleTarget: Math.max(1,Math.round(+S.set.cycles||4)),
    readMs: 0,
    cycles: 0,
    wStart: null,
    end: null,
  };
}
function applyTimerSettings(){
  if(!T)return;
  if(!T.running&&T.mode==='work'&&T.wStart===null&&!T.readMs&&!T.cycles){
    T.rem=dur('work');T.phaseDuration=T.rem;T.cycleTarget=Math.max(1,Math.round(+S.set.cycles||4));
  }
  saveT();
}
function tStart() {
  if (T.running || T.done) return;
  if(T.mode==='work'&&T.wStart===null&&!T.readMs&&!T.cycles){T.rem=dur('work');T.phaseDuration=T.rem;T.cycleTarget=Math.max(1,Math.round(+S.set.cycles||4));}
  const n = Date.now();
  T.running = true;
  T.end = n + T.rem;
  if (T.mode === 'work') T.wStart = n;
  saveT();
}
function tPause() {
  if (!T || !T.running) return;
  const n = Date.now();
  T.rem = Math.max(0, T.end - n);
  if (T.mode === 'work') T.readMs += n - T.wStart;
  T.running = false;
  saveT();
}
function paintT() {
  if (!T) {
    if(document.title!=='ReadTrack')document.title = 'ReadTrack';
    return;
  }
  T.phaseDuration ||= dur(T.mode);
  T.cycleTarget ||= Math.max(1,Math.round(+S.set.cycles||4));
  const rm = T.running ? Math.max(0, T.end - Date.now()) : T.rem,
    t = clock(rm,true),
    e = $('#tmr'),
    r = $('#rd'),
    g = $('#ring');
  if (e && e.textContent!==t) e.textContent = t;
  const elapsed=clock(rdMs());
  if (r && r.textContent!==elapsed) r.textContent = elapsed;
  if (g) {
    const offset=parent.readTrackNumbers.ring(rm,T.phaseDuration,T.done);
    if(parseFloat(g.style.strokeDashoffset)!==offset)g.style.strokeDashoffset=String(offset);
  }
  const title=T.running ? t + ' · ReadTrack' : 'ReadTrack';
  if(document.title!==title)document.title=title;
}
function tSkip() {
  if (!T || T.done) return;
  const n = Date.now();
  if (T.mode === 'work') {
    if (rdMs() < 1000) return;
    if (T.running) T.readMs += n - T.wStart;
    T.cycles++;
    if (T.cycles >= (T.cycleTarget||+S.set.cycles||4)) {
      T.done = true;
      T.running = false;
      T.rem = 0;
      saveT();
      return;
    }
    T.mode = T.cycles % 4 === 0 ? 'long' : 'short';
  } else T.mode = 'work';
  T.rem = dur(T.mode);T.phaseDuration=T.rem;
  if (T.running) {
    T.end = n + T.rem;
    T.wStart = T.mode === 'work' ? n : null;
  }
  saveT();
}
function tSave(ep) {
  tPause();
  const b = findItem(T.bookId);
  if (b) {
    ep = b.totalPages?Math.min(b.totalPages,Math.max(0,+ep||0)):Math.max(0,+ep||0);
    const pr = Math.max(0, ep - T.startPage),
      d = T.readMs;
    if (d > 0 || pr > 0) {
      S.sessions.push({
        id: uid(),
        bookId: b.id,
        startPage: T.startPage,
        endPage: ep,
        pagesRead: pr,
        startTime: T.startedAt,
        endTime: Date.now(),
        duration: d,
        pomodoroCycles: T.cycles,
        completed: T.cycles >= 1,
      });
    }
    b.currentPage = ep;
    b.lastReadAt=Date.now();if(b.pdfKey)b.pdfPage=Math.max(1,ep);
    if (b.totalPages>0 && ep >= b.totalPages) {
      b.status = 'done';
      b.finishDate = b.finishDate || dk(Date.now());
    } else if (ep > 0) {
      b.status = 'doing';
      b.startDate = b.startDate || dk(Date.now());
    }
    save();
  }
  T = null;
  saveT();
  fin = false;
}
function tick() {
  if (!T || !T.running) return;
  let ch = false;
  while (Date.now() >= T.end) {
    if (T.mode === 'work') {
      T.readMs += T.end - T.wStart;
      T.cycles++;
      if (T.cycles >= (T.cycleTarget||+S.set.cycles||4)) {
        T.done = true;
        T.running = false;
        T.rem = 0;
        ch = true;
        break;
      }
      T.mode = T.cycles % 4 === 0 ? 'long' : 'short';
    } else T.mode = 'work';
    const s = T.end;
    if (T.mode === 'work') T.wStart = s;
    T.phaseDuration=dur(T.mode);T.end=s+T.phaseDuration;
    ch = true;
  }
  if (ch) {
    beep();
    saveT();
    if (cur === 'read' || focus) render();
  }
  paintT();syncTimerAnimation();
}
setInterval(tick, 500);
const timerMedia=matchMedia('(prefers-reduced-motion:reduce)');
let timerFrame=0;
function timerCanAnimate(){
  const host=window.frameElement?.closest('dialog');
  return !!T?.running && !T.done && !!$('#tmr') && !document.hidden && (!host||host.open) && !timerMedia.matches && document.documentElement.dataset.motion!=='off';
}
function timerAnimation(){
  timerFrame=0;
  if(!timerCanAnimate())return;
  paintT();timerFrame=requestAnimationFrame(timerAnimation);
}
function syncTimerAnimation(){
  if(timerCanAnimate()){if(!timerFrame)timerFrame=requestAnimationFrame(timerAnimation);}
  else if(timerFrame){cancelAnimationFrame(timerFrame);timerFrame=0;}
}
timerMedia.addEventListener('change',syncTimerAnimation);
new MutationObserver(syncTimerAnimation).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
document.addEventListener('visibilitychange',()=>{tick();paintT();syncTimerAnimation();});
/* ---- Views ---- */
const bcard = (
  b,
  full,
) => {
  const progress = pct(b);
  const cover = parent.readTrackCover(b);
  return `<div class="card book${full ? ' full c' : ''}" data-kind="${b.kind==='article'?'article':'book'}" data-status="${esc(b.status)}"><div class="cov${b.cover ? '' : ' generated-cover'}" style="--cover-hue:${cover.hue}">${b.cover ? `<img src="${esc(parent.safeReadTrackCover(b.cover))}" alt="Capa de ${esc(b.title)}" width="100" height="150" loading="lazy" decoding="async">` : `<span aria-hidden="true">${cover.symbol}</span>`}</div><div class="bi"><small class="document-kind"><span class="document-type">${b.kind==='article'?'Artigo':'Livro'}</span>${b.category?' · '+esc(b.category):''}</small><b><button data-act="${b.kind === 'article' ? 'opena' : 'open'}" data-id="${esc(b.id)}" >${esc(b.title)}</button></b><div class="mu">${esc(b.author)}</div><div class="bar" role="progressbar" aria-label="Progresso de leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><i style="width:${progress}%"></i></div>
<div class="mu">${progress}% · ${full ? `<input class="pg" type="number" min="0" max="${b.totalPages||''}" value="${b.currentPage}" data-id="${esc(b.id)}">` : b.currentPage} / ${b.totalPages||'—'} pág.${full ? ' ' + statusBadge(ST[b.status]||'') : ''}</div>
<div class="row"><button class="sm pri" data-act="go" data-id="${esc(b.id)}">${full ? 'Ler' : 'Continuar leitura'}</button>${full ? `<button class="sm" data-act="${b.kind==='article'?'edita':'edit'}" data-id="${esc(b.id)}">Editar</button><button class="sm" data-act="hist" data-id="${esc(b.id)}">Histórico</button><button class="sm" data-act="del" data-id="${esc(b.id)}">Excluir</button>` : ''}</div></div></div>`;
};
const tile = (k, l, detail = "") =>
  `<div class="card tl"><span class="kpi-symbol" aria-hidden="true">${/Tempo|hora/i.test(l)?navIcons.read:/Páginas/i.test(l)?navIcons.file:/Dias|sequência/i.test(l)?navIcons.hist:/Metas/i.test(l)?navIcons.goals:navIcons.book}</span><div class="mu">${l}</div><div class="k">${k}</div>${detail ? `<small>${detail}</small>` : ""}</div>`;
// Visão geral
function vDash(lastReading = "") {
  const doing = [...S.books, ...S.articles].filter((b) => b.status === 'doing');
  const goal=dailyCalendarGoal();
  const today=dailyReading(S.sessions,goal,new Date(),S.set.habitFreeze);
  const habit=habitStats(S);
  return `<div class="overview-title"><button type="button" data-overview-customize aria-expanded="false" aria-controls="overview-editor">${navIcons.set}<span>Personalizar</span></button></div><section id="overview-editor" class="card overview-editor" hidden aria-label="Personalizar visão geral"></section>
<div class="overview-context"><section class="card date-widget" data-overview-block="date" aria-label="Data atual"></section><section class="card clock-widget" data-overview-block="clock" aria-label="Horário local"></section><section class="card time-widget" data-overview-block="time" aria-label="Tempo de leitura acumulado"></section></div>
<div class="overview-layout"><div class="overview-main"><section class="card daily-streak" data-overview-block="goals"><h2>${APP_ICONS.flame} ${today.streak} ${today.streak===1?'dia':'dias'} em sequência</h2><p>${goal?'Meta diária de '+esc(goal.target)+(goal.type==='minDay'?' minutos':' páginas'):'Dias consecutivos de leitura'}</p><p>${today.status} · <strong>${habit.strength}% de força do hábito</strong>${habit.pause?' · Voltou depois de '+habit.pause+' dia(s) de pausa':''}</p><div class="study-planning">${goalSummary()}</div><div class="story-actions"><label>Dia da publicação <input type="date" id="daily-date" value="${today.key}" max="${today.key}"></label> ${shareButton({action:'daily-story',label:'Salvar para Stories',icon:APP_ICONS.download,variant:'primary'})}</div><output role="status" id="daily-status"></output></section><section data-overview-block="week">${weekMap()}</section></div><section class="card overview-calendar" data-overview-block="calendar" aria-label="Calendário de leitura"></section></div>
<section class="card activity-widget" data-activity-widget aria-label="Mapa anual de leitura"></section><section data-overview-block="last">${lastReading}</section><section data-overview-block="continue"><h2>Continuar lendo</h2>${doing.length ? `<div class="bgrid">${doing.map((b) => bcard(b, false)).join('')}</div>` : '<div class="card mu">Nada em andamento. Cadastre um livro ou artigo na biblioteca.</div>'}</section>`;
}
// Biblioteca: livros e artigos juntos, separados por abas (vídeos podem entrar aqui no futuro)
const KINDS = [
  ['all', 'Tudo'],
  ['book', ' Livros'],
  ['art', ' Artigos'],
];
const sortL = (l) =>
  so === 'rec'
    ? l.slice().reverse()
    : so === 'title'
      ? l.slice().sort((a, b) => a.title.localeCompare(b.title))
      : l.slice().sort((a, b) => pct(b) - pct(a));
const categoryField = (value="Outros") => `<label>Categoria<select name="cat" required><option value="" disabled${!value?' selected':''}>Escolha uma categoria</option>${value&&!parent.readTrackCategories.includes(value)?`<option value="" selected disabled>${esc(value)} · escolha uma categoria</option>`:''}${parent.readTrackCategories.map(category=>`<option value="${esc(category)}"${category===value?' selected':''}>${esc(category)}</option>`).join('')}</select></label>`;
const shelfBook = b => `<button type="button" class="shelf-book" data-act="${b.kind==='article'?'opena':'open'}" data-id="${esc(b.id)}" aria-label="Abrir ${esc(b.title)}${b.author?' · '+esc(b.author):''}" data-tip-heading="${esc(b.title)}" data-tip="${esc(b.author||'')}${b.author?' · ':''}${pct(b)}% lido"><span class="cov${b.cover?'':' generated-cover'}" style="--cover-hue:${parent.readTrackCover(b).hue}">${b.cover?`<img src="${esc(parent.safeReadTrackCover(b.cover))}" alt="" width="100" height="150" loading="lazy" decoding="async">`:`<span aria-hidden="true">${parent.readTrackCover(b).symbol}</span>`}</span></button>`;
const pageState={lib:0,hist:0};
function pageItems(all,view){
  const pages=Math.ceil(all.length/48);
  pageState[view]=Math.max(0,Math.min(pageState[view],pages-1));
  const index=pageState[view];
  return {items:all.slice(index*48,(index+1)*48),pager:pages<=1?'':`<nav class="row pager" aria-label="Paginação"><button data-act="page-prev" data-id="${view}" ${index===0?'disabled':''}>Anterior</button><span>${index+1} / ${pages}</span><button data-act="page-next" data-id="${view}" ${index+1===pages?'disabled':''}>Próxima</button></nav>`};
}
const libraryCards = () => {
  const all=sortL([...(lt==='art'?[]:fl()),...(lt==='book'?[]:fa().map(article=>({...article,kind:'article'})))]);
  const {items,pager}=pageItems(all,"lib");
  if(!items.length)return '<p class="card mu">Nenhuma leitura encontrada. Adicione um livro ou artigo ou ajuste os filtros.</p>';
  if(document.documentElement.dataset.libraryView==='cards')return `<div class="bgrid">${items.map(item=>bcard(item,true)).join('')}</div>${pager}`;
  const groups=[['doing','Lendo agora'],['todo','Próximas leituras'],['done','Concluídos'],['paused','Em pausa'],['dropped','Interrompidos']];
  return `<div class="shelf-room">${groups.map(([status,label])=>{
    const books=items.filter(b=>b.status===status);
    return books.length?`<section class="book-shelf" aria-label="${label}"><div class="shelf-heading"><h3>${label}</h3>${!fs?`<button class="shelf-more" data-act="shelf-status" data-id="${status}" aria-label="Ver estante ${label.toLowerCase()}">Ver estante ${navIcons.right}</button>`:`<span>${books.length} leituras</span>`}</div><div class="shelf-track">${books.map(shelfBook).join('')}</div></section>`:'';
  }).join('')}</div>${pager}`;
};
const recapButton=(extra='')=>shareButton({recap:true,label:'Compartilhar suas leituras',icon:navIcons.share,extra});
const shareMenu = () => `<details class="reading-share-menu"><summary aria-label="Opções de compartilhamento">${navIcons.more}</summary><div>${recapButton()}</div></details>`;
function vLib() {
  const o = (a, v) =>
    a
      .map(([k, t]) => `<option value="${k}"${v === k ? ' selected' : ''}>${t}</option>`)
      .join('');
  const nB = S.books.length,
    nA = S.articles.length,
    cnt = { all: nB + nA, book: nB, art: nA },
    showB = lt !== 'art',
    showA = lt !== 'book',
    tabs = KINDS.map(
      ([k, t]) =>
        `<button class="tb${lt === k ? ' on' : ''}" data-act="lt" data-id="${k}">${t}<span>${cnt[k]}</span></button>`,
    ).join('');
  return `<div class="section-title library-title"><h2>Biblioteca</h2>${recapButton('library-share')}</div><div class="library-toolbar"><div class="library-view-switch" role="group" aria-label="Visual da biblioteca"><button type="button" data-library-view-choice="shelves" aria-pressed="${document.documentElement.dataset.libraryView!=='cards'}">Estantes</button><button type="button" data-library-view-choice="cards" aria-pressed="${document.documentElement.dataset.libraryView==='cards'}">Todos os livros</button></div><label class="library-search"><span class="sr-only">Buscar na biblioteca</span>${navIcons.search}<input id="q" placeholder="Buscar na biblioteca" value="${esc(q)}"></label>${showB?'<button class="library-add" data-act="add">+ Livro</button>':''}${showA?'<button class="library-add" data-act="adda">+ Artigo</button>':''}</div><output class="library-persistence" data-library-persistence role="status"></output><div class="library-filters"><div class="tabs">${tabs}</div><label class="sr-only" for="fs">Filtrar por status</label><select id="fs"><option value="">Todos os status</option>${o(Object.entries(ST),fs)}</select><label class="sr-only" for="so">Ordenar biblioteca</label><select id="so">${o([['rec','Mais recentes'],['title','Título'],['prog','Progresso']],so)}</select></div><div id="library-items">${libraryCards()}</div>`;
}
const registrationHeader = title => `<header class="registration-header"><h2 id="form-title">${title}</h2><button type="button" data-act="close" aria-label="Fechar cadastro">${navIcons.close}</button></header>`;
const registrationFooter = () => `<footer class="registration-footer"><p id="registration-status" role="alert"></p><button type="button" data-act="close">Cancelar</button><button type="submit" class="pri">Salvar</button></footer>`;
const registrationProgress = b => `<details class="registration-progress"><summary>Progresso e datas</summary><fieldset class="registration-section"><legend class="sr-only">Leitura</legend><div class="registration-grid"><label>Total de páginas (opcional)<input name="total" type="number" min="1" value="${b.totalPages||''}"></label><label>Página atual<input name="cur" type="number" min="0" max="${b.totalPages||''}" value="${b.currentPage}"></label></div><label>Status<select name="st">${Object.entries(ST).map(([k,v])=>`<option value="${k}"${b.status===k?' selected':''}>${v}</option>`).join('')}</select></label><details class="registration-dates"${b.startDate||b.finishDate?' open':''}><summary>Datas de leitura</summary><div class="registration-grid"><label>Início<input name="sd" type="date" value="${b.startDate||''}"></label><label>Conclusão<input name="fd" type="date" value="${b.finishDate||''}"></label></div></details></fieldset></details>`;
function bform() {
  if (mk === 'art') return aform();
  const b = editing
    ? S.books.find((x) => x.id === editing)
    : {
        title: '',
        author: '',
        totalPages: '',
        currentPage: 0,
        startDate: '',
        finishDate: '',
        status: 'todo',
      };
  return `<div id="modal"><form id="bf" class="registration-form">${registrationHeader(editing?'Editar livro':'Novo livro')}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o livro</legend><label class="registration-upload"><span>${navIcons.folder} Adicionar PDF <small>Opcional</small></span><input name="pdf" type="file" accept="application/pdf,.pdf"></label><small id="pdf-info" role="status">${esc(b.pdfName||'')}</small><label>Título<input name="title" required value="${esc(b.title)}" placeholder="Nome do livro"></label><label>Autor<input name="author" value="${esc(b.author)}" placeholder="Nome do autor"></label>${categoryField(b.category||'Outros')}</fieldset><section class="online-covers" data-online-covers aria-label="Capas online"><div class="online-cover-heading"><label><input type="checkbox" data-cover-auto aria-label="Buscar capas automaticamente">Busca automática</label><button type="button" data-cover-search aria-label="Buscar capas online">${navIcons.search} Buscar</button></div><small>Open Library: apenas título e autor são consultados online. Escolha a sua edição.</small><p data-cover-status role="status"></p><div class="online-cover-results" data-cover-results></div></section><details class="registration-cover"><summary>Outras opções de capa</summary><fieldset class="cover-options"><legend class="sr-only">Capa do livro</legend><label for="cover-mode">Estilo<select id="cover-mode" name="coverMode">${b.cover ? '<option value="current">Manter capa atual</option>' : ''}<option value="online"${!b.cover&&(!b.coverMode||b.coverMode==='online')?' selected':''}>Buscar capa online</option><option value="generated"${b.coverMode==='generated'?' selected':''}>Capa simples do ReadTrack</option><option value="custom"${b.coverMode==='custom'?' selected':''}>Escolher uma imagem</option><option value="pdf"${b.coverMode==='pdf'?' selected':''}>Usar primeira página do PDF</option></select></label><label id="cover-upload"${b.coverMode==='custom'?'':' hidden'}>Imagem da capa<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"></label><p id="cover-feedback" role="status"></p></fieldset></details>
<details class="registration-bibliography"><summary>Dados bibliográficos</summary><fieldset class="registration-section"><legend class="sr-only">Citação acadêmica</legend><label>Editora<input name="publisher" value="${esc(b.publisher||'')}"></label><div class="registration-grid"><label>Ano<input name="publicationYear" inputmode="numeric" pattern="[1-9][0-9]{3}" maxlength="4" value="${esc(b.publicationYear||'')}"></label><label>Edição<input name="edition" value="${esc(b.edition||'')}"></label></div><label>ISBN<input name="isbn" value="${esc(b.isbn||'')}"></label></fieldset></details>${registrationProgress(b)}</div>${registrationFooter()}</form></div>`;
}
// Sessões de leitura e Pomodoro (telas)
function tview() {
  const b = findItem(T.bookId),
    L = { work: 'Foco', short: 'Pausa curta', long: 'Pausa longa' };
  return `<div class="card c${focus ? ' fc' : ''}"><div class="mu">${b ? esc(b.title) + ' — ' + esc(b.author) : 'Pomodoro livre (nada é salvo)'}</div>${b ? `<div class="bar" style="max-width:320px;margin:8px auto"><i style="width:${pct(b)}%"></i></div><div class="mu">Pág. ${b.currentPage}/${b.totalPages||'—'} · início da sessão: ${T.startPage}</div>` : ''}
<div class="ringw"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="var(--bd)" stroke-width="8"/><circle id="ring" cx="100" cy="100" r="90" fill="none" stroke="var(--ac)" stroke-width="8" stroke-linecap="round" stroke-dasharray="565.5" transform="rotate(-90 100 100)"/></svg><div class="ringi"><div id="tmr" class="big">--:--</div><div class="badge">${T.done ? 'Sessão concluída' : L[T.mode]}</div></div></div>
<div class="mu">Leitura efetiva: <b id="rd"></b> · Ciclos: <b>${T.cycles}/${T.cycleTarget||S.set.cycles}</b></div><div class="row">${T.done ? '' : `<button class="pri" data-act="tog">${T.running ? 'Pausar' : T.readMs || T.cycles || T.rem < dur(T.mode) ? 'Continuar' : 'Iniciar'}</button><button data-act="rst">Reiniciar</button><button data-act="skp"${T.mode === 'work' && !T.readMs && !T.running ? ' disabled' : ''} data-tip="${T.mode === 'work' ? 'Encerra o foco agora e começa o descanso.\nO tempo lido até aqui é contado.' : 'Encerra o descanso e volta para o foco.'}">${T.mode === 'work' ? 'Ir para o descanso' : 'Pular descanso'}</button>`}<button class="${T.done ? 'pri' : ''}" data-act="fin">Finalizar sessão</button></div>
${fin && b ? `<div class="row"><label>Em que página você parou?<input id="ep" type="number" min="0" max="${b.totalPages||''}" value="${b.currentPage}"></label><button class="pri" data-act="fok">Salvar sessão</button><button data-act="fno">Cancelar</button></div>` : ''}</div>`+(b && window.pdfReader?window.pdfReader.readingActions(b,true):'');
}
function startCard() {
  const op = [...S.books, ...S.articles].filter(
    (b) => b.status !== 'done' && b.status !== 'dropped',
  );
  if (!op.some(book=>book.id===sel)) sel=op[0]?.id || '';
  return `<div class="card session-picker">${op.length ? `<fieldset><legend>Escolha sua leitura</legend><div class="session-books">${op.map(book=>`<button type="button" data-act="choose-reading" data-id="${esc(book.id)}" aria-pressed="${sel===book.id}"><strong>${esc(book.title)}</strong>${book.author ? `<span>${esc(book.author)}</span>` : ''}<small>${esc(book.category||'Sem categoria')}</small><small>Página ${book.currentPage} · ${pct(book)}%</small></button>`).join('')}</div></fieldset><div class="row"><button class="pri" data-act="start">Começar sessão</button><button data-act="free">Pomodoro livre</button></div>` : '<p class="mu">Cadastre um livro na biblioteca para iniciar uma sessão.</p>'}</div>`;

}
function pset() {
  const f = (k, label, unit) => `<div class="duration-card"><label for="duration-${k}">${label}</label><div class="duration-stepper"><input id="duration-${k}" type="number" min="1" max="${k==='cycles'?24:240}" data-set="${k}" value="${S.set[k]}" aria-label="${label}"><div><button type="button" data-step="1" data-target="${k}"${+S.set[k]>=(k==='cycles'?24:240)?' disabled':''} aria-label="Aumentar ${label.toLowerCase()}">${navIcons.up}</button><button type="button" data-step="-1" data-target="${k}"${+S.set[k]<=1?' disabled':''} aria-label="Diminuir ${label.toLowerCase()}">${navIcons.down}</button></div></div><small>${unit}</small></div>`;
  return `<div class="row"><h3>Pomodoro</h3><button type="button" data-act="foc" aria-pressed="${focus}">Entrar no modo foco</button></div><div class="row duration-presets">${[25,45,50,60].map(n=>`<button class="sm" aria-pressed="${S.set.work==n}" data-act="pre" data-id="${n}">${n} min</button>`).join('')}</div><div class="duration-grid">${f('work','Foco','minutos')}${f('short','Pausa curta','minutos')}${f('long','Pausa longa','minutos')}${f('cycles','Ciclos','por sessão')}</div>${T&&!T.done&&(T.wStart!==null||T.readMs||T.cycles)?'<p class="mu">A etapa atual mantém seu tempo. Novas durações valem nas próximas etapas; ciclos, na próxima sessão.</p>':''}`;
}
const vFocus = () => (focus?'<h1 class="sr-only">Pomodoro em modo foco</h1>':'')+(T ? tview() : startCard());
function vRead() {
  return `<section class="session-layout"><h2>Sessões</h2>${vFocus()}${pset()}</section>`;
}
// Estatísticas
function chart(keys, vals, u) {
  const mx = Math.max(...vals, 1),
    w = 600 / keys.length;
  let b = '';
  vals.forEach((v, i) => {
    const h = (v / mx) * 120;
    b += `<rect x="${i * w + 1}" y="${140 - h}" width="${Math.max(w - 2, 1)}" height="${h}" rx="2" fill="var(--ac)" tabindex="0" role="img" aria-label="${esc(keys[i])}: ${v}${u}" data-tip-heading="${esc(keys[i])}" data-tip="${v}${u}"></rect>`;
  });
  return `<svg viewBox="0 0 600 170" width="100%" role="group" aria-label="Histórico de leitura"><text x="0" y="12" font-size="11" fill="var(--mu)">máx ${mx}${u}</text>${b}<text x="0" y="162" font-size="11" fill="var(--mu)">${keys[0]}</text><text x="600" y="162" font-size="11" text-anchor="end" fill="var(--mu)">${keys[keys.length - 1]}</text></svg>`;
}
function vStats() {
  const rs = rstart(range),
    all = S.sessions.filter((s) => s.startTime >= rs && s.startTime <= rend()),
    a = agg(all),
    span = Math.max(1, Math.round((Date.now() - rs) / 864e5) + 1);
  const keys = [],
    d = new Date(rs);
  while (d <= new Date()) {
    const k = bkey(d.getTime(), grp);
    if (keys[keys.length - 1] !== k) keys.push(k);
    d.setDate(d.getDate() + 1);
  }
  const ks = keys.slice(-60),
    pg = {},
    mn = {},
    dayP = {};
  all.forEach((s) => {
    const k = bkey(s.startTime, grp);
    pg[k] = (pg[k] || 0) + nonnegative(s.pagesRead);
    mn[k] = (mn[k] || 0) + nonnegative(s.duration) / 60000;
    const x = dk(s.startTime);
    dayP[x] = (dayP[x] || 0) + nonnegative(s.pagesRead);
  });
  const best = Object.entries(dayP).sort((x, y) => y[1] - x[1])[0],
    h = all.filter((s) => !hb || s.bookId === hb).sort((x, y) => y.startTime - x.startTime);
  return `<div class="section-title"><h2>Minha evolução</h2>${shareMenu()}</div><div class="row"><label class="sr-only" for="rg">Período</label><select id="rg">${Object.entries(RG)
    .map(([k, v]) => `<option value="${k}"${range == k ? ' selected' : ''}>${v}</option>`)
    .join('')}</select>
${cdate()}<label class="sr-only" for="gp">Período da meta</label><select id="gp">${[
    ['day', 'Por dia'],
    ['week', 'Por semana'],
    ['month', 'Por mês'],
  ]
    .map(([k, v]) => `<option value="${k}"${grp === k ? ' selected' : ''}>${v}</option>`)
    .join('')}</select></div>
<div class="grid" style="margin-top:12px">${tile(a.p, 'Páginas no período')}${tile(
    S.sessions.reduce((x, s) => x + nonnegative(s.pagesRead), 0),
    'Páginas acumuladas',
  )}${tile(fmtT(a.ms), 'Tempo no período')}${tile(a.n ? fmtT(a.ms / a.n) : '–', 'Tempo médio por sessão')}
${tile(a.ms ? (a.p / (a.ms / 36e5)).toFixed(1) : '–', 'Páginas por hora')}${tile(a.n ? (a.p / a.n).toFixed(1) : '–', 'Páginas por sessão')}${tile((a.p / span).toFixed(1), 'Páginas por dia')}${tile(streak(), 'Dias consecutivos')}${tile(best ? best[1] : '–', 'Melhor dia', best ? 'páginas · '+best[0].split('-').reverse().join('/') : '')}${tile(a.c, 'Ciclos Pomodoro')}${tile(bestStreak(), 'Maior sequência')}${tile(S.goals.filter((g) => g.manual || gval(g) >= g.target).length, 'Metas concluídas')}</div>
<h3>Páginas lidas</h3><div class="card">${chart(
    ks,
    ks.map((k) => pg[k] || 0),
    ' pág.',
  )}</div><h3>Minutos de leitura</h3><div class="card">${chart(
    ks,
    ks.map((k) => Math.round(mn[k] || 0)),
    ' min',
  )}</div>
<h3>Tempo por livro</h3><div class="card">${bdist(all)}</div><h3>Livros concluídos por mês</h3><div class="card">${bmonth()}</div><h3>Metas × resultados</h3><div class="card">${gcmp()}</div>`;
}
function bestStreak() {
  const ds = [...new Set(S.sessions.map((s) => dk(s.startTime)))].sort();
  let b = 0,
    n = 0,
    p = null;
  ds.forEach((k) => {
    const d = new Date(k + 'T00:00');
    n = p && Math.round((d - p) / 864e5) === 1 ? n + 1 : 1;
    p = d;
    b = Math.max(b, n);
  });
  return b;
}
const bdist = (l) => {
  const m = {};
  l.forEach((x) => (m[x.bookId] = (m[x.bookId] || 0) + x.duration));
  const e = Object.entries(m).sort((a, b) => b[1] - a[1]),
    mx = e.length ? e[0][1] : 1;
  return (
    e
      .map(([id, v]) => {
        const b = findItem(id);
        return `<div class="mu">${esc(b ? b.title : '(removido)')} · ${fmtT(v)}</div><div class="bar"><i style="width:${(v / mx) * 100}%"></i></div>`;
      })
      .join('') || '<span class="mu">Sem sessões no período.</span>'
  );
};
const bmonth = () => {
  const m = {};
  S.books.forEach((b) => {
    if (b.status === 'done' && b.finishDate) {
      const k = b.finishDate.slice(0, 7);
      m[k] = (m[k] || 0) + 1;
    }
  });
  const k = Object.keys(m).sort();
  return k.length
    ? chart(
        k,
        k.map((x) => m[x]),
        ' livros',
      )
    : '<span class="mu">Nenhum livro concluído com data registrada.</span>';
};
// Injected from the shared scale module when the dashboard is assembled.


const activityLegend = () => `<div class="calendar-legend" aria-label="Tempo de leitura por dia">${activityLabels.map((label,level)=>`<span><i class="calendar-key level-${level}" aria-hidden="true"></i>${label}</span>`).join('')}</div>`;
// Histórico e calendário
function vHist() {
  const rs = rstart(range),
    h = S.sessions
      .filter((x) => x.startTime >= rs && x.startTime <= rend() && (!hb || x.bookId === hb))
      .sort((x, y) => y.startTime - x.startTime);
  const {items,pager}=pageItems(h,'hist');
  return `<h2>Histórico</h2><section class="card activity-widget" data-activity-widget aria-label="Histórico anual"></section><details id="goal-window"><summary>Minhas metas</summary>${goalSummary()}${vGoals()}</details><details id="session-history"><summary>Histórico de sessões</summary><div class="row"><label class="sr-only" for="rg">Período</label><select id="rg">${Object.entries(RG)
    .map(([k, v]) => `<option value="${k}"${range == k ? ' selected' : ''}>${v}</option>`)
    .join(
      '',
    )}</select>${cdate()}</div><label class="sr-only" for="hb">Filtrar histórico por livro</label><select id="hb"><option value="">Todos os livros e artigos</option>${[...S.books, ...S.articles].map((b) => `<option value="${esc(b.id)}"${hb === b.id ? ' selected' : ''}>${esc(b.title)}</option>`).join('')}</select>
<div class="card" style="margin-top:8px">${
    items
      .map((s) => {
        const b = findItem(s.bookId);
        return `<div class="hi"><span><b>${esc(b ? b.title : '(livro removido)')}</b><br><span class="mu">${sessionDateLabel(s)} · ${s.source==='manual'?'Registro manual':`págs. ${s.startPage}→${s.endPage}`}</span></span><span class="mu">${fmtT(s.duration)} · ${s.pagesRead} pág. · ${s.source==='manual'?'Manual':(s.pomodoroCycles || 0)+' ciclos'}${s.completed === false ? ' · interrompida' : ''} ${s.source==='manual'?sessionEditButton(s):`<button class="sm" data-act="dels" data-id="${esc(s.id)}">×</button>`}</span></div>`;
      })
      .join('') || '<span class="mu">Nenhuma sessão registrada neste período.</span>'
  }</div>${pager}</details><h3>Livros e metas</h3><div class="card">${btl()}</div>`;
}
const cdate = () =>
  range === 'c'
    ? `<input type="date" id="rf" value="${rf}"><input type="date" id="rt" value="${rt}">`
    : '';
// Metas
const EG = () => S.goals.find((g) => g.id === eg) || {},
  PER = {
    pagesDay: 'day',
    minDay: 'day',
    hoursWeek: 'week',
    booksMonth: 'month',
    booksYear: 'year',
  };
function gcmp() {
  return (
    S.goals
      .map((g) => {
        const {value:v,percent:p} = goalProgress(g);
        return `<div class="mu">${esc(g.name || GT[g.type])}: ${v} de ${g.target} (${p}%)</div><div class="bar"><i style="width:${p}%"></i></div>`;
      })
      .join('') || '<span class="mu">Defina metas para compará-las com os resultados.</span>'
  );
}
function btl() {
  const rs = dk(rstart(range)),
    re = range === 'c' && rt ? rt : '9999',
    ev = [];
  S.books.forEach((b) => {
    if (hb && b.id !== hb) return;
    if (b.startDate && b.status !== 'todo')
      ev.push({ d: b.startDate, t: 'Início da leitura', n: b.title });
    if (b.status === 'done' && b.finishDate)
      ev.push({ d: b.finishDate, t: 'Livro concluído', n: b.title });
  });
  if (!hb)
    S.goals.forEach((g) => {
      if (g.doneAt) ev.push({ d: g.doneAt, t: 'Meta alcançada', n: g.name || GT[g.type] });
    });
  return (
    ev
      .filter((e) => e.d >= rs && e.d <= re)
      .sort((a, b) => b.d.localeCompare(a.d))
      .map(
        (e) =>
          `<div class="hi"><span><b>${esc(e.n)}</b></span><span class="mu">${e.t} · ${e.d.split('-').reverse().join('/')}</span></div>`,
      )
      .join('') || '<span class="mu">Nenhum evento no período.</span>'
  );
}
// Detalhe do livro
// Anotações e lista de sessões (usadas na página do livro e na do artigo)
function bTail(book) {
  const items = book.pdfKey ? parent.readTrackHighlights(book.pdfKey) : [];
  const rows = items.slice().sort((a,b)=>a.page-b.page || a.rects[0][1]-b.rects[0][1]).map(note =>
    `<tr><td>Página ${esc(String(note.page))}</td><td><blockquote>${esc(note.text)}</blockquote></td><td>${esc(note.comment || "—")}</td></tr>`);
  return `<section class="book-highlights"><h3>Destaques e comentários</h3>${rows.length ? '<table><thead><tr><th scope="col">Referência</th><th scope="col">Destaque</th><th scope="col">Comentário</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>' : '<p class="mu">Nenhum destaque neste documento.</p>'}</section>`;
}
const manualReadingButton = book => `<div class="manual-reading-entry"><button type="button" data-manual-reading data-book-id="${esc(book.id)}">${navIcons.plus} Registrar leitura</button></div>`;
const sessionDateLabel = session => new Date(session.startTime).toLocaleString('pt-BR',session.source==='manual'?{dateStyle:'short'}:{dateStyle:'short',timeStyle:'short'});
const sessionEditButton = session => session.source==='manual'?`<button type="button" class="sm" data-manual-edit="${esc(session.id)}">Editar registro</button>`:'';
function vBookHistory() {
  const book = findItem(ob);
  if (!book) return vLib();
  const sessions = S.sessions.filter(session=>session.bookId===book.id)
    .sort((a,b)=>b.startTime-a.startTime);
  return `<div class="row"><button data-act="${book.kind==='article'?'opena':'open'}" data-id="${esc(book.id)}">Voltar ao documento</button></div>
    <h2>${esc(book.title)}</h2>${manualReadingButton(book)}${bTail(book)}
    <details id="session-history"><summary>Sessões deste documento</summary>
    ${sessions.map(session=>`<div class="card"><time>${sessionDateLabel(session)}</time><p>${session.source==='manual'?`${session.pagesRead} páginas · Registro manual`:`Páginas ${session.startPage}–${session.endPage}`} · ${fmtT(session.duration)}</p>${sessionEditButton(session)}</div>`).join('') || '<p class="mu">Nenhuma sessão registrada para este documento.</p>'}</details>`;
}
function forecast(book){
  const estimate=finishEstimate(book,S.sessions);
  return estimate?`<p class="mu">Previsão de término · ${estimate.date.toLocaleDateString('pt-BR')} · ${estimate.rate.toFixed(1)} pág./dia no histórico recente</p>`:'';
}
function vBook() {
  const b = findItem(ob);
  if (!b) return vLib();
  const ss = S.sessions
      .filter((x) => x.bookId === b.id)
      .sort((x, y) => y.startTime - x.startTime),
    a = agg(ss);
  return `<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">‹ Biblioteca</button></div>${bcard(b, true)}${manualReadingButton(b)}${forecast(b)}<div class="bst">${tile(a.p, 'Páginas em sessões')}${tile(fmtT(a.ms), 'Tempo de leitura')}${tile(a.n, 'Sessões')}${tile(esc(b.category || '–'), 'Categoria')}</div>${bTail(b)}`;
}

// Artigos (textos criados a partir de livros): cartão, formulário e página de leitura (a lista fica na Biblioteca)
const srcChips = (a) =>
  [
    ...(a.sources || []).map((i) => (S.books.find((b) => b.id === i) || {}).title),
    ...(a.otherSources || '').split(',').map((x) => x.trim()),
  ]
    .filter(Boolean)
    .map((t) => `<span class="chip">${esc(t)}</span>`)
    .join('');
const fa = () =>
  S.articles.filter(
    (a) =>
      (!fs || a.status === fs) &&
      (!q ||
        [a.title, a.author, a.category, a.summary]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase())),
  );
function vArt() {
  const a = S.articles.find((x) => x.id === ob);
  if (!a) return vLib();
  const ss = S.sessions
      .filter((x) => x.bookId === a.id)
      .sort((x, y) => y.startTime - x.startTime),
    g = agg(ss);
  return `<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">‹ Biblioteca</button></div>
${bcard({...a,kind:'article'},true)}${manualReadingButton(a)}
<article class="article-reading">
${srcChips(a) ? `<div class="art-src">Baseado em ${srcChips(a)}</div>` : ''}
${a.summary ? `<p class="art-sum">${esc(a.summary)}</p>` : ''}</article>
<div class="bst">${tile(g.p, 'Páginas em sessões')}${tile(fmtT(g.ms), 'Tempo de leitura')}${tile(g.n, 'Sessões')}${tile(esc(a.category || '–'), 'Categoria')}</div>
${bTail(a)}`;
}
function aform() {
  const b = editing
      ? S.articles.find((x) => x.id === editing)
      : {
          title: '',
          category: '',
          summary: '',
          otherSources: '',
          sources: [],
          totalPages: '',
          currentPage: 0,
          startDate: '',
          finishDate: '',
          status: 'todo',
        };
  return `<div id="modal"><form id="bf" class="registration-form" data-k="art">${registrationHeader(editing?'Editar artigo':'Novo artigo')}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o artigo</legend><label>Título<input name="title" required value="${esc(b.title)}" placeholder="Nome do artigo"></label>${categoryField(b.category||'Outros')}<label>Resumo<textarea name="sum" rows="4" placeholder="Ideias principais do artigo">${esc(b.summary||'')}</textarea></label></fieldset><details class="registration-sources"${(b.sources||[]).length||b.otherSources?' open':''}><summary>Fontes e livros de origem <small>Opcional</small></summary><fieldset class="srcs"><legend class="sr-only">Livros de origem</legend>${S.books.length?S.books.map(x=>`<label class="ck"><input type="checkbox" name="src" value="${esc(x.id)}"${(b.sources||[]).includes(x.id)?' checked':''}>${esc(x.title)}</label>`).join(''):'<p class="mu">Nenhum livro cadastrado.</p>'}</fieldset><label>Outras fontes<input name="osrc" value="${esc(b.otherSources||'')}" placeholder="Separe as fontes por vírgula"></label></details>${registrationProgress(b)}</div>${registrationFooter()}</form></div>`;
}
function gval(g) {
  const now = Date.now(),
    ss = S.sessions;
  if (g.type === 'pagesDay') return agg(ss.filter((s) => dk(s.startTime) === dk(now))).p;
  if (g.type === 'minDay')
    return agg(ss.filter((s) => dk(s.startTime) === dk(now))).ms / 6e4;
  if (g.type === 'hoursWeek')
    return agg(ss.filter((s) => bkey(s.startTime, 'week') === bkey(now, 'week'))).ms / 36e5;
  const n = g.type === 'booksMonth' ? 7 : 4,
    p = dk(now).slice(0, n);
  return S.books.filter((b) => b.status === 'done' && (b.finishDate || '').slice(0, n) === p)
    .length;
}
function goalProgress(goal) {
  return parent.readTrackNumbers.goal(goal,gval(goal));
}
function goalSummary() {
  const periods = {pagesDay:'Hoje', minDay:'Hoje', hoursWeek:'Esta semana', booksMonth:'Este mês', booksYear:'Este ano'};
  const units = {pagesDay:'pág.', minDay:'min', hoursWeek:'h', booksMonth:'livros', booksYear:'livros'};
  const goals = S.goals.map(goal => {
    return {goal,...goalProgress(goal)};
  }).sort((a,b) => Number(a.percent >= 100) - Number(b.percent >= 100));
  return `<section class="card goal-summary" aria-labelledby="goal-summary-title"><div class="goal-summary-heading"><div><h2 id="goal-summary-title">Suas metas</h2><p>Progresso do período atual</p></div><div class="goal-summary-controls"><button type="button" class="goal-summary-add" data-goal-calendar aria-label="Calendário das metas" title="Calendário das metas">${navIcons.hist}</button>${goals.length ? '<button type="button" class="sm" data-act="manage-goals">Ver todas</button>' : ''}<button type="button" class="goal-summary-add" data-quick-goal aria-label="Criar meta" title="Criar meta">${navIcons.plus}${goals.length ? '' : '<span>Criar meta</span>'}</button></div></div>${goals.length ? `<div class="goal-summary-items">${goals.slice(0,3).map(({goal,value,percent}) => {
    const name = goal.name || GT[goal.type];
    const state = goal.manual ? 'Concluída manualmente' : percent >= 100 ? 'Concluída' : goal.deadline && goal.deadline < dk(Date.now()) ? 'Prazo encerrado' : periods[goal.type];
    return `<div class="goal-summary-item"><div class="goal-summary-label"><strong>${esc(name)}</strong><span>${percent}%</span></div><div class="goal-summary-bar" role="progressbar" aria-label="${esc(name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-valuetext="${value} de ${goal.target} ${units[goal.type]}. ${state}"><i style="width:${percent}%"></i></div><div class="goal-summary-detail"><span>${value} de ${goal.target} ${units[goal.type]}</span><span>${state}</span></div></div>`;
  }).join('')}</div>${goals.length > 3 ? `<p class="goal-summary-more">Mostrando 3 de ${goals.length} metas</p>` : ''}` : '<p class="goal-summary-empty">Defina uma meta simples para acompanhar seu ritmo de leitura.</p>'}</section>`;
}
function vGoals() {
  return `<section class="goals" id="goals"><h2 tabindex="-1">Metas</h2><div class="row"><label class="sr-only" for="gt">Tipo de meta</label><select id="gt">${Object.entries(GT)
    .map(
      ([k, v]) => `<option value="${k}"${EG().type === k ? ' selected' : ''}>${v}</option>`,
    )
    .join(
      '',
    )}</select><label class="sr-only" for="gname">Nome da meta</label><input id="gname" placeholder="Nome da meta" value="${esc(EG().name || '')}"><label class="sr-only" for="gdl">Prazo</label><input id="gdl" type="date" title="Prazo" value="${EG().deadline || ''}"><label class="sr-only" for="gn">Valor da meta</label><input id="gn" type="number" min="1" placeholder="Valor" style="width:90px" value="${EG().target || ''}"><button class="pri" data-act="addg">${eg ? 'Salvar meta' : 'Adicionar'}</button>${eg ? '<button data-act="ceg">Cancelar</button>' : ''}</div>
<div style="margin-top:14px;display:grid;gap:10px">${
    S.goals
      .map((g) => {
        const {value:v,percent:p} = goalProgress(g);
        if (p >= 100 && !g.doneAt) {
          g.doneAt = dk(Date.now());
          save();
        }
        return `<div class="card"><b>${esc(g.name || GT[g.type])}</b> <span class="mu">${GT[g.type]}${g.deadline ? ' · prazo ' + g.deadline.split('-').reverse().join('/') : ''} · ${p >= 100 ? 'Concluída' : g.deadline && g.deadline < dk(Date.now()) ? 'Vencida' : 'Em andamento'}</span><div class="row"><svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--bd)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ac)" stroke-width="6" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="${163.4 * (1 - p / 100)}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="13" fill="var(--tx)">${p}%</text></svg><div class="mu">${v} / ${g.target}<div class="row" style="margin-top:4px"><button class="sm" data-act="edg" data-id="${esc(g.id)}">Editar</button>${p >= 100 ? '' : `<button class="sm" data-act="cmp" data-id="${esc(g.id)}">Concluir</button>`}<button class="sm" data-act="delg" data-id="${esc(g.id)}">Remover</button></div></div></div></div>`;
      })
      .join('') || '<div class="card mu">Nenhuma meta definida.</div>'
  }</div></section>`;
}
// Configurações (aparência, modo foco e dados)
function habitControls(){
  const options=(items,current)=>items.map(([key,label])=>`<option value="${key}" ${key===current?'selected':''}>${label}</option>`).join('');
  return `<details class="settings-card"><summary>Rotina de leitura</summary><form id="habit-form">
  <label class="setting-row">Frequência<select name="frequency">${options([['daily','Todos os dias'],['weekly','Dias por semana'],['alternate','Dias alternados']],S.set.habitFrequency||'daily')}</select></label>
  <label class="setting-row">Dias por semana<input type="number" name="times" min="1" max="7" value="${Number(S.set.habitTimes)||3}"></label>
  <label class="setting-row">Conta como prática<select name="unit">${options([['activity','Qualquer leitura'],['pages','Páginas'],['minutes','Minutos'],['chapters','Capítulos estimados'],['finished','Livro concluído']],S.set.habitUnit||'activity')}</select></label>
  <label class="setting-row">Quantidade por dia de prática<input type="number" min="1" required name="target" value="${Number(S.set.habitTarget)||1}"></label>
  <label class="setting-row">Páginas por capítulo (estimativa)<input type="number" min="1" required name="chapter" value="${Number(S.set.habitChapter)||10}"></label>
  <p>Usamos sessões com páginas e tempo dos últimos 28 dias para estimar equivalências. A força considera quatro semanas, com peso maior para as mais recentes.</p>
  <label><input type="checkbox" name="freeze" ${S.set.habitFreeze?'checked':''}> Proteger um dia de pausa por semana</label><button>Salvar rotina</button><output role="status"></output></form></details>
  <details class="settings-card"><summary>Lembrete diário</summary><label>Horário local <input id="habit-time" type="time" value="${/^\d{2}:\d{2}$/.test(S.set.habitTime)?S.set.habitTime:'19:00'}"></label>
  <p>Com o site aberto, permita notificações neste aparelho. Para receber também com o site fechado, importe o lembrete no calendário do celular ou computador e habilite seus alertas.</p>
  <button data-act="habit-notify">Ativar no navegador</button> <button data-act="habit-off">Desativar no navegador</button> <button data-act="habit-calendar">Baixar para o calendário</button><output id="habit-status" role="status"></output></details>`;
}
document.addEventListener('submit',async event=>{
  if(event.target.id!=='habit-form')return;
  event.preventDefault();
  const form=event.target, fields=new FormData(form);
  const previous={...S.set};
  if(S.set.habitFrequency!==fields.get('frequency')||!S.set.habitAnchor)S.set.habitAnchor=localDay(Date.now());
  Object.assign(S.set,{habitFreeze:fields.has('freeze'),habitFrequency:fields.get('frequency'),habitTimes:Number(fields.get('times')),habitUnit:fields.get('unit'),habitTarget:Number(fields.get('target')),habitChapter:Number(fields.get('chapter'))});
  const result=await gravar(KEY,JSON.stringify(S));
  if(!result.ok)S.set=previous;
  form.querySelector('output').textContent=result.ok?'Rotina salva.':'Não foi possível salvar a rotina.';
});
setInterval(async()=>{
  const time=parent.records.getItem('habit.notification.time'), now=new Date();
  if(!time || now.toTimeString().slice(0,5)!==time || parent.records.getItem('habit.notification.last')===dk(now) || parent.Notification?.permission!=='granted')return;
  const registration=await parent.navigator.serviceWorker?.getRegistration();
  if(registration){await registration.showNotification('Hora de ler',{body:'Sua biblioteca está pronta.',tag:'readtrack-reading'});parent.records.setItem('habit.notification.last',dk(now));}
},30000);
function vSet() {
  const modes=[['lado','Lateral'],['mini','Lateral compacta'],['topo','Topo'],['topo-mini','Topo compacto']];
  return `<div class="settings-page"><section class="settings-section" id="account-settings"></section>
    <section class="settings-section">${sectionHeader('Aparência','Seu espaço de leitura.')}<div class="settings-card">
      <label class="setting-row"><span>Tema</span><select class="theme-select" aria-label="Tema da interface"></select></label>

      <fieldset class="navigation-options"><legend>Posição do menu</legend><div class="row">${modes.map(([id,label])=>`<button type="button" data-act="nv" data-id="${id}" aria-pressed="${S.set.nav===id}">${label}</button>`).join('')}</div></fieldset>
    </div></section>
    <section class="settings-section" id="workspace-settings"></section><section class="settings-section">${sectionHeader('Leitura','Ajuste o conforto do texto e do PDF.')}<div class="settings-card">
      <label class="setting-row"><span>Fonte dos artigos</span><select data-experience="font"><option value="sans">Moderna</option><option value="serif">Editorial</option></select></label>
      <label class="setting-range"><span>Tamanho do texto <output></output> px</span><input data-experience="size" type="range" min="16" max="28" step="1"></label>
      <label class="setting-range"><span>Entrelinhas <output></output></span><input data-experience="line" type="range" min="1.65" max="1.8" step=".05"></label>
      <label class="setting-switch" for="keep-reader"><span>Manter atalho do leitor após a primeira leitura</span><input id="keep-reader" type="checkbox" ${parent.records.getItem("reader.keepActive")==="true"?"checked":""}></label>
      <div class="settings-links"><button data-tools="PDF">Configurar leitor de PDF ${navIcons.right}</button><a href="demo.html" target="_blank" rel="noopener">Experimentar leitura de demonstração</a></div>
    </div></section>
    <section class="settings-section">${sectionHeader('Foco e movimento','Encontre seu ritmo.')}<div class="settings-card">
      <label class="setting-switch"><span>Animações suaves</span><input type="checkbox" data-experience="motion"></label>
      <div class="setting-row"><span>Modo foco em tela cheia</span><button data-act="foc">Entrar no modo foco</button></div>
    </div></section>
    <section class="settings-section">${sectionHeader("Hábitos")}${habitControls()}</section><section class="settings-section transfer">${sectionHeader('Seus dados','Guarde uma cópia da sua biblioteca.')}<div class="settings-card">
      <div class="settings-links"><button data-tools="Exportações">Exportações e backup ${navIcons.right}</button></div>
      <details class="settings-card" id="compact-backup"><summary>Backup dos estudos</summary>
  <p>Livros, notas, metas e sessões. As imagens e os PDFs ficam no aparelho.</p>
  <label>Backup automático <select id="compact-frequency">${[[1,'Diário'],[7,'Semanal'],[0,'Manual']].map(([v,l])=>`<option value="${v}" ${Number(parent.records.getItem('backup.frequency')??1)===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <div class="row"><button data-act="compact-create">Fazer backup agora</button><button data-act="compact-get">Baixar última cópia</button><label>Restaurar de um arquivo <input type="file" id="compact-file" accept=".gz"></label></div>
  ${parent.readTrackAccount?.user?'<button data-act="compact-cloud">Cópias da conta</button><div id="compact-history"></div>':''}
  <output id="compact-feedback" role="status"></output></details><details id="settings-json"><summary>Transferir estudos</summary><div class="transfer-grid"><div><h3>Exportar</h3><button data-act="exp">Baixar TXT leve</button> <button data-act="habit-csv">Sessões em CSV</button> <button data-act="habit-md">Estatísticas para Obsidian</button></div><div><label for="jf">Importar arquivo</label><input id="jf" type="file" accept=".txt,.json,text/plain,application/json"></div></div>
      <p>O TXT inclui a biblioteca, os destaques e os registros de leitura. PDFs e imagens de capa ficam no aparelho.</p><label for="js">Importar texto</label><textarea id="js" rows="5"></textarea><button data-act="imp">Importar texto</button></details>
      <output id="transfer-status" role="status"></output>
      <details class="settings-card"><summary>Diagnóstico local</summary><pre id="local-log">${esc(eventos().map(e=>e.quando+' · '+e.origem+' · '+e.erro).join('\n')||'Nenhuma falha registrada.')}</pre><button data-act="copy-log">Copiar diagnóstico</button></details><details class="settings-danger"><summary>Apagar dados</summary><p>${parent.readTrackAccount?.user?'Apaga os estudos desta conta também nos outros aparelhos. As configurações e a conta são mantidas.':'Remove os dados salvos neste navegador.'}</p><button class="button-destructive" data-act="clr">Apagar tudo</button></details>
    </div></section>
    <section class="settings-section settings-information">${sectionHeader('Sobre o ReadTrack','Informações do projeto e de uso dos seus dados.')}<div><div class="settings-links"><button type="button" class="ui-button ui-button--ghost" data-onboarding>Conhecer o ReadTrack novamente</button></div><nav class="settings-information-links" aria-label="Informações do projeto"><a href="sobre.html" target="_blank" rel="noopener noreferrer">Sobre e acessibilidade</a><a href="privacidade.html" target="_blank" rel="noopener noreferrer">Privacidade</a><a href="termos.html" target="_blank" rel="noopener noreferrer">Termos de uso</a><a href="contato.html" target="_blank" rel="noopener noreferrer">Contato e suporte</a></nav><p class="settings-information-note">Os links abrem em uma nova aba.</p></div></section></div>`;
}
const V = {
  dash: vDash,
  lib: vLib,
  read: vRead,
  pomo: vRead,
  stats: vStats,
  hist: vHist,
  book: vBook,
  bookhist: vBookHistory,
  artd: vArt,
  goals: vGoals,
  set: vSet,
};
// Tema, cabeçalho e renderização principal
function applyTheme() {
  window.refreshReadTrackTheme?.();
}
const hdr = () =>
  `<div><h1 class="ht">${focus ? 'Modo foco' : PT[cur]}</h1></div><div class="row" style="margin:0;justify-content:flex-end">${focus ? '<button class="sm" data-act="foc">Sair do foco</button>' : ''}</div>`;
const navIcons=APP_ICONS;
let rendering=false,renderAgain=false;
function render() {
  if(rendering){renderAgain=true;return;}
  rendering=true;
  try {
  applyTheme();
  document.body.classList.toggle('focus', focus);
  document.body.classList.toggle('nt', ['topo','topo-mini'].includes(S.set.nav));
  document.body.classList.toggle('top-compact', S.set.nav === 'topo-mini');
  document.body.classList.toggle('nm', S.set.nav === 'mini');
  $('#nv').innerHTML =
    NAV.filter(([key])=>key!=="reader" || (parent.records.getItem("reader.seen")==="true" && parent.records.getItem("reader.keepActive")==="true")).map(
      ([k, i, l]) =>
        `<a href="#${k}" data-nav="${k}" title="${l}" aria-label="${l}" class="${cur === k || (cur === 'pomo' && k === 'read') || (['book','bookhist'].includes(cur) && k === 'lib') || (cur === 'artd' && k === 'lib') ? 'on' : ''}">${navIcons[k]}<span class="lb">${l}</span></a>`,
    ).join('');
  $('#hd').innerHTML = hdr();
  window.refreshReadTrackTheme?.();
  $('#nv .on')?.setAttribute('aria-current','page');
  const p = $('#pg');
  const expandedGoals=!!p.querySelector("#goal-window[open]");
  const expandedHistory=!!p.querySelector("#session-history[open]");
  p.innerHTML = focus ? vFocus() : V[cur]();
  window.refreshReadTrackTheme?.();
  if(expandedGoals && p.querySelector("#goal-window"))p.querySelector("#goal-window").open=true;
  if(expandedHistory && p.querySelector("#session-history"))p.querySelector("#session-history").open=true;
  const modalBox = $('#mdl');
  modalBox.innerHTML = modal ? bform() : '';
  if (modal && !modalBox.open) modalBox.showModal();
  if (!modal && modalBox.open) modalBox.close();
  modalBox.oncancel = event => { event.preventDefault(); modal=false; render(); };
  for (const field of document.querySelectorAll('label input,label select,label textarea')) {
    if (!field.id && field.name) field.id='field-'+field.name;
    if (field.id) field.closest('label').htmlFor=field.id;
  }
  if (swp) {
    p.classList.remove('sw');
    void p.offsetWidth;
    p.classList.add('sw');
    swp = false;
  }
  paintT();syncTimerAnimation();
  document.dispatchEvent(new CustomEvent("readtrack:render",{detail:{view:cur}}));
  } finally {
    rendering=false;
    if(renderAgain){renderAgain=false;queueMicrotask(render);}
  }
}
const go = (p) => {
  if (p === 'art') {
    p = 'lib';
    lt = 'art';
  }
  if (p === 'dash' && cur !== 'dash') wo = 0;
  cur = p;
  fin = false;
  render();
  scrollTo(0, 0);
};
const fl = () =>
  S.books.filter(
    (b) =>
      (!fs || b.status === fs) &&
      (!q ||
        (b.title + ' ' + b.author + ' ' + (b.category || ''))
          .toLowerCase()
          .includes(q.toLowerCase())),
  );
/* ---- Mapa da semana ---- */
function dailyCalendarGoal() {
  const goals=S.goals.filter(goal=>['pagesDay','minDay'].includes(goal.type) && (!goal.deadline || goal.deadline >= dk(Date.now())));
  return goals.find(goal=>goal.id===S.set.calendarGoal) || goals.find(goal=>goal.type==='pagesDay') || goals[0];
}
function weekMap() {
  const D = 864e5,
    now = new Date(),
    ix = (now.getDay() + 6) % 7,
    at = (o) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - ix + wo * 7 + o),
    M0 = at(0).getTime(),
    by = {};
  S.sessions.forEach((s) => {
    const k = dk(s.startTime),
      x = by[k] || (by[k] = { ms: 0, p: 0 });
    x.ms += nonnegative(s.duration);
    x.p += nonnegative(s.pagesRead);
  });
  const cm = (m) =>
      m < 1
        ? '–'
        : m >= 60
          ? Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0')
          : m + 'm',
    N = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const days = N.map((n, i) => {
    const d = at(i),
      k = dk(d.getTime()),
      x = by[k] || { ms: 0, p: 0 };
    return {
      n,
      k,
      d: d.getDate(),
      m: parent.readTrackNumbers.minutes(x.ms),
      ms: x.ms,
      p: x.p,
      f: wo === 0 && i > ix,
      t: wo === 0 && i === ix,
    };
  });
  const tms = days.filter(x=>!x.f).reduce((a, x) => a + x.ms, 0),
    tp = days.filter(x=>!x.f).reduce((a, x) => a + x.p, 0),
    rd = days.filter((x) => !x.f && (x.ms > 0 || x.p > 0)).length,
    el = wo === 0 ? ix + 1 : 7,
    tmin = tms / 6e4,
    avg = tmin / el;
  let lw = 0;
  for (let i = 0; i < el; i++) {
    const x = by[dk(at(i - 7).getTime())];
    if (x) lw += x.ms;
  }
  const fd = new Date(
      S.sessions.length ? Math.min(...S.sessions.map((s) => s.startTime)) : M0,
    ),
    f0 = new Date(fd.getFullYear(), fd.getMonth(), fd.getDate()).getTime(),
    st0 = Math.max(f0, M0 - 28 * D),
    av = Math.round((M0 - st0) / D);
  let bm = 0;
  if (av > 0)
    S.sessions.forEach((s) => {
      if (s.startTime >= st0 && s.startTime < M0) bm += nonnegative(s.duration);
    });
  const base = av > 0 ? bm / 6e4 / av : 0;
  const ref = wo === 0 ? 'nas últimas semanas' : 'nas 4 semanas anteriores',
    fk = new Date(fd.getFullYear(), fd.getMonth(), fd.getDate() - ((fd.getDay() + 6) % 7)).getTime(),
    canPrev = S.sessions.length > 0 && M0 > fk,
    fm = (d) => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''),
    rng = fm(at(0)) + ' – ' + fm(at(6)),
    lbl = wo === 0 ? 'Esta semana' : wo === -1 ? 'Semana passada' : rng;
  let v;
  if (tmin < 1 && tp < 1)
    v = {
      c: 'none',
      t: 'Nenhuma leitura nesta semana',
      s: wo === 0 ? 'Uma sessão curta hoje já começa o seu mapa.' : 'Nenhuma sessão registrada nessa semana.',
    };
  else if (base > 0) {
    const r = avg / base;
    v =
      r >= 1.15
        ? {
            c: 'strong',
            t: 'Semana forte',
            s: `Média de ${Math.round(avg)} min por dia, ${Math.round(avg-base)} min acima da média ${ref}.`,
          }
        : r >= 0.85
          ? {
              c: 'normal',
              t: 'Semana no seu ritmo',
              s: `Sua média diária ${wo === 0 ? 'está' : 'foi'} parecida com a ${wo === 0 ? 'das últimas semanas' : 'das 4 semanas anteriores'}.`,
            }
          : {
              c: r >= 0.5 ? 'low' : 'weak',
              t: r >= 0.5 ? 'Semana abaixo do seu ritmo' : 'Semana fraca',
              s: `Média de ${Math.round(avg)} min por dia, ${Math.round(base-avg)} min abaixo da média ${ref}.`,
            };
  } else
    v =
      avg >= 30
        ? {
            c: 'strong',
            t: 'Semana forte',
            s: `Média de ${Math.round(avg)} min por dia. Ainda não há semanas anteriores para comparar.`,
          }
        : avg >= 10
          ? {
              c: 'normal',
              t: 'Semana moderada',
              s: `Média de ${Math.round(avg)} min por dia. Ainda não há semanas anteriores para comparar.`,
            }
          : {
              c: 'low',
              t: 'Semana leve',
              s: `Média de ${Math.round(avg)} min por dia. Ainda não há semanas anteriores para comparar.`,
            };
  const difference=tms-lw;
  const comparison=lw>0?(Math.abs(difference)<30000?"Mesmo tempo":(difference>0?"+":"−")+fmtT(Math.abs(difference))):"Sem base anterior";
  const mx = Math.max(45,...days.map(day=>day.m),Math.round(base*1.5));
  const col = x => `<button class="wd l${x.f ? 0 : activityLevel(x.ms,x.p)}${x.t ? ' today' : ''}" data-act="wkd" data-id="${x.k}"${x.f ? ' disabled' : ''} data-tip="${x.p} páginas · ${x.m} min · ${S.sessions.filter(s=>dk(s.startTime)===x.k&&s.source!=='manual').length} sessões de Pomodoro" aria-label="${x.n} ${x.d}: ${x.m} minutos, ${x.p} páginas"><span class="wv">${x.f ? '' : cm(x.m)}</span><span class="wt"><i style="height:${x.f || !x.ms ? 0 : Math.max(4,Math.min(100,x.m/mx*100))}%"></i>${base>0 ? `<em style="bottom:${Math.min(100,base/mx*100)}%" aria-hidden="true"></em>` : ''}</span><span>${x.n}</span><span class="mu">${x.d}</span></button>`;
  return `<div class="card wk"><div class="wkn"><button class="sm" data-act="wp"${canPrev ? '' : ' disabled'} aria-label="Semana anterior">‹</button><b>${lbl}</b>${wo >= -1 ? `<span class="mu">${rng}</span>` : ''}<button class="sm" data-act="wn"${wo < 0 ? '' : ' disabled'} aria-label="Próxima semana">›</button>${wo < 0 ? '<button class="sm" data-act="w0">Esta semana</button>' : ''}</div><div class="wkh"><div><div class="wkt" data-tip="${base > 0 ? `A linha pontilhada nas barras marca o seu dia normal (${Math.round(base)} min).\n` : ''}Compara a sua média por dia nesta semana com a das últimas 4 semanas."><span class="dot ${v.c}"></span>${v.t}</div><div class="mu">${v.s}</div></div><span class="badge">Leu em ${rd} de ${el} ${el > 1 ? 'dias' : 'dia'}</span></div>
<div class="wkg">${days.map(col).join('')}</div><details class="calendar-guide"><summary>Como ler o calendário ${navIcons.down}</summary><div>${activityLegend()}${base > 0 ? `<p class="calendar-guide-note">A linha pontilhada marca o seu dia normal nas últimas semanas (${Math.round(base)} min).</p>` : ''}</div></details>
<div class="ws"><div><b>${fmtT(tms)}</b><span class="mu">lidos na semana</span></div><div><b>${tp}</b><span class="mu">páginas</span></div><div><b>${fmtT(tms / el)}</b><span class="mu">${wo === 0 ? 'por dia, até hoje' : 'por dia'}</span></div><div class="week-comparison" data-tip-heading="Comparação semanal" data-tip="${wo===0?'Segunda-feira até hoje nas duas semanas':'Duas semanas completas'} · Período selecionado: ${fmtT(tms)} · Período anterior: ${fmtT(lw)}"><b>${comparison}</b><span class="mu">vs. semana anterior${wo===0?' · mesmos dias':''}</span></div></div>

</div>`;
}
/* ---- Events ---- */
document.addEventListener('click', async(e) => {
  const group=e.target.closest('[data-tools]');if(group){parent.dispatchEvent(new CustomEvent('study-settings',{detail:group.dataset.tools}));return}
  const n = e.target.closest('[data-nav]');
  if(n) e.preventDefault();
  if (n) return n.dataset.nav==="reader"?parent.document.getElementById("back").click():go(n.dataset.nav);
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act,
    id = t.dataset.id;
  if(a==='compact-cloud'||a==='compact-cloud-day'){
    const out=$('#compact-feedback');
    try{
      if(a==='compact-cloud-day'){download('readtrack-'+id+'.json.gz',await parent.compactBackup.cloudCopy(id),'application/gzip');return;}
      const days=await parent.compactBackup.cloudHistory();
      $('#compact-history').replaceChildren();
      for(const {day} of days){
        const button=document.createElement('button');button.dataset.act='compact-cloud-day';button.dataset.id=day;button.textContent='Baixar '+day;$('#compact-history').append(button);
      }
      out.textContent=days.length?'Escolha a data da cópia.':'A primeira cópia ficará disponível após o agendamento diário.';
    }catch{out.textContent='Não foi possível consultar as cópias da conta.';}
    return;
  }
  if(a==='compact-get'||a==='compact-create'){
    const out=$('#compact-feedback');t.disabled=true;out.textContent='Preparando cópia…';
    try{
      const api=parent.compactBackup;
      const copy=a==='compact-create'?await api.createCopy():await api.get();
      if(!copy)throw Error('Faça a primeira cópia.');
      download('readtrack-'+copy.resumo.data.slice(0,10)+'.json.gz',copy.blob,'application/gzip');
      out.textContent='Cópia pronta · '+Math.ceil(copy.blob.size/1024)+' KB';
    }catch(error){out.textContent=error.message;}finally{t.disabled=false;}
    return;
  }
  if(a==='page-next'||a==='page-prev'){if(Object.hasOwn(pageState,id))pageState[id]+=a==='page-next'?1:-1;render();return;}
  if(a==='copy-log'){try{await navigator.clipboard.writeText($('#local-log').textContent);t.textContent='Copiado';}catch{const range=document.createRange();range.selectNodeContents($('#local-log'));getSelection().removeAllRanges();getSelection().addRange(range);}return;}
  if(a==='habit-csv'){download('sessoes-readtrack.csv',sessionCSV(S),'text/csv;charset=utf-8');return;}
  if(a==='habit-md'){
    const totals=agg(S.sessions), date=dk(Date.now());
    const note=['---','date: '+date,'tags: [readtrack, leitura]','---','# Estatísticas de leitura','',totals.n+' sessões · '+totals.p+' páginas · '+fmtT(totals.ms),'','Força do hábito: '+habitStats(S).strength+'%','',...S.books.map(b=>'- '+b.title+' · '+b.currentPage+'/'+b.totalPages+' páginas')];
    download('Leitura '+date+'.md',note.join('\n'),'text/markdown');return;
  }
  if(['habit-calendar','habit-off','habit-notify'].includes(a)){
    const time=$('#habit-time').value,status=$('#habit-status');
    if(a==='habit-off'){parent.records.removeItem('habit.notification.time');status.textContent='Lembrete do navegador desativado.';return;}
    if(!time){status.textContent='Escolha um horário.';return;}
    S.set.habitTime=time;save();
    if(a==='habit-calendar'){download('leitura-diaria.ics',calendarReminder(time),'text/calendar');return;}
    try{
      if(parent.Notification && await parent.Notification.requestPermission()==='granted'){
        await parent.records.setItemAsync('habit.notification.time',time);status.textContent='Lembrete ativo às '+time+'.';
      }else status.textContent='Notificações indisponíveis. Use o lembrete de calendário.';
    }catch{status.textContent='Use o lembrete de calendário neste navegador.';}
    return;
  }
  if(a==='daily-story'){
    const input=$('#daily-date');
    if(!input.value || !input.reportValidity())return;
    t.disabled=true;
    try{download('readtrack-'+input.value+'.png',await dailyStory(S,dailyCalendarGoal(),new Date(input.value+'T12:00:00')),'image/png');$('#daily-status').textContent='Imagem pronta para compartilhar.';}
    catch{$('#daily-status').textContent='Não foi possível gerar a imagem.';}
    finally{t.disabled=false;}
    return;
  }
  if(a==='shelf-status'){fs=id;render();document.querySelector('#fs')?.focus();return;}
  if (a === 'manage-goals') {
    go('hist');
    $('#goal-window').open=true;
    $('#goals').scrollIntoView({block:'start'});
    $('#goals h2').focus({preventScroll:true});
    return;
  }
  if (a === 'del' || a === 'clr') {
    if (!t.dataset.c) {
      t.dataset.c = 1;
      t.textContent = 'Confirmar?';
      setTimeout(() => {
        delete t.dataset.c;
        t.textContent = a === 'del' ? 'Excluir' : 'Apagar tudo';
      }, 3000);
      return;
    }
    if(a==='clr'&&parent.readTrackAccount?.user){
      try{const previousSet=S.set;await parent.records.eraseStudiesAsync();S=parent.validateReadTrack(JSON.parse(parent.records.getItem(KEY)));S.set={...previousSet,...S.set};T=null;return render();}
      catch(error){t.textContent='Não foi possível apagar. Tente novamente.';return;}
    }
    if (a === 'del') {
      S.books = S.books.filter((b) => b.id !== id);
      S.articles = S.articles.filter((b) => b.id !== id);
      if (cur === 'artd') cur = 'lib';
      S.sessions = S.sessions.filter((s) => s.bookId !== id);
      if (T && T.bookId === id) {
        T = null;
        saveT();
      }
    } else {
      S.books = [];
      S.articles = [];
      S.sessions = [];
      S.goals = [];
      T = null;
      saveT();
    }
    save();
    return render();
  }
  if (a === 'reader') return parent.document.getElementById('back').click();
  if (a === 'add' || a === 'adda') {
    editing = null;
    modal = true;
    mk = a === 'add' ? 'book' : 'art';
  } else if (a === 'edit' || a === 'edita') {
    editing = id;
    modal = true;
    mk = a === 'edit' ? 'book' : 'art';
  } else if (a === 'close') modal = false;
  else if (a === 'go') {
    sel = id;
    return go('read');
  } else if (a === 'hist') {
    ob = id;
    return go('bookhist');
  } else if (a === 'choose-reading') {
    sel=id;
  } else if (a === 'start') {
    const v = sel;
    if (v) {
      tNew(v);
      tStart();
    }
  } else if (a === 'free') {
    tNew(null);
    tStart();
  } else if (a === 'tog') {
    T.running ? tPause() : tStart();
  } else if (a === 'rst') {
    tPause();
    T.rem = dur(T.mode);T.phaseDuration=T.rem;
    saveT();
  } else if (a === 'fin') {
    tPause();
    if (!T.bookId) {
      T = null;
      saveT();
    } else fin = true;
  } else if (a === 'fno') fin = false;
  else if (a === 'fok') tSave($('#ep').value);
  else if (a === 'skp') {
    tSkip();
  } else if (a === 'foc') {
    focus = !focus;
    parent.readTrackFullscreen(focus);
    swp = true;
  } else if (a === 'lt') {
    lt = id;
  } else if (a === 'nv') {
    S.set.nav = id;
    save();
  } else if (a === 'wp') {
    wo--;
  } else if (a === 'wn') {
    wo = Math.min(0, wo + 1);
  } else if (a === 'w0') {
    wo = 0;
  } else if (a === 'bg') {
    S.set.bg = id;
    save();
  } else if (a === 'tone') {
    S.set.tone=id;save();
  } else if (a === 'acc') {
    S.set.ac = id;
    save();
  } else if (a === 'pre') {
    S.set.work = +id;
    save();
    applyTimerSettings();
  } else if (a === 'wkd') {
    range = 'c'; rf = id; rt = id; hb = '';
    go('hist');
    document.querySelector('#session-history').open = true;
    document.querySelector('#session-history summary').focus();
    return;
  } else if (a === 'open') {
    ob = id;
    cur = 'book';
    focus = false;
  } else if (a === 'opena') {
    ob = id;
    cur = 'artd';
    focus = false;
  } else if (a === 'addn') {
    const b = findItem(ob),
      tx = $('#nt').value.trim();
    if (b && tx) {
      (b.notes = b.notes || []).push({
        id: uid(),
        at: Date.now(),
        page: +$('#np').value || 0,
        text: tx,
      });
      save();
    }
  } else if (a === 'deln') {
    const b = findItem(ob);
    if (b) {
      b.notes = (b.notes || []).filter((n) => n.id !== id);
      save();
    }
  } else if (a === 'edg') {
    eg = id;
  } else if (a === 'ceg') {
    eg = '';
  } else if (a === 'cmp') {
    const g = S.goals.find((x) => x.id === id);
    g.manual = true;
    g.doneAt = g.doneAt || dk(Date.now());
    save();
  } else if (a === 'dels') {
    S.sessions = S.sessions.filter((s) => s.id !== id);
    save();
  } else if (a === 'addg') {
    const v = +$('#gn').value,
      ty = $('#gt').value;
    if (v > 0 && eg) {
      const g = EG();
      Object.assign(g, {
        name: $('#gname').value.trim(),
        deadline: $('#gdl').value,
        type: ty,
        target: v,
        period: PER[ty],
      });
      g.manual = false;
      g.doneAt = '';
      eg = '';
      save();
    } else if (v > 0) {
      S.goals.push({
        id: uid(),
        name: $('#gname').value.trim(),
        deadline: $('#gdl').value,
        type: ty,
        target: v,
        period: {
          pagesDay: 'day',
          minDay: 'day',
          hoursWeek: 'week',
          booksMonth: 'month',
          booksYear: 'year',
        }[ty],
      });
      save();
    }
  } else if (a === 'delg') {
    S.goals = S.goals.filter((g) => g.id !== id);
    save();
  } else if (a === 'exp') {
    const snapshot=parent.records.snapshot();
    const strip=({pdfData,cover,...book})=>book;
    snapshot.readtrack_v1=JSON.stringify({...S,books:S.books.map(strip),articles:S.articles.map(strip)});
    for(const key of Object.keys(snapshot))if(key.startsWith('ocr.'))delete snapshot[key];
    download('readtrack-estudos.txt',JSON.stringify({format:'readtrack-text-1',records:snapshot}),'text/plain;charset=utf-8');
    $('#transfer-status').textContent='Download dos estudos iniciado.';
    return;
  } else if (a === 'imp') return impJ($('#js').value);
  render();
});
async function impJ(txt) {
  try {
    const parsed=JSON.parse(txt);
    if(parsed.format==='readtrack-text-1'){
      const data=validateBackup(parsed.records);
      const library=JSON.parse(data.readtrack_v1);
      for(const book of [...library.books,...library.articles]){
        const original=findItem(book.id);
        if(original?.cover)book.cover=original.cover;
        if(original?.pdfData && original.pdfKey===book.pdfKey)book.pdfData=original.pdfData;
      }
      if(!await confirmDialog('Substituir os estudos deste aparelho pelos do TXT? Livros ausentes no arquivo serão removidos.',document))return;
      data.readtrack_v1=JSON.stringify(library);
      await parent.records.restoreAsync(data);
      parent.location.reload();return;
    }
    const d = parent.validateReadTrack(parsed);
    if (!await confirmDialog("Substituir os dados do ReadTrack pelos dados importados?",document)) return;
    const imported = {
      books: d.books,
      articles: Array.isArray(d.articles) ? d.articles.map(article=>({...article,kind:"article"})) : [],
      sessions: d.sessions,
      goals: d.goals || [],
      set: Object.assign(S.set, d.set || {}),
    };
    await parent.records.setItemAsync(KEY,JSON.stringify(imported));
    S=imported;T=null;saveT();render();
    $('#settings-json').open=true;
    $('#transfer-status').textContent='Dados importados.';
  } catch (e) {
    $('#transfer-status').textContent='Não foi possível importar. Confira o arquivo e o espaço disponível.';
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-step]');
  if(!button)return;
  const input=document.getElementById('duration-'+button.dataset.target);
  const next=Math.min(+input.max,Math.max(+input.min,(+input.value||1)+(+button.dataset.step)));
  if(+input.value===next)return;
  input.value=next;
  input.dispatchEvent(new Event('change',{bubbles:true}));
  document.getElementById('duration-'+button.dataset.target)?.focus();
});
document.addEventListener('change', async (e) => {
  const t = e.target;
  if(t.id==='compact-frequency'){await parent.records.setItemAsync('backup.frequency',t.value);return;}
  if(t.id==='compact-file'&&t.files[0]){
    const feedback=$('#compact-feedback');
    try{
      const {records,info}=await parent.compactBackup.inspectCopy(t.files[0]);
      const d=document.createElement('dialog');d.className='app-dialog';
      const description=document.createElement('p');description.textContent=info.livros+' livros · '+info.sessoes+' sessões · '+new Date(info.data).toLocaleDateString('pt-BR')+'. Em caso de empate ou falta de data, mesclar mantém a versão deste aparelho.';
      d.append(description);
      for(const label of ['Cancelar','Mesclar (usar o mais recente)','Substituir']){
        const button=document.createElement('button');button.textContent=label;d.append(button);
        button.onclick=async()=>{
          d.close();
          if(label==='Cancelar')return;
          try{await parent.compactBackup.restoreCopy(records,label.startsWith('Mesclar'));parent.location.reload();}
          catch{feedback.textContent='Não foi possível restaurar os dados.';}
        };
      }
      d.onclose=()=>d.remove();document.body.append(d);d.showModal();
    }catch{feedback.textContent='Não foi possível validar o arquivo.';}
    t.value='';return;
  }
  if(t.name==='cat')t.setCustomValidity('');
  if(t.name==='coverMode'){$('#cover-upload').hidden=t.value!=='custom';$('#cover-feedback').textContent='';return;}
  if(t.name==='pdf'){
    const file=t.files[0];if(!file)return;
    const form=t.form,info=form.querySelector('#pdf-info');
    const initialTitle=form.elements.title.value,initialAuthor=form.elements.author?.value;
    info.textContent='Lendo informações do PDF…';
    const submit=form.querySelector('[type=submit]');submit.disabled=true;
    try{
      const meta=await pdfReader.inspect(file);
      if(t.files[0]===file && form.isConnected){
        form.elements.total.value=meta.totalPages;
        form.elements.cur.max=meta.totalPages;
        const title=form.elements.title,author=form.elements.author;
        if(!initialTitle.trim() && title.value===initialTitle)title.value=meta.suggestedTitle||file.name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' ');
        if(author && !initialAuthor?.trim() && author.value===initialAuthor)author.value=meta.suggestedAuthor||'';
        info.textContent=meta.totalPages+' páginas · '+(meta.suggestedAuthor?'autor encontrado':'confira os dados do livro');
        form.dataset.pdfInspected='true';
        if(!parent.readTrackOnlineCover(form)&&(title.value!==initialTitle||author?.value!==initialAuthor))title.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }
    catch{if(t.files[0]===file){info.textContent='PDF inválido ou protegido. Escolha outro arquivo.'}}
    finally{if(t.files[0]===file && form.isConnected)submit.disabled=false;}
    return;
  }
  if(t.id==="keep-reader"){parent.records.setItem("reader.keepActive",String(t.checked));render();return;}
  if (t.classList.contains('pg')) {
    const b = findItem(t.dataset.id);
    const nextPage=Math.floor(b.totalPages?Math.min(b.totalPages,Math.max(0,+t.value||0)):Math.max(0,+t.value||0));
    if(b.currentPage===nextPage)return;
    b.currentPage=nextPage;
    if(b.pdfKey)b.pdfPage=Math.max(1,b.currentPage);
    if (b.totalPages>0 && b.currentPage >= b.totalPages) {
      b.status = 'done';
      b.finishDate = b.finishDate || dk(Date.now());
    } else if (b.currentPage > 0 && b.status !== 'doing') {
      b.status = 'doing';
      b.finishDate = '';
      b.startDate = b.startDate || dk(Date.now());
    }
    save();
  } else if (t.dataset.set) {
    const nextValue=t.dataset.set === 'theme' ? t.value : Math.min(t.max ? +t.max : Infinity,Math.max(1, Math.round(+t.value || 1)));
    if(S.set[t.dataset.set]===nextValue)return;
    S.set[t.dataset.set]=nextValue;
    save();applyTimerSettings();
  } else if (t.id === 'fs') fs = t.value;
  else if (t.id === 'so') so = t.value;
  else if (t.id === 'ct') return;
  else if (t.id === 'rf') rf = t.value;
  else if (t.id === 'rt') rt = t.value;
  else if (t.id === 'rg') range = t.value;
  else if (t.id === 'gp') grp = t.value;
  else if (t.id === 'hb') hb = t.value;
  else if (t.id === 'jf') {
    const f = t.files[0];
    if (f) {
      const r = new FileReader();
      r.onload = () => impJ(r.result);
      r.readAsText(f);
    }
    return;
  } else return;
  render();
});
function readCover(f) {
  return new Promise((r) => {
    if (!f) return r(null);
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 240 / im.width, 360 / im.height),
          c = document.createElement('canvas');
        c.width = im.width * k;
        c.height = im.height * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        r(c.toDataURL('image/webp', 0.75));
      };
      im.onerror = () => r(null);
      im.src = fr.result;
    };
    fr.onerror = () => r(null);
    fr.readAsDataURL(f);
  });
}
// Esc sai do modo foco
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && focus) {
    focus = false;
    swp = true;
    render();
  }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if(t.name==='title')t.setCustomValidity('');
  if(t.name==='total' && t.form?.elements.cur)t.form.elements.cur.max=t.value||'';
  if (t.id === 'ct') {
    S.set.ct = +t.value;
    save();
    applyTheme();
  } else if (t.id === 'q') {
    q = t.value;
    const put = (id, h) => {
      const e = $(id);
      if (e) e.innerHTML = h;
    };
    put('#library-items', libraryCards());
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id !== 'bf') return;
  if(f.dataset.saving)return;
  if(!f.elements.title.value.trim()){
    f.elements.title.setCustomValidity('Informe um título.');f.elements.title.reportValidity();return;
  }
  if(!parent.readTrackCategories.includes(f.elements.cat.value)){
    f.elements.cat.setCustomValidity('Escolha uma categoria da lista.');f.elements.cat.reportValidity();return;
  }
  let bibliography={};
  try { if(f.elements.publisher)bibliography=parent.readTrackBibliography(Object.fromEntries(['publisher','publicationYear','edition','isbn'].map(k=>[k,f.elements[k].value]))); }
  catch(error){f.querySelector('#registration-status').textContent=error.message;return;}
  const originalState=parent.records.getItem(KEY);
  const attached=f.elements.pdf?.files[0];
  const saveButton=f.querySelector('[type="submit"]');
  let pdfFields={};
  f.dataset.saving='1';saveButton.disabled=true;saveButton.textContent='Salvando…';
  if(attached){
    try{pdfFields=await pdfReader.prepare(attached,editing);f.elements.total.value=pdfFields.totalPages}
    catch(err){$('#pdf-info').textContent=err.message;delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return}
    if(!f.isConnected)return;
  }
  const isA = f.dataset.k === 'art',
    srcIds = [...f.querySelectorAll('input[name=src]:checked')].map((x) => x.value);
  const g = (n) => f.elements[n].value,
    tot = Math.max(0, +g('total') || 0),
    cp = tot>0?Math.min(tot,Math.max(0,+g('cur')||0)):Math.max(0,+g('cur')||0);
  let st = g('st');
  if (tot>0 && cp >= tot) st = 'done';
  else if (cp > 0 && st === 'todo') st = 'doing';
  let cv=null;
  const coverMode=isA?null:g('coverMode');
  if(!isA){
    if(coverMode==='online'){
      cv=parent.readTrackOnlineCover(f)?.image||null;
    }else if(coverMode==='custom'){
      cv=await readCover(f.elements.cover.files[0]);
      if(!cv && (f.elements.cover.files.length || !S.books.find(b=>b.id===editing)?.cover)){$('#cover-feedback').textContent='Escolha uma imagem válida para a capa.';delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;}
    }else if(coverMode==='pdf'){
      const existing=S.books.find(b=>b.id===editing);
      const source=attached||(existing?.pdfData?new File([Uint8Array.from(atob(existing.pdfData),c=>c.charCodeAt(0))],existing.pdfName||'livro.pdf',{type:'application/pdf'}):null);
      if(!source){$('#cover-feedback').textContent='Vincule um PDF para usar sua primeira página.';delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;}
      try{cv=await pdfReader.cover(source);}catch{$('#cover-feedback').textContent='Não foi possível gerar a capa desse PDF.';delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;}
    }
  }
  if(!f.isConnected)return;
  const d = {
    ...bibliography,
    title: g('title').trim(),
    author: isA
      ? [
          ...srcIds.map((i) => (S.books.find((b) => b.id === i) || {}).title),
          g('osrc').trim(),
        ]
          .filter(Boolean)
          .join(' + ')
      : g('author').trim(),
    category: g('cat').trim(),
    totalPages: tot,
    currentPage: cp,
    startDate: g('sd'),
    finishDate: g('fd'),
    status: st,
  };
  if(!isA){
    if(coverMode!=='current')d.coverMode=coverMode;
    if(coverMode==='generated')d.cover='';
    else if(cv)d.cover=cv;
    if(coverMode==='online'&&cv){d.coverSource='Open Library';d.coverWork=parent.readTrackOnlineCover(f)?.work||'';}
    else if(coverMode==='generated'||cv){d.coverSource='';d.coverWork='';}
  }
  if (st === 'done' && !d.finishDate) d.finishDate = dk(Date.now());
  if (st !== 'todo' && !d.startDate) d.startDate = dk(Date.now());
  if (isA)
    Object.assign(d, {
      kind: 'article',
      sources: srcIds,
      otherSources: g('osrc').trim(),
      summary: g('sum').trim(),
    });
  if(!parent.readTrackCategories.includes(d.category))return;
  const list = isA ? S.articles : S.books,
    o = editing ? list.find((b) => b.id === editing) : null;
  if(attached){
    Object.assign(d,pdfFields,{pdfPage:Math.max(1,cp)});
    const record={...(o||{id:uid(),cover:''}),...d};
    if(cv)record.cover=cv;
    try{await pdfReader.persistBook(record)}
    catch(err){$('#pdf-info').textContent=err.message;delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return}
  } else if (o) {
    Object.assign(o, d);
    if(o.pdfKey)o.pdfPage=Math.max(1,o.currentPage);
    if (cv) o.cover = cv;
  } else list.push({ id: uid(), cover: cv, ...d });
  try{await parent.records.setItemAsync(KEY,JSON.stringify(S));}
  catch(error){
    if(originalState)S=parent.validateReadTrack(JSON.parse(originalState),false);
    else S={books:[],articles:[],sessions:[],goals:[],set:S.set};
    const feedback=f.querySelector('#registration-status');
    feedback.textContent='Não foi possível salvar. Verifique o espaço disponível no navegador.';
    delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;
  }
  modal = false;render();
  if(attached&&!window.pdfReader.findPdf(pdfFields.pdfKey)?.pdfData){
    const msg=document.createElement('p');msg.setAttribute('role','status');msg.className='card';
    msg.textContent='Livro salvo. O PDF excede o espaço local disponível. Ao reabrir o aplicativo, selecione novamente o arquivo.';
    $('#pg').prepend(msg);
  }
});
installTracker({
  get S(){return S},set S(value){S=value},get T(){return T},
  get cur(){return cur},get ob(){return ob},set ob(value){ob=value},
  get focus(){return focus},set focus(value){focus=value},set sel(value){sel=value},
  KEY,GT,PER,uid,dk,nonnegative,activityLevel,dailyCalendarGoal,clock,rdMs,
  tNew,tStart,tPause,tSave,render,go,save,findItem,V,bcard
});
render();

document.addEventListener('toggle',async event=>{if(event.target.id!=='compact-backup'||!event.target.open)return;const out=$('#compact-feedback');try{const copy=await parent.compactBackup.get();const space=await parent.navigator.storage.estimate();out.textContent=(copy?'Último backup: '+new Date(copy.resumo.data).toLocaleString('pt-BR')+' · '+Math.ceil(copy.blob.size/1024)+' KB':'Nenhuma cópia local')+' · Usando '+((space.usage||0)/1048576).toFixed(1)+' MB';}catch{out.textContent='Armazenamento indisponível.';}},true);
