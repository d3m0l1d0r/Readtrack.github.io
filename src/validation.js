import {bibliographicFields} from "./academic.mjs";
import {manualDateTimestamp} from "./manual-reading-model.mjs";
// Backups are external input. Validate them before touching persistent records.
const object = value => value && typeof value === 'object' && !Array.isArray(value);
function text(value, fallback = '') {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') throw Error('Campo de texto inválido.');
  return value;
}
function number(value, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback;
  if (!['number','string'].includes(typeof value)) throw Error('Campo numérico inválido.');
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > Number.MAX_SAFE_INTEGER) throw Error('Campo numérico inválido.');
  return n;
}
function identifier(value) {
  const id = text(value);
  if (!/^[a-zA-Z0-9_.:-]+$/.test(id)) throw Error('Identificador inválido.');
  return id;
}
export function safeCover(value) {
  return typeof value === 'string' && /^data:image\/(?:png|jpeg|webp|gif);base64,[a-zA-Z0-9+/]+={0,2}$/.test(value) ? value : '';
}
function date(value) {
  const result=text(value);
  if(result && (!/^\d{4}-\d{2}-\d{2}$/.test(result) || !Number.isFinite(Date.parse(result+'T00:00:00Z')) || new Date(result+'T00:00:00Z').toISOString().slice(0,10)!==result)) throw Error('Data inválida.');
  return result;
}
function base64(value) {
  const data = text(value);
  if (data && !/^[a-zA-Z0-9+/]+={0,2}$/.test(data)) throw Error('Arquivo PDF inválido no backup.');
  return data;
}
export function normalizeLibrary(value, strict = true) {
  if (!object(value) || !Array.isArray(value.books) || !Array.isArray(value.sessions)) throw Error('Biblioteca inválida.');
  const ids = new Set();
  function document(item, kind) {
    if (!object(item)) throw Error('Documento inválido.');
    const id = identifier(item.id);
    if (ids.has(id)) throw Error('Identificadores de documentos duplicados.');
    ids.add(id);
    const cover = safeCover(item.cover);
    if (strict && item.cover && !cover) throw Error('A capa deve ser uma imagem local PNG, JPEG, WebP ou GIF.');
    const result = {...item, ...bibliographicFields(item), id, kind, cover};
    for (const field of ['title','author','category','summary','otherSources','pdfName','startDate','finishDate']) result[field] = text(item[field]);
    result.startDate=date(item.startDate);result.finishDate=date(item.finishDate);
    if (!result.title.trim()) throw Error('Documento sem título.');
    for (const field of ['totalPages','currentPage','pdfPage','lastReadAt','createdAt']) if (item[field] !== undefined) result[field] = Math.floor(number(item[field]));
    result.totalPages = number(item.totalPages);
    if (!Number.isInteger(result.totalPages)) throw Error("O total de páginas deve ser inteiro.");
    result.currentPage = result.totalPages ? Math.min(result.totalPages,number(item.currentPage)) : number(item.currentPage);
    result.status = ['todo','doing','paused','done','dropped'].includes(item.status) ? item.status : 'todo';
    if (item.pdfKey) result.pdfKey = identifier(item.pdfKey);
    if (item.pdfData) result.pdfData = base64(item.pdfData);
    if (item.sources !== undefined && !Array.isArray(item.sources)) throw Error('Fontes do artigo inválidas.');
    result.sources = (item.sources || []).map(identifier);
    return result;
  }
  const books = value.books.map(item=>document(item,'book'));
  if (value.articles !== undefined && !Array.isArray(value.articles)) throw Error('Artigos inválidos.');
  const articles = (value.articles || []).map(item=>document(item,'article'));
  const sessions = value.sessions.map(session=>{
    if (!object(session)) throw Error('Sessão inválida.');
    const result = {...session,id:identifier(session.id),startTime:number(session.startTime),duration:number(session.duration),pagesRead:number(session.pagesRead),startPage:number(session.startPage),endPage:number(session.endPage),pomodoroCycles:number(session.pomodoroCycles)};
    if (session.source === 'manual') {
      result.manualDate = date(session.manualDate);
      result.startTime = manualDateTimestamp(result.manualDate);
      result.pomodoroCycles = 0;
    }
    if (session.bookId) result.bookId = identifier(session.bookId);
    return result;
  });
  if (value.goals !== undefined && !Array.isArray(value.goals)) throw Error('Metas inválidas.');
  const goals = (value.goals || []).map(goal=>{
    if (!object(goal) || !['pagesDay','minDay','hoursWeek','booksMonth','booksYear'].includes(goal.type)) throw Error('Meta inválida.');
    return {...goal,id:identifier(goal.id),name:text(goal.name),deadline:date(goal.deadline),target:Math.max(1,number(goal.target)),manual:!!goal.manual};
  });
  const set = {};
  if (value.set !== undefined && !object(value.set)) throw Error('Configurações inválidas.');
  for (const [key,v] of Object.entries(value.set || {})) {
    if (!['__proto__','constructor','prototype'].includes(key) && ['string','boolean','number'].includes(typeof v)) set[key]=v;
  }
  set.nav = ['lado','mini','topo','topo-mini'].includes(set.nav) ? set.nav : 'lado';
  for (const field of ['work','short','long','cycles']) if (set[field] !== undefined) set[field] = Math.min(field==='cycles'?24:240,Math.max(1,number(set[field],1)));
  return {...value,books,articles,sessions,goals,set};
}
export function validateHighlights(value) {
  if (!Array.isArray(value)) throw Error('Destaques inválidos.');
  return value.map(note=>{
    if (!object(note) || !Array.isArray(note.rects) || number(note.page)<1) throw Error('Destaque inválido.');
    for (const rect of note.rects) if (!Array.isArray(rect) || rect.length!==4 || rect.some(n=>typeof n!=='number'||!Number.isFinite(n))) throw Error('Posição do destaque inválida.');
    return {...note,page:number(note.page),text:text(note.text),comment:text(note.comment),color:text(note.color,'Amarelo')};
  });
}
export function normalizeTimer(value) {
  if(value===null)return null;
  if(!object(value) || !['work','short','long'].includes(value.mode))throw Error('Pomodoro inválido.');
  const timer={mode:value.mode,bookId:value.bookId?identifier(value.bookId):null,running:!!value.running,done:!!value.done};
  for(const field of ['startPage','startedAt','rem','readMs','cycles'])timer[field]=number(value[field]);
  if(value.phaseDuration!==undefined)timer.phaseDuration=number(value.phaseDuration);
  if(value.cycleTarget!==undefined)timer.cycleTarget=Math.min(24,Math.max(1,Math.round(number(value.cycleTarget,4))));
  for(const field of ['wStart','end'])timer[field]=value[field]===null||value[field]===undefined?null:number(value[field]);
  return timer;
}
export function validateBackup(data) {
  if (!object(data) || data.schema !== '1' || Object.values(data).some(value=>typeof value!=='string')) throw Error('Formato de backup inválido.');
  const result = {...data};
  for (const [key,value] of Object.entries(data)) {
    if (key === 'readtrack_v1') result[key] = JSON.stringify(normalizeLibrary(JSON.parse(value)));
    else if (key.startsWith('knowledge-os.highlights.v1.')) result[key] = JSON.stringify(validateHighlights(JSON.parse(value)));
    else if (key.startsWith('page-writing.')) {
      const notes = JSON.parse(value);
      if (!Array.isArray(notes)) throw Error('Textos de página inválidos.');
      for (const note of notes) {
        if (!object(note) || typeof note.text!=='string' || typeof note.key!=='string' || number(note.page)<1 || !['x','y','w'].every(k=>typeof note[k]==='number'&&Number.isFinite(note[k])&&note[k]>=0&&note[k]<=1)) throw Error('Texto de página inválido.');
      }
    } else if (key.startsWith('bookmarks.')) {
      const marks = JSON.parse(value);
      if (!Array.isArray(marks) || marks.some(n=>!Number.isInteger(n)||n<1)) throw Error('Marcadores inválidos.');
    } else if (key === 'readtrack_timer') {
      result[key]=JSON.stringify(normalizeTimer(JSON.parse(value)));
    } else if (key==='reader.hoverComments') {
      if(!['off','full','short'].includes(JSON.parse(value)))throw Error('Preferência de comentário inválida.');
    } else if (key.startsWith('offset.')) {
      const offset = JSON.parse(value);
      if (!object(offset) || !['x','y','page','zoom'].every(k=>offset[k]===undefined || (typeof offset[k]==='number'&&Number.isFinite(offset[k])&&offset[k]>=0))) throw Error('Posição de leitura inválida.');
    }
  }
  return result;
}
