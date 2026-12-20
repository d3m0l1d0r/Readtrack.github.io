import{a as He,b as Ke}from"./chunk-D5GAVZ7D.js";import{a as je,c as oe,d as he,e as Re,f as Ne,g as Fe,h as Be,i as Oe,j as ie}from"./chunk-LKWTA3ZW.js";import{a as Q,d as ne,e as se,f as Ve,g as be,h as Ye}from"./chunk-SSESBEUD.js";import{b as Ge}from"./chunk-4CW42MDY.js";import{b as Ie,c as Le,d as $,e as z}from"./chunk-JYQACCZH.js";var Pt=Ie((Dr,_t)=>{_t.exports=`// All three documents share the same origin. A custom event covers srcdoc
// updates in this tab; storage events keep other tabs in sync.
(() => {
  const themes = new Map(Object.entries({
    'all-black':'Preto OLED','midnight-slate':'Ard\xF3sia','deep-forest':'Floresta',
    'warm-sepia':'S\xE9pia','soft-mist':'N\xE9voa','all-white':'Branco', 'paper-light':'Papel claro','editorial-sepia':'S\xE9pia editorial','soft-night':'Noturno suave'
  }));
  const demo=document.documentElement.dataset.demo||window.parent.document.documentElement.dataset.demo;
  const legacy=demo?{getItem:k=>localStorage.getItem('demo.'+k),setItem:(k,v)=>localStorage.setItem('demo.'+k,v),removeItem:k=>localStorage.removeItem('demo.'+k)}:localStorage;
  const storage={getItem:k=>(window.records||window.parent.records)?.getItem(k)??legacy.getItem(k),setItem:(k,v)=>{const records=window.records||window.parent.records;if(records)records.setItem(k,v);else legacy.setItem(k,v);}};
  const key = 'readtrack.theme';
  const accents = {blue:['#60A5FA','#2563EB'],green:['#4ADE80','#15803D'],violet:['#C4B5FD','#6D28D9'],amber:['#FBBF24','#92400E'],rose:['#FDA4AF','#BE123C']};
  function accent(theme) {
    let choice;
    try {choice=storage.getItem('readtrack.accent.'+theme);}catch{}
    const root=document.documentElement;
    if (accents[choice]) {
      const dark=getComputedStyle(root).colorScheme==='dark';
      root.style.setProperty('--highlight',accents[choice][dark?0:1]);
      root.style.setProperty('--on-action',dark?'#101114':'#ffffff');
    } else {root.style.removeProperty('--highlight');root.style.removeProperty('--on-action');}
    document.querySelectorAll('[data-accent]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.accent===(choice||'default'))));
  }
  // Keep perceived brightness steps consistent across hues and both color schemes.
  const calendarCache = new Map();
  const luminance = rgb => rgb.reduce((sum, channel, index) => {
    const value = channel / 255;
    return sum + (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4) * [.2126,.7152,.0722][index];
  }, 0);
  function calendarColors() {
    const root = document.documentElement;
    const tokens = getComputedStyle(root);
    const color = root.dataset.activityPalette === 'mono' ? '#888888' : tokens.getPropertyValue('--highlight').trim();
    const dark = tokens.colorScheme === 'dark';
    const cacheKey = color + ':' + dark;
    if (!calendarCache.has(cacheKey)) {
      let hex = color.slice(1);
      if (hex.length === 3) hex = [...hex].map(char => char + char).join('');
      if (!/^#[a-f\\d]{3}(?:[a-f\\d]{3})?$/i.test(color)) return;
      const base = hex.match(/../g).map(channel => parseInt(channel, 16));
      // Less activity is lighter; more activity is darker in every theme.
      // Blend the selected accent toward black/white, then choose readable text.
      const palette = [.73,.52,.32,.16,.065].map(target => {
        const endpoint = luminance(base) < target ? 255 : 0;
        let low = 0, high = 1;
        for (let i = 0; i < 20; i++) {
          const amount = (low + high) / 2;
          const sample = base.map(channel => channel + (endpoint - channel) * amount);
          if ((luminance(sample) < target) === (endpoint === 255)) low = amount;
          else high = amount;
        }
        const rgb = base.map(channel => Math.round(channel + (endpoint - channel) * (low + high) / 2));
        const background = '#' + rgb.map(channel => channel.toString(16).padStart(2,'0')).join('');
        const light = luminance(rgb);
        return [background, (light + .05) / .05 >= 1.05 / (light + .05) ? '#000000' : '#ffffff'];
      });
      calendarCache.set(cacheKey, palette);
    }
    root.style.setProperty('--calendar-ink-0',dark ? '#ffffff' : '#000000');
    calendarCache.get(cacheKey).forEach(([background, ink], index) => {
      root.style.setProperty('--calendar-' + (index + 1), background);
      root.style.setProperty('--calendar-ink-' + (index + 1), ink);
    });
  }
  function apply(value) {
    const theme = themes.has(value) ? value : 'midnight-slate';
    document.documentElement.dataset.theme = theme;
    accent(theme);
    calendarColors();
    const filter = document.getElementById('page-tones');
    if (filter) {
      const tokens = getComputedStyle(document.documentElement);
      const channels = token => tokens.getPropertyValue(token).trim().slice(1).match(/../g).map(pair=>parseInt(pair,16)/255);
      const ink = channels('--ink'), paper = channels('--ground');
      [...filter.querySelector('feComponentTransfer').children].forEach((channel,i)=>{
        channel.setAttribute('tableValues',ink[i]+' '+paper[i]);
      });
    }
    document.querySelectorAll('.theme-select').forEach(select => {
      if (!select.options.length) for (const [k,label] of themes) select.add(new Option(label,k));
      select.value = theme;
    });
  }
  function refresh() {
    let value;
    try { value = storage.getItem(key); } catch {}
    apply(value);
  }
  window.refreshReadTrackTheme = refresh;
  refresh();
  document.addEventListener('DOMContentLoaded',refresh);
  document.addEventListener('click',event=>{
    const b=event.target.closest('[data-accent]');if(!b)return;
    const theme=document.documentElement.dataset.theme;
    try{storage.setItem('readtrack.accent.'+theme,b.dataset.accent);}catch{}
    refresh();
    const peer=window.parent!==window?window.parent:document.querySelector('#rt-frame')?.contentWindow;
    peer?.dispatchEvent(new CustomEvent('readtrack-theme',{detail:theme}));
  });
  document.addEventListener('change',event => {
    if (!event.target.matches('.theme-select')) return;
    const value = event.target.value;
    try { storage.setItem(key,value); } catch {}
    apply(value);
    const peer = window.parent !== window ? window.parent : document.querySelector('#rt-frame')?.contentWindow;
    peer?.dispatchEvent(new CustomEvent('readtrack-theme',{detail:value}));
  });
  addEventListener('readtrack-theme',event => apply(event.detail));
  addEventListener('storage',event => { if (event.key === key || event.key?.startsWith('readtrack.accent.') || !event.key) refresh(); });
})();
`});var jt=Ie((Mr,ta)=>{ta.exports=`// This adapter runs in the attached ReadTrack document and uses its native state and timer.
const findPdf = (key) =>
  [...S.books, ...S.articles].find((book) => book.pdfKey === key);
let manualWriting = false;
async function commitManual(command) {
  if(manualWriting)throw Error('Aguarde a grava\xE7\xE3o do registro.');
  manualWriting=true;
  try {
    const next=parent.readTrackManualTransition(S,command,new Date(),T?.bookId);
    try {await parent.records.setItemAsync(KEY,JSON.stringify(next));}
    catch {throw Error("N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente.");}
    S=next;render();
  } finally {manualWriting=false;}
}
window.pdfReader = {
  manualReadingSnapshot(bookId,id) {
    const session=id?S.sessions.find(s=>s.id===id&&s.source==='manual'):null;
    if(id&&!session)throw Error('Registro manual n\xE3o encontrado.');
    const book=findItem(session?.bookId||bookId);
    if(!book&&!session)throw Error('Livro n\xE3o encontrado.');
    return {book:{id:book?.id||session.bookId,title:book?.title||'Livro removido',totalPages:book?.totalPages||0,currentPage:book?.currentPage||0,exists:!!book},session:session?{id:session.id,manualDate:session.manualDate,startTime:session.startTime,pagesRead:session.pagesRead,duration:session.duration}:null};
  },
  saveManualReading(bookId,input,id) {return commitManual({type:id?'edit':'create',id:id||uid(),bookId,input});},
  removeManualReading(id) {return commitManual({type:'remove',id});},
  monthlyShareSnapshot(){
    const book=b=>({id:b.id,title:b.title,author:b.author,category:b.category,status:b.status,finishDate:b.finishDate,cover:b.cover});
    const session=s=>({id:s.id,bookId:s.bookId,startTime:s.startTime,pagesRead:s.pagesRead,duration:s.duration,source:s.source,pomodoroCycles:s.pomodoroCycles});
    return {books:S.books.map(book),articles:S.articles.map(book),sessions:S.sessions.map(session)};
  },
  goalCalendarSnapshot() {
    const days={};
    for(const session of S.sessions){const key=dk(session.startTime),day=days[key]||(days[key]={p:0,ms:0,n:0,pomodoroSessions:0});day.p+=nonnegative(session.pagesRead);day.ms+=nonnegative(session.duration);day.n++;if(session.source!=="manual")day.pomodoroSessions++;}
    for(const day of Object.values(days))day.level=activityLevel(day.ms,day.p);
    const goal=dailyCalendarGoal();
    return {today:dk(Date.now()),days,goal:goal?{type:goal.type,target:goal.target}:null};
  },
  goalTypes:()=>Object.entries(GT),
  async createQuickGoal(type,target) {
    if (!Object.hasOwn(GT,type) || !Number.isFinite(target) || target <= 0 || target > 1000000 || (type==='hoursWeek' ? target % .5 !== 0 : !Number.isInteger(target))) throw Error('Meta inv\xE1lida.');
    const goal={id:uid(),type,target,name:'',deadline:'',manual:false,period:PER[type]};
    const next={...S,goals:[goal,...S.goals],set:{...S.set,...(['pagesDay','minDay'].includes(type)?{calendarGoal:goal.id}:{})}};
    await parent.records.setItemAsync(KEY,JSON.stringify(next));
    S=next;render();
  },
  refreshLibrary(){if(cur==='lib')render();},
  currentView:()=>cur,
  navigate(view){if(["dash","lib","read","stats","hist","set"].includes(view))go(view)},
  focusActive:()=>focus,
  startDate(key){return findPdf(key)?.startDate||""},
  position(key) {
    return findPdf(key)?.pdfPage || 1;
  },
  visit(key, name, total, page) {
    let book = findPdf(key);
    if (!book) {
      book = {
        id: uid(),
        pdfKey: key,
        title: name.replace(/\\.pdf$/i, ""),
        author: "",
        category: "",
        totalPages: total,
        currentPage: 0,
        status: "doing",
        startDate: dk(Date.now()),
        finishDate: "",
        createdAt: Date.now(),
        cover: "",
        notes: "",
      };
      S.books.push(book);
    }
    if (
      !book.startDate || S.lastPdf !== book.id ||
      !book.lastReadAt ||
      book.pdfPage !== page ||
      book.currentPage !== page ||
      book.totalPages !== total
    ) {
      book.startDate ||= dk(Date.now());
      S.lastPdf = book.id;
      book.lastReadAt = Date.now();
      book.pdfPage = page;
      book.totalPages = total;
      book.currentPage = page;
      save();
    }
  },
  status(key) {
    const same = !!T && !!findPdf(key) && T.bookId === findPdf(key).id;
    return {
      same,
      busy: !!T,
      running: same && T.running,
      done: same && T.done,
      elapsed: same ? clock(rdMs()) : "",
      remaining: same ? clock(T.running ? T.end - Date.now() : T.rem,true) : "",
      phase: same
        ? T.done
          ? "Conclu\xEDdo"
          : T.mode === "work"
            ? "Leitura"
            : "Descanso"
        : "",
    };
  },
  start(key) {
    const book = findPdf(key);
    if (!book || (T && T.bookId !== book.id)) return;
    if (!T) tNew(book.id);
    tStart();
    render();
  },
  pause() {
    tPause();
    render();
  },
  finish(page) {
    tSave(page);
    render();
  },
  dashboard() {
    render();
  },
};

const api = window.pdfReader;
const heldFiles = new Map();
api.persistBook = async (record) => {
  const books = S.books.slice(),
    index = books.findIndex((b) => b.id === record.id);
  if (index < 0) books.push(record);
  else books[index] = record;
  const state = { ...S, books };
  try {
    await parent.records.setItemAsync(KEY, JSON.stringify(state));
  } catch {
    delete record.pdfData;
    try {
      await parent.records.setItemAsync(KEY, JSON.stringify(state));
    } catch {
      throw Error(
        "Armazenamento local cheio. N\xE3o foi poss\xEDvel salvar o cadastro.",
      );
    }
  }
  S = state;
  if (record.pdfData) heldFiles.delete(record.pdfKey);
};
api.cacheOpenFile = async (key, file, cover) => {
  const book = findPdf(key);
  if (!book)return false;
  if(book.pdfData){if(!book.cover && book.coverMode!=="generated"){book.cover=cover;save()}return true}
  heldFiles.set(key, file);
  const data = await api.encode(file);
  const current = findPdf(key);
  if (!current) return false;
  const record = { ...current, cover:current.coverMode==="generated"?"":current.cover||cover, pdfName: file.name, pdfData: data };
  await api.persistBook(record);
  return !!record.pdfData;
};
api.prepare = async (file, bookId) => {
  let meta;
  try {
    meta = await api.inspect(file);
  } catch {
    throw Error("PDF inv\xE1lido ou protegido. Escolha outro arquivo.");
  }
  const existing = findPdf(meta.pdfKey);
  if (existing && existing.id !== bookId)
    throw Error(
      "Este PDF j\xE1 est\xE1 vinculado a " +
        existing.title +
        ". Edite a ficha desse livro.",
    );
  const pdfData = await api.encode(file);
  heldFiles.set(meta.pdfKey, file);
  return { ...meta, pdfData };
};
function readingActions(book,pomodoro=false) {
  if(pomodoro)return book?.pdfKey?'<div class="row" style="justify-content:center"><button id="resume-pdf">Abrir leitor de PDF</button></div>':"";
  if (!book?.pdfKey) return "";
  const message = !book.pdfData
      ? "PDF vinculado por refer\xEAncia. Pode ser necess\xE1rio localiz\xE1-lo novamente."
      : "";
  return (
    '<section class="card"><div class="row"><button class="pri" id="resume-pdf">Abrir leitor de PDF</button></div><p class="mu" role="status" id="pdf-status">' +
    message +
    '</p><label id="locate-pdf" hidden>Vincular ou localizar PDF<input id="locate-file" type="file" accept=".pdf,application/pdf"></label></section>'
  );
}
const bookView = V.book,
  dashView = V.dash;
V.book = () => readingActions(findItem(ob)) + bookView();

V.dash = () => {
  const last = [...S.books,...S.articles]
    .filter((b) => b.lastReadAt)
    .sort((a, b) => b.lastReadAt - a.lastReadAt)[0];
  return dashView(last?'<section class="last"><h3>\xDAltima leitura</h3>'+bcard(last,false)+'</section>':'');
};
let outside = false;
function contextBook() {
  return findItem(!focus && cur === "book" ? ob : T?.bookId);
}
function readBook(book) {
  const file = heldFiles.get(book.pdfKey);
  if (api.onRead?.(book, file, outside)) return;
  if(!document.querySelector("#pdf-status")){ob=book.id;focus=false;go("book")}
  document.querySelector("#pdf-status").textContent =
    "PDF n\xE3o encontrado. Selecione o arquivo para continuar.";
  document.querySelector("#locate-pdf").hidden = false;
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("#resume-pdf,#outside-pdf");
  if (!button) return;
  outside = button.id === "outside-pdf";
  const book = contextBook();
  if (!book) return;
  if (outside && !book.pdfKey) {
    sel = book.id;
    go("read");
    return;
  }
  readBook(book);
});
document.addEventListener("change", async (e) => {
  if (e.target.id !== "locate-file") return;
  const file = e.target.files[0],
    book = contextBook(),
    status = document.querySelector("#pdf-status");
  if (!file || !book) return;
  try {
    const data = await api.prepare(file, book.id);
    if (book.pdfKey && book.pdfKey !== data.pdfKey)
      throw Error(
        "Este PDF n\xE3o corresponde ao livro. Use Editar para trocar o v\xEDnculo.",
      );
    const updated = { ...book, ...data, pdfPage: book.currentPage || 1 };
    await api.persistBook(updated);
    if (outside) {
      render();
      if(!document.querySelector("#pdf-status")){ob=book.id;focus=false;go("book")}
  document.querySelector("#pdf-status").textContent =
        "Arquivo localizado. Clique em Ler fora.";
      return;
    }
    readBook(updated);
  } catch (err) {
    status.textContent = err.message;
    e.target.value = "";
  }
});

api.resumeReader = () => {
  const book = [...S.books,...S.articles].filter(b=>b.pdfKey).sort((a,b)=>(b.lastReadAt||0)-(a.lastReadAt||0))[0];
  if(book)readBook(book);
};
api.readerOpened = () => {parent.records.setItem("reader.seen","true");};

api.readingPace = key => {
  const book=findPdf(key);
  const sessions=book?S.sessions.filter(s=>s.bookId===book.id):[];
  const minutes=sessions.reduce((sum,s)=>sum+nonnegative(s.duration),0)/60000;
  const pages=sessions.reduce((sum,s)=>sum+nonnegative(s.pagesRead),0);
  return {rate:minutes>0?pages/minutes:0};
};
`});$();function X(e){return z[e]||""}document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=X(e.dataset.icon));$();function W(e,d,a){let i=URL.createObjectURL(new Blob([d],{type:a})),t=document.createElement("a");t.href=i,t.download=e,t.click(),setTimeout(()=>URL.revokeObjectURL(i),3e4)}var O,de,ve=!1,U=!1,We=!1,xe="";function sa(e){if(We)return;We=!0;let d=studyDB.transaction("settings").objectStore("settings").get("backup");d.onsuccess=()=>O=d.result,Date.now()-Number(records.getItem("readtrack.lastBackup")||0)>7*864e5&&setTimeout(()=>e("Guarde uma c\xF3pia dos seus estudos: exporte um backup nas Configura\xE7\xF5es."),8e3),addEventListener("readtrack-workspacechange",()=>{xe="",U=!0,clearTimeout(de),de=setTimeout(()=>le(e),1500)}),addEventListener("studychange",()=>{let a={...records.snapshot()};delete a["readtrack.lastBackup"],JSON.stringify(a)!==xe&&(U=!0,clearTimeout(de),de=setTimeout(()=>le(e),1500))})}async function Ue(){let e=ie(records.snapshot()),d=await new Promise((a,i)=>{let t=studyDB.transaction("settings").objectStore("settings").get("readtrack.workspace.v1");t.onsuccess=()=>a(t.result),t.onerror=()=>i(t.error)});return d&&(e["readtrack.workspace.v1"]=JSON.stringify(d)),e["readtrack.backupVersion"]="2",ie(e)}async function le(e){if(!(!O||ve||!U)){ve=!0,U=!1;try{if(await O.queryPermission({mode:"readwrite"})!=="granted")throw Error();let d=await Ue(),a=JSON.stringify(d);if(O.kind==="directory"){let t="readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json",n=await O.getFileHandle(t,{create:!0}),o=await n.createWritable();await o.write(a),await o.close(),ie(JSON.parse(await(await n.getFile()).text()));let u=[];for await(let[p,c]of O.entries())c.kind==="file"&&/^readtrack-backup-.*\.json$/.test(p)&&u.push(p);let s=Math.min(30,Math.max(1,Number(JSON.parse(records.getItem("readtrack.backupRetention")||"5"))||5));for(let p of u.sort().reverse().slice(s))await O.removeEntry(p)}else{O=null,e("Escolha uma pasta de backup nas Configura\xE7\xF5es para manter c\xF3pias datadas. Seu backup anterior foi preservado.");return}let i={...records.snapshot()};delete i["readtrack.lastBackup"],xe=JSON.stringify(i),await records.setItemAsync("readtrack.lastBackup",String(Date.now()))}catch{O=null,e("Reconecte o arquivo de backup ou exporte uma c\xF3pia.")}finally{ve=!1,U&&le(e)}}}async function da(e){if(!window.showDirectoryPicker){await Je(),e("Backup baixado. Este navegador n\xE3o permite backup autom\xE1tico em uma pasta.");return}try{O=await window.showDirectoryPicker({mode:"readwrite"})}catch(d){return d.name==="AbortError"?void 0:Je()}studyDB.transaction("settings","readwrite").objectStore("settings").put(O,"backup"),U=!0,await le(e),O&&e("Arquivo de backup conectado.")}async function Je(){let e=await Ue();W("readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json",JSON.stringify(e),"application/json"),records.setItem("readtrack.lastBackup",String(Date.now()))}$();var ce="knowledge-os.highlights.v1.";function ye(e,d){return window.records.setItem(ce+e,JSON.stringify(d)),d}function _e(){return Array.from(crypto.getRandomValues(new Uint32Array(4)),e=>e.toString(16).padStart(8,"0")).join("")}function Z(e){let d=Be(JSON.parse(window.records.getItem(ce+e)||"[]"));if(!Array.isArray(d))throw Error("Dados locais inv\xE1lidos");if(d.some(a=>!a.id)){for(let a of d)a.id||=_e();ye(e,d)}return d}function ma(e,d){return ye(e,[...Z(e),{...d,id:_e()}])}function ga(e,d,a,i){let t=Z(e),n=t.findIndex(o=>o.id===d);if(n<0)throw Error("Destaque indispon\xEDvel");return a===null?t.splice(n,1):(a!==void 0&&(t[n].comment=a),i!==void 0&&(t[n].color=i)),ye(e,t)}function fa(e,d){window.records.setItem("knowledge-os.filename."+e,d)}function Qe(){return window.records.keys().filter(e=>e.startsWith(ce)).map(e=>{let d=e.slice(ce.length);return{name:window.records.getItem("knowledge-os.filename."+d)||"PDF "+d,metadata:oe(d,window.records.getItem("knowledge-os.filename."+d)||"documento.pdf",window.records),items:Z(d)}}).filter(e=>e.items.length)}$();$();var Y=e=>Number.isFinite(Number(e))?Math.max(0,Number(e)):0;function Xe(e,d=!1){let a=(d?Math.ceil:Math.floor)(Y(e)/1e3);return String(Math.floor(a/60)).padStart(2,"0")+":"+String(a%60).padStart(2,"0")}function Ze(e,d,a=!1){return 565.5*(1-(a?0:Math.min(1,Y(e)/Math.max(1,Y(d)))))}function et(e,d){let a=Y(d);return a?Math.max(0,Math.min(100,Math.round(Y(e)/a*100))):0}var tt=e=>Math.floor(Y(e)/6e4);function at(e,d){let a=Y(d),i=Math.max(1e-9,Y(e.target)),t=e.type==="minDay"?Math.floor(a):e.type==="hoursWeek"?Math.floor(a*10+1e-9)/10:a,n=e.manual||a>=i?100:Math.min(99,Math.max(0,Math.round(a/i*100)));return{value:t,percent:n}}$();$();var H=e=>String(e||"").trim().replace(/\s+/g," ").slice(0,160);function rt(e,d=""){let a=H(e);if(!a)throw Error("Digite o t\xEDtulo do livro.");let i=new URL("https://openlibrary.org/search.json");return i.search=new URLSearchParams({title:a,...H(d)?{author:H(d)}:{},fields:"key,title,author_name,cover_i",limit:"12"}).toString(),i.href}function we(e){if(!Number.isSafeInteger(e)||e<1||e>1e9)throw Error("Identificador de capa inv\xE1lido.");return`https://covers.openlibrary.org/b/id/${e}-M.jpg?default=false`}function ot(e){let d=new Set;return(Array.isArray(e?.docs)?e.docs:[]).flatMap(a=>!a||!Number.isSafeInteger(a.cover_i)||a.cover_i<1||a.cover_i>1e9||d.has(a.cover_i)||typeof a.title!="string"||!a.title.trim()?[]:(d.add(a.cover_i),[{id:a.cover_i,title:H(a.title),author:(Array.isArray(a.author_name)?a.author_name:[]).filter(i=>typeof i=="string").slice(0,3).map(H).join(", "),work:typeof a.key=="string"&&/^\/works\/OL\d+W$/.test(a.key)?a.key:""}])).slice(0,6)}var te=new WeakMap,ee=new Map,it=0,nt=0,st=e=>te.get(e)||null;async function Gt(e,d,a){let i=rt(e,d),t=ee.get(i);if(t&&Date.now()-t.time<6e5)return t.results;if(Date.now()<nt)throw Error("A busca est\xE1 ocupada. Aguarde um minuto e tente novamente.");let n=Math.max(0,it-Date.now());n&&await new Promise((s,p)=>{let c=setTimeout(l,n);function l(){a.removeEventListener("abort",r),s()}function r(){clearTimeout(c),p(new DOMException("Cancelado","AbortError"))}a.addEventListener("abort",r,{once:!0})}),a.throwIfAborted(),it=Date.now()+1100;let o=await fetch(i,{signal:a,credentials:"omit",referrerPolicy:"no-referrer"});if(o.status===429)throw nt=Date.now()+6e4,Error("A busca est\xE1 ocupada. Aguarde um minuto e tente novamente.");if(!o.ok)throw Error("N\xE3o foi poss\xEDvel consultar as capas agora. Tente novamente.");let u=ot(await o.json());return ee.set(i,{time:Date.now(),results:u}),ee.size>30&&ee.delete(ee.keys().next().value),u}async function Wt(e,d,a){let i=await fetch(we(e),{signal:d,credentials:"omit",referrerPolicy:"no-referrer"});if(!i.ok)throw Error("Essa capa n\xE3o est\xE1 dispon\xEDvel. Escolha outra.");let t=await i.blob();if(!/^image\/(jpeg|png|webp)$/i.test(t.type)||!t.size||t.size>5*1024*1024)throw Error("A imagem da capa n\xE3o \xE9 v\xE1lida. Escolha outra.");let n=URL.createObjectURL(t),o=new Image;try{if(o.src=n,await o.decode(),d.throwIfAborted(),!o.naturalWidth||!o.naturalHeight||o.naturalWidth*o.naturalHeight>16e6)throw Error("Imagem muito grande. Escolha outra capa.");let u=Math.min(1,360/o.naturalWidth,540/o.naturalHeight),s=a.createElement("canvas");return s.width=Math.max(1,Math.round(o.naturalWidth*u)),s.height=Math.max(1,Math.round(o.naturalHeight*u)),s.getContext("2d").drawImage(o,0,0,s.width,s.height),s.toDataURL("image/jpeg",.85)}finally{URL.revokeObjectURL(n)}}function dt(e,d){let a=()=>{};function i(){a();let t=e.querySelector('#bf:not([data-k="art"])'),n=t?.querySelector("[data-online-covers]");if(!n)return;let o=t.elements.title,u=t.elements.author,s=t.elements.coverMode,p=n.querySelector("[data-cover-auto]"),c=n.querySelector("[data-cover-search]"),l=n.querySelector("[data-cover-status]"),r=n.querySelector("[data-cover-results]");p.checked=d.getItem("readtrack.covers.auto")!=="false";let m,g,x,A=0,T=!1,b=y=>!T&&t.isConnected&&A===y;function f(){delete t.dataset.onlineCoverPending,clearTimeout(m),clearTimeout(x),g?.abort(),A++,c.disabled=!1,n.removeAttribute("aria-busy")}a=()=>{T=!0,f()};function q(){l.textContent="Sem conex\xE3o. Voc\xEA pode cadastrar o livro sem capa ou escolher uma imagem do dispositivo."}async function w(y,h){f();let k=A;g=new AbortController;let S=g.signal;x=setTimeout(()=>g.abort(),15e3),t.dataset.onlineCoverPending="true",n.setAttribute("aria-busy","true"),l.textContent="Salvando a imagem no dispositivo\u2026";try{let P=await Wt(y.id,S,e);if(!b(k))return;te.set(t,{image:P,source:"Open Library",work:y.work}),s.value="online",t.querySelector("#cover-upload").hidden=!0;for(let v of r.querySelectorAll("button"))v.setAttribute("aria-pressed",String(v===h));l.textContent="Capa selecionada. Salve o livro para aplicar."}catch(P){b(k)&&(l.textContent=P.name==="AbortError"?"A imagem demorou a responder. Tente novamente.":P.message)}finally{b(k)&&(delete t.dataset.onlineCoverPending,clearTimeout(x),n.removeAttribute("aria-busy"))}}function C(y){r.replaceChildren();let h=y.length;for(let k of y){let S=e.createElement("button");S.type="button",S.className="online-cover-card",S.setAttribute("aria-label","Usar capa de "+k.title+(k.author?" \u2014 "+k.author:"")),S.setAttribute("aria-pressed","false");let P=e.createElement("img");P.alt="Capa de "+k.title,P.loading="lazy",P.crossOrigin="anonymous",P.referrerPolicy="no-referrer",P.src=we(k.id),P.onerror=()=>{!S.isConnected||!t.isConnected||(S.hidden=!0,--h||(l.textContent="As capas encontradas n\xE3o est\xE3o dispon\xEDveis. Tente outro t\xEDtulo ou escolha uma imagem."))};let v=e.createElement("strong");v.textContent=k.title;let E=e.createElement("small");E.textContent=k.author||"Autor n\xE3o informado",S.append(P,v,E),S.onclick=()=>w(k,S),r.append(S)}l.textContent=y.length?"Escolha a capa da sua edi\xE7\xE3o.":"Nenhuma capa encontrada. Confira o t\xEDtulo e o autor ou escolha uma imagem do dispositivo."}async function D(y=!1){if(f(),!t.isConnected||!y&&(!p.checked||s.value!=="online"))return;if(H(o.value).length<(y?1:3)){l.textContent="Digite o t\xEDtulo para buscar uma capa.";return}if(!navigator.onLine)return q();let h=A;g=new AbortController,x=setTimeout(()=>g.abort(),15e3);let k=g.signal;c.disabled=!0,n.setAttribute("aria-busy","true"),l.textContent="Buscando capas na Open Library\u2026";try{let S=await Gt(o.value,u.value,k);b(h)&&C(S)}catch(S){b(h)&&(l.textContent=S.name==="AbortError"?"A busca demorou a responder. Tente novamente.":S instanceof TypeError?"N\xE3o foi poss\xEDvel consultar as capas. Confira a conex\xE3o e tente novamente.":S.message)}finally{b(h)&&(clearTimeout(x),c.disabled=!1,n.removeAttribute("aria-busy"))}}function I(){f(),te.delete(t),r.replaceChildren(),l.textContent="",p.checked&&s.value==="online"&&H(o.value).length>=3&&(m=setTimeout(()=>D(),1100))}t.addEventListener("input",y=>{(y.target===o||y.target===u)&&I()}),s.addEventListener("change",()=>{f(),s.value==="online"?I():(r.replaceChildren(),l.textContent="",te.delete(t))}),p.onchange=()=>{d.setItem("readtrack.covers.auto",String(p.checked)),p.checked?te.has(t)||I():(f(),l.textContent="Busca autom\xE1tica desativada. Use Buscar quando quiser.")},c.onclick=()=>D(!0),t.addEventListener("submit",y=>{t.dataset.onlineCoverPending&&(y.preventDefault(),y.stopImmediatePropagation(),l.textContent="Aguarde a imagem terminar de carregar antes de salvar.")},!0),s.value==="online"&&I()}e.addEventListener("readtrack:render",i),i()}var lt=`/* Reading settings, focus tools and the physical shelf share one quiet visual language. */
:root[data-surface-style=glass]{--glass-panel:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);--glass-edge:color-mix(in srgb,var(--ink) 12%,transparent)}
html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv){background:var(--glass-panel);border-color:var(--glass-edge);backdrop-filter:blur(22px) saturate(1.05);-webkit-backdrop-filter:blur(22px) saturate(1.05);box-shadow:0 12px 40px #0000000e}
.library-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}.library-view-switch{display:flex;gap:4px;padding:4px;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:12px}.library-view-switch button{border:0;box-shadow:none;background:transparent;padding:8px 12px;font-size:12px;white-space:nowrap}.library-view-switch [aria-pressed=true]{background:var(--surface);box-shadow:0 1px 6px #0001;color:var(--ink)}.library-search{display:flex;align-items:center;flex:1;min-width:200px;gap:8px;padding:8px 12px;background:color-mix(in srgb,var(--surface) 75%,transparent);border:1px solid var(--rule);border-radius:12px}.library-search svg{width:16px;height:16px;flex:none;color:var(--secondary)}.library-search #q{width:100%;min-width:0;border:0;padding:0;background:transparent;box-shadow:none;font-size:12px}.library-search:focus-within{outline:2px solid var(--brand);outline-offset:2px}.library-search #q:focus{outline:none}.library-add{font-size:12px}.library-filters{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:24px}.library-filters .tabs{margin:0;flex:1}.library-filters select{font-size:12px;max-width:180px;min-height:36px}.shelf-room{--shelf-wall:light-dark(#faf6ef,#181c22);--shelf-wood:light-dark(#e8dfcd,#37382f);border-radius:24px;padding:24px 24px 32px;background:var(--shelf-wall);border:1px solid var(--rule);box-shadow:inset 0 2px 12px #00000008;min-width:0}html[data-surface-style=glass] .shelf-room{background:color-mix(in srgb,var(--shelf-wall) var(--workspace-alpha),transparent);border-color:var(--glass-edge);backdrop-filter:blur(22px)}.book-shelf{min-width:0;margin:0 0 32px}.book-shelf:last-child{margin-bottom:0}.shelf-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px}.shelf-heading h3{font-size:12px;font-weight:500;color:var(--secondary);margin:0}.shelf-heading>span{font-size:11px;color:var(--secondary)}#pg .shelf-more{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;box-shadow:none;font-size:10px;min-height:28px;padding:4px 0}.shelf-more svg{width:12px;height:12px}.shelf-track{display:flex;align-items:flex-end;gap:clamp(16px,3vw,40px);padding:8px 16px 16px;overflow-x:auto;scrollbar-width:thin;scroll-snap-type:x proximity;background:linear-gradient(180deg,transparent calc(100% - 13px),color-mix(in srgb,var(--shelf-wood) 80%,white) calc(100% - 13px),var(--shelf-wood) calc(100% - 5px),color-mix(in srgb,var(--shelf-wood) 80%,black) 100%);box-shadow:0 12px 12px -9px #0003;border-radius:0 0 3px 3px;min-height:158px}#pg .shelf-track .shelf-book{position:relative;display:block;flex:0 0 clamp(72px,8vw,96px);width:clamp(72px,8vw,96px);padding:0;margin:0;border:0;border-radius:3px;background:transparent;box-shadow:none;scroll-snap-align:start;transition:transform 180ms ease}.shelf-book .cov{display:block;width:100%;height:auto;aspect-ratio:2/3;margin:0;border-radius:3px;overflow:hidden;box-shadow:2px 3px 6px #0004,-1px 0 2px #fff2}.shelf-book .cov img{display:block;object-fit:cover;width:100%;height:100%;margin:0}.shelf-book .generated-cover{display:grid;place-items:center}.shelf-book .generated-cover>span{display:grid;place-items:center;width:100%;height:100%}.shelf-book .generated-cover svg{width:36%;height:36%;stroke-width:1.25}#pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:translateY(-5px)}
#study-dialog.reader-settings-mode{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);padding:24px;border:1px solid var(--rule);border-radius:28px;color:var(--ink)}#study-dialog.reader-settings-mode #study-heading{font-size:16px;margin:8px 0 24px;font-weight:500}#study-close{float:right}#study-dialog.reader-settings-mode #study-close{border:0;background:transparent;box-shadow:none;padding:6px 8px;font-size:12px}#pdf-settings{gap:16px}.reader-preview-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;background:var(--ground);border:1px solid var(--rule);border-radius:22px;min-height:160px;overflow:hidden}.reader-preview-card canvas{display:block;width:auto;height:160px;max-width:100%;object-fit:contain;filter:url(#page-tones);border-radius:4px}.reader-preview-card canvas[hidden]{display:none}.reader-preview-card p{font-size:11px;line-height:1.5;color:var(--secondary);text-align:center;margin:0;max-width:100%;overflow-wrap:anywhere}.reader-theme-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;border:0;padding:0;margin:0}.reader-theme-presets legend{font-size:12px;color:var(--secondary);padding:0 0 12px}.reader-theme-presets button{display:flex;flex-direction:column;gap:8px;align-items:center;padding:12px 8px;border:1px solid transparent;box-shadow:none;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:16px;font-size:12px}.reader-theme-presets svg{width:18px;height:18px;stroke-width:1.5}.reader-theme-presets [aria-pressed=true]{border-color:var(--brand)}.reader-settings-card{display:grid;gap:12px;padding:16px;background:color-mix(in srgb,var(--ground) 65%,transparent);border:1px solid var(--rule);border-radius:20px}.reader-settings-card label{color:var(--secondary);font-size:12px}.reader-settings-zoom{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px}.reader-settings-zoom>div{display:flex;align-items:center;gap:8px}.reader-settings-zoom button{display:grid;place-items:center;box-shadow:none;background:transparent;border:0;padding:8px}.reader-settings-zoom svg{width:16px;height:16px}.reader-settings-zoom output{font-size:14px;font-variant-numeric:tabular-nums;min-width:42px;text-align:center}.reader-settings-advanced>summary{font-size:12px;color:var(--secondary);cursor:pointer;padding:8px}.reader-settings-advanced .reader-settings-card{margin-top:8px}.reader-environment-link{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;background:transparent;box-shadow:none;border:0;padding:12px}.reader-environment-link svg{width:16px;height:16px}.reader-settings-mode #study-tools[hidden],.reader-settings-mode #results:empty{display:none!important}
#focus-dock{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:8px;position:fixed;left:12px;right:auto;top:50%;transform:translateY(-50%);width:56px;height:auto;max-height:calc(100dvh - 24px);padding:8px;border:1px solid var(--rule);border-radius:999px;background:var(--surface);box-shadow:0 8px 24px #0002;z-index:16}#focus-dock[hidden]{display:none}html[data-surface-style=glass] #focus-dock{background:var(--glass-panel);backdrop-filter:blur(22px);border-color:var(--glass-edge)}#focus-tools{box-sizing:border-box;display:flex;flex-direction:column;gap:4px;max-height:calc(100dvh - 88px);max-width:none;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;backdrop-filter:none;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;transform:none}#focus-tools button{display:grid;place-items:center;flex:none;min-width:36px;min-height:36px;width:36px;height:36px;padding:8px;border:0;border-radius:50%;box-shadow:none;background:color-mix(in srgb,var(--ink) 5%,transparent)}#focus-tools button:hover{background:color-mix(in srgb,var(--ink) 12%,transparent)}#focus-tools svg{width:18px;height:18px;stroke-width:1.5}#focus-handle{position:static;display:grid;place-items:center;transform:none;inset:auto;flex:none;width:36px;height:36px;min-height:36px;padding:8px;background:color-mix(in srgb,var(--ink) 14%,transparent);color:var(--ink);box-shadow:inset 0 1px 2px #fff2;border:0;border-radius:50%}#focus-handle svg{width:18px;height:18px;stroke-width:1.5}#focus-dock.retracted{width:56px;height:56px;padding:8px}#focus-dock.retracted #focus-tools{display:none;transform:none;opacity:0}#focus-dock.retracted #focus-handle svg{transform:rotate(180deg)}#focus-dock[data-position=side]{left:auto;right:12px;top:50%;transform:translateY(-50%);padding:8px}#focus-dock[data-position=side] #focus-handle{position:static;inset:auto;transform:none;width:36px;height:36px}#focus-dock[data-position=side].retracted{width:56px;height:56px}#focus-dock[data-position=left]{left:12px;right:auto}#focus-dock[data-position=top]{left:50%;right:auto;top:12px;transform:translateX(-50%);flex-direction:row;width:auto;max-width:calc(100vw - 24px);padding:8px}#focus-dock[data-position=top] #focus-tools{flex-direction:row;max-height:none;max-width:calc(100vw - 88px);overflow-x:auto;overflow-y:hidden}#focus-dock[data-position=top].retracted{width:56px;height:56px}.reader-focus:has(#focus-dock[data-position=left]) #reader{padding:16px 16px 16px 80px}.reader-focus:has(#focus-dock[data-position=side]) #reader{padding:16px 80px 16px 16px}.reader-focus:has(#focus-dock[data-position=top]) #reader{padding:80px 16px 16px}.reader-focus aside:not([hidden]){top:16px;bottom:16px;width:min(336px,calc(100vw - 104px));border-radius:20px}.reader-focus:has(#focus-dock[data-position=side]) aside{right:80px}.reader-focus #study-dialog .reader-settings-card header{display:flex}
@media(max-width:600px){.library-toolbar{gap:8px}.library-view-switch{flex:none}.library-view-switch button{font-size:11px;padding:8px}.library-search{order:3;flex-basis:100%}.library-add{margin-left:auto}.library-add+.library-add{margin-left:0}.library-filters{gap:8px}.library-filters .tabs{flex-basis:100%}.library-filters select{flex:1;min-width:0;max-width:none}.shelf-room{padding:16px 12px 24px}.shelf-track{gap:20px;padding-inline:12px;min-height:132px}.book-shelf{margin-bottom:24px}.shelf-book .cov{aspect-ratio:2/3}#study-dialog.reader-settings-mode{padding:16px;border-radius:24px}.reader-preview-card{padding:16px}.reader-preview-card canvas{height:140px}}
@media(prefers-reduced-motion:reduce){#pg .shelf-track .shelf-book,#focus-tools{transition:none}}
@media(prefers-reduced-transparency:reduce){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv,.shelf-room,#focus-dock){background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none}}
@supports not (backdrop-filter:blur(1px)){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv,.shelf-room,#focus-dock){background:var(--surface)}}
.reader-focus #find-bar{position:fixed;top:16px;left:88px;right:16px;width:auto;max-width:600px;border-radius:20px;padding:12px;background:var(--surface)}.reader-focus:has(#focus-dock[data-position=side]) #find-bar{left:16px;right:88px}.reader-focus:has(#focus-dock[data-position=top]) #find-bar{top:88px;left:16px;right:16px}html[data-surface-style=glass] .reader-focus #find-bar{background:var(--glass-panel);backdrop-filter:blur(22px)}
.shelf-track{--shelf-columns:6;--shelf-gap:32px;display:grid;grid-auto-flow:column;grid-template-columns:repeat(var(--shelf-columns),minmax(0,1fr));grid-auto-columns:calc((100% - (var(--shelf-columns) - 1)*var(--shelf-gap))/var(--shelf-columns));gap:var(--shelf-gap)}#pg .shelf-track .shelf-book{width:100%;max-width:96px;min-width:0;justify-self:center}.library-filters .tabs button{border:0;box-shadow:none;background:transparent;font-size:12px;padding:8px 12px}.library-filters .tabs .on{background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink)}.library-toolbar .library-add{box-shadow:none;border:1px solid var(--rule);background:transparent}body:not(.nt):has(#library-items) #nv{border-right:1px dashed var(--rule);border-radius:24px 0 0 24px}@media(max-width:600px){.shelf-track{--shelf-columns:3;--shelf-gap:20px}}
.reader-preview-card{gap:12px;padding:16px}.reader-preview-card canvas{width:100%;height:auto;max-height:160px;object-fit:contain}#pdf-settings .reader-settings-card{gap:8px}#pdf-settings .reader-settings-card>label{margin:0;font-size:12px}#pdf-settings .reader-settings-card>select{margin:0;min-height:36px;font-size:12px;padding:8px 12px}#study-dialog.reader-settings-mode #study-heading{margin-bottom:16px}
.reader-header{position:relative;z-index:var(--z-bar);overflow:visible}
.reader-focus #find-bar{z-index:var(--z-menu)}#focus-dock:is([data-position=left],[data-position=side]){top:max(12px,calc((100dvh - 624px)/2));transform:none}#focus-dock{overflow:hidden}@media(max-width:600px){.reader-focus #find-bar{left:12px;right:12px;max-width:none;padding:8px;gap:4px}.reader-focus #find-query{min-width:0;flex:1}.reader-focus #find-count{font-size:11px;white-space:nowrap}}
.library-persistence{display:block;font-size:12px;line-height:1.5;margin:0 0 16px}.library-persistence:empty{display:none}html[data-motion=off] #focus-dock,html[data-motion=off] #focus-tools,html[data-motion=off] .shelf-book{transition:none!important}html[data-motion=off] #pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:none}@media(prefers-reduced-motion:reduce){#pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:none}}

.touch-highlight{position:fixed;z-index:200;bottom:max(24px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:12px 20px;border-radius:24px;background:var(--highlight);color:var(--on-action,#fff);box-shadow:0 4px 24px #0003} .touch-highlight[hidden]{display:none}
@media(max-width:480px){#focus-dock[data-position="top"]{max-width:calc(100vw - 16px)}#focus-tools{max-height:calc(100dvh - 96px);overflow:auto} .textLayer{touch-action:pan-x pan-y;user-select:text;-webkit-user-select:text}}

.demo-banner{position:fixed;z-index:9999;bottom:8px;left:50%;transform:translateX(-50%);border-radius:16px;padding:8px 16px;background:#18191dee;color:#fff;font:12px system-ui;max-width:90vw;text-align:center}

.demo-recap{margin-block:24px;display:grid;justify-items:center;gap:16px;text-align:center}.demo-recap canvas{max-width:100%;width:270px;height:auto;border-radius:16px}.settings-advanced>summary{padding:16px 0;cursor:pointer;font-weight:500}.settings-advanced[open]>summary{margin-bottom:8px}

@keyframes focus-tools-enter{from{opacity:.8}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) #focus-dock:not(.retracted) #focus-tools{animation:focus-tools-enter 140ms var(--ease)}}
`;$();function ct(e,d){let a=e.createElement("dialog");a.className="manual-reading-dialog",a.setAttribute("aria-labelledby","manual-reading-title"),a.innerHTML=`<form><header class="manual-reading-heading"><div><h2 id="manual-reading-title">Registrar leitura</h2><p class="manual-reading-book"></p></div><button type="button" data-manual-close aria-label="Fechar registro de leitura">${z.close}</button></header><div class="manual-reading-fields"><label for="manual-reading-date">Data da leitura<input id="manual-reading-date" name="date" type="date" min="1970-01-01" required></label><div class="manual-reading-quantities"><label for="manual-reading-pages">P\xE1ginas lidas<input id="manual-reading-pages" name="pages" type="number" min="0" max="1000000" step="1" placeholder="0" inputmode="numeric"></label><label for="manual-reading-minutes">Tempo em minutos<input id="manual-reading-minutes" name="minutes" type="number" min="0" max="1440" step="1" placeholder="0" inputmode="numeric"></label></div><p class="manual-reading-hint">Informe p\xE1ginas ou tempo. A leitura entra nos seus totais, sem contar como Pomodoro.</p><details class="manual-reading-position"><summary>Atualizar p\xE1gina do livro (opcional)</summary><label for="manual-reading-position">P\xE1gina atual<input id="manual-reading-position" name="position" type="number" min="0" max="1000000" step="1" inputmode="numeric"></label><p class="manual-reading-hint">Deixe em branco para manter a posi\xE7\xE3o atual. Editar um registro antigo n\xE3o altera a posi\xE7\xE3o automaticamente.</p></details></div><section class="manual-reading-delete" hidden><p>Excluir este registro de leitura?</p><p class="manual-reading-hint">As p\xE1ginas e o tempo sair\xE3o dos totais. A posi\xE7\xE3o do livro ser\xE1 mantida.</p><div><button type="button" data-manual-keep>Manter registro</button><button type="button" class="button-destructive" data-manual-confirm-delete>Excluir registro</button></div></section><p class="manual-reading-error" role="alert"></p><footer class="manual-reading-actions"><button type="button" data-manual-delete class="button-destructive" hidden>Excluir</button><div><button type="button" data-manual-close>Cancelar</button><button type="submit" class="pri">Salvar leitura</button></div></footer></form>`,e.body.append(a);let i=a.querySelector("form"),t=a.querySelector(".manual-reading-error"),n=a.querySelector(".manual-reading-fields"),o=a.querySelector(".manual-reading-actions"),u=a.querySelector(".manual-reading-delete"),s=i.elements.date,p=i.elements.pages,c=i.elements.minutes,l=i.elements.position,r,m,g,x=!1,A=new Map,T=w=>w?.message||"N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente.";function b(w){x=w,i.setAttribute("aria-busy",String(w));for(let C of i.querySelectorAll("button,input"))w?(A.set(C,C.disabled),C.disabled=!0):C.disabled=A.get(C)||!1;w||A.clear()}function f(w){n.hidden=o.hidden=w,u.hidden=!w,t.textContent="",a.querySelector(w?"[data-manual-confirm-delete]":"[data-manual-delete]").focus()}e.addEventListener("click",w=>{let C=w.target.closest("[data-manual-reading],[data-manual-edit]");if(!C||e.querySelector("dialog[open]"))return;let D;try{D=d.manualReadingSnapshot(C.dataset.bookId,C.dataset.manualEdit)}catch(I){let y=C.parentElement.querySelector("[data-manual-open-error]");y||(y=e.createElement("p"),y.dataset.manualOpenError="",y.setAttribute("role","alert"),C.after(y)),y.textContent=T(I);return}g=C,r=D.book.id,m=D.session?.id||null,i.reset(),t.textContent="",n.hidden=o.hidden=!1,u.hidden=!0,a.querySelector("#manual-reading-title").textContent=m?"Editar leitura":"Registrar leitura",a.querySelector(".manual-reading-book").textContent=D.book.title,s.max=he(),s.value=D.session?.manualDate||he(),p.value=D.session?D.session.pagesRead:"",c.value=D.session?Math.round(D.session.duration/6e4):"",l.value="",l.max=D.book.totalPages||1e6,l.placeholder=String(D.book.currentPage),l.disabled=!D.book.exists,a.querySelector(".manual-reading-position").hidden=!D.book.exists,a.querySelector(".manual-reading-position").open=!1,a.querySelector("[data-manual-delete]").hidden=!m,a.showModal(),s.focus()});async function q(w=!1){if(x||!w&&!i.reportValidity())return;let C={date:s.value,pages:p.value,minutes:c.value,position:l.value};t.textContent="",b(!0);try{w?await d.removeManualReading(m):await d.saveManualReading(r,C,m),a.close()}catch(D){t.textContent=T(D)}finally{b(!1)}}i.addEventListener("submit",w=>{w.preventDefault(),q()}),a.addEventListener("click",w=>{x||(w.target.closest("[data-manual-close]")&&a.close(),w.target.closest("[data-manual-delete]")&&f(!0),w.target.closest("[data-manual-keep]")&&f(!1),w.target.closest("[data-manual-confirm-delete]")&&q(!0))}),a.addEventListener("cancel",w=>{x&&w.preventDefault()}),a.addEventListener("close",()=>{let w=[...e.querySelectorAll("[data-manual-edit],[data-manual-reading]")];((m?w.find(D=>D.dataset.manualEdit===m):w.find(D=>D.dataset.bookId===r))||(g?.isConnected?g:null)||e.querySelector("#session-history summary"))?.focus({preventScroll:!0})}),a.addEventListener("keydown",w=>{if(w.key!=="Tab")return;let C=[...i.querySelectorAll("button,input,summary")].filter(y=>!y.disabled&&y.getClientRects().length),D=C[0],I=C.at(-1);w.shiftKey&&e.activeElement===D?(w.preventDefault(),I.focus()):!w.shiftKey&&e.activeElement===I&&(w.preventDefault(),D.focus())})}$();function pe(e,d=0){let a=Math.max(0,Number(e)||0),i=Math.max(0,Number(d)||0);if(!a&&!i)return 0;let t=a/6e4;return t<15?1:t<30?2:t<60?3:t<120?4:5}var V=["Sem leitura","Menos de 15 min","15\u201329 min","30\u201359 min","60\u2013119 min","120 min ou mais"];$();$();var F=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,pt=e=>Number.isFinite(Number(e))&&Number(e)>0?Number(e):0;function ue(e,d,a=new Date){if(!Number.isInteger(d)||d<1900||d>a.getFullYear())throw Error("Ano inv\xE1lido.");let i=new Date(d,0,1),t=new Date(d+1,0,1),n={},o=new Set,u=0,s=0;for(let c of e||[]){let l=Number(c.startTime);if(!Number.isFinite(l)||l<+i||l>=+t||l>+a||c.id&&o.has(c.id))continue;c.id&&o.add(c.id);let r=Math.floor(pt(c.pagesRead)),m=pt(c.duration);if(!r&&!m)continue;let g=F(new Date(l)),x=n[g]||(n[g]={pages:0,duration:0,sessions:0,pomodoroSessions:0,level:0});x.pages+=r,x.duration+=m,x.sessions++,c.source!=="manual"&&x.pomodoroSessions++,u+=r,s+=m}for(let c of Object.values(n))c.level=pe(c.duration,c.pages);let p=[];for(let c=new Date(i);c<t;c.setDate(c.getDate()+1)){let l=F(c);p.push({date:l,future:c>a,...n[l]||{pages:0,duration:0,sessions:0,pomodoroSessions:0,level:0}})}return{year:d,days:p,pages:u,duration:s,activeDays:Object.keys(n).length,offset:(i.getDay()+6)%7,weeks:Math.ceil(((i.getDay()+6)%7+p.length)/7)}}function ut(e,d){let a=e.defaultView,i=new Date,t=F(i),n=t,o=(l,r,m)=>{let g=e.createElement(l);return r!==void 0&&(g.textContent=r),m&&(g.className=m),g},u=l=>{let r=Math.floor(l/6e4);return r>=60?`${Math.floor(r/60)}h ${String(r%60).padStart(2,"0")}min`:`${r} min`};function s(){let l=new Date,r=F(l),m=e.querySelector("[data-overview-block=date]");m&&m.dataset.date!==r&&(m.dataset.date=r,m.replaceChildren(o("span",l.toLocaleDateString("pt-BR",{weekday:"long"}),"widget-label"),o("strong",String(l.getDate()).padStart(2,"0"),"widget-number"),o("span",l.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}),"widget-label")));let g=e.querySelector("[data-overview-block=clock]");if(g){if(!g.children.length){let T=o("span",void 0,"widget-clock-icon");T.innerHTML=z.read,g.append(o("span","Hor\xE1rio local","widget-label"),o("time","","widget-number"),T)}let x=l.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),A=g.querySelector("time");A.textContent!==x&&(A.textContent=x),A.dateTime=l.toISOString()}r!==n&&(n=r,p())}function p(l){let r=e.querySelector("[data-overview-block=calendar]");if(!r)return;let m=new Date,g=i.getFullYear(),x=i.getMonth(),A=g<=m.getFullYear()?ue(d.monthlyShareSnapshot().sessions,g,m):{days:[]},T=new Map(A.days.map(v=>[v.date,v])),b=new Date(g,x+1,0).getDate(),f=(new Date(g,x,1).getDay()+6)%7;r.replaceChildren();let q=o("div",void 0,"widget-calendar-heading"),w=o("h2",i.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}));w.setAttribute("aria-live","polite");function C(v){i=new Date(g,x+v,1),t=F(i),p(t)}for(let[v,E,M]of[["left","M\xEAs anterior",-1],["right","Pr\xF3ximo m\xEAs",1]]){let j=o("button");j.type="button",j.innerHTML=z[v],j.setAttribute("aria-label",E),j.dataset.widgetMonth=String(M),j.onclick=()=>C(M),M<0?q.append(j,w):q.append(j)}r.append(q);let D=o("div",void 0,"widget-month-grid");D.setAttribute("role","group"),D.setAttribute("aria-label","Dias de "+w.textContent);for(let v of["S","T","Q","Q","S","S","D"]){let E=o("span",v);E.setAttribute("aria-hidden","true"),D.append(E)}for(let v=0;v<f;v++)D.append(o("span"));t.startsWith(`${g}-${String(x+1).padStart(2,"0")}-`)||(t=F(new Date(g,x,1)));let I=o("p",void 0,"widget-month-detail");I.setAttribute("role","status");let y=[];function h(v,E=!1){t=v;let M=T.get(v)||{pages:0,duration:0,sessions:0},j=new Date(v+"T12:00");I.textContent=j.toLocaleDateString("pt-BR",{day:"numeric",month:"short"})+` \xB7 ${M.pages} p\xE1ginas \xB7 ${Math.floor(M.duration/6e4)} min \xB7 ${M.sessions} sess\xF5es`;for(let N of y)N.tabIndex=N.dataset.date===v?0:-1,N.setAttribute("aria-pressed",String(N.dataset.date===v));E&&y.find(N=>N.dataset.date===v)?.focus({preventScroll:!0})}for(let v=1;v<=b;v++){let E=new Date(g,x,v),M=F(E),j=T.get(M)||{pages:0,duration:0,sessions:0,level:0},N=o("button",v,"widget-month-day l"+j.level);N.type="button",N.dataset.date=M,N.setAttribute("aria-label",E.toLocaleDateString("pt-BR")+`, ${j.pages} p\xE1ginas, ${Math.floor(j.duration/6e4)} minutos, ${j.sessions} sess\xF5es`),M===F(m)&&N.setAttribute("aria-current","date"),E>m&&(N.dataset.future="true"),N.dataset.tipHeading=E.toLocaleDateString("pt-BR"),N.dataset.tip=`${j.pages} p\xE1ginas \xB7 ${Math.floor(j.duration/6e4)} min \xB7 ${j.pomodoroSessions||0} sess\xF5es de Pomodoro`,N.onclick=()=>h(M),N.onkeydown=B=>{let K={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};if(B.key==="PageUp"||B.key==="PageDown"){B.preventDefault(),C(B.key==="PageUp"?-1:1);return}let J=v;if(B.key in K)J+=K[B.key];else if(B.key==="Home")J=v-(v-1+f)%7;else if(B.key==="End")J=v+6-(v-1+f)%7;else return;B.preventDefault();let G=new Date(g,x,J);G.getMonth()!==x?(i=new Date(G.getFullYear(),G.getMonth(),1),t=F(G),p(t)):h(F(G),!0)},y.push(N),D.append(N)}r.append(D);let k=o("div",void 0,"widget-calendar-footer"),S=o("div",void 0,"activity-legend");S.setAttribute("aria-label","Escala de leitura");for(let v=0;v<V.length;v++){let E=o("i",void 0,"level-"+v);E.dataset.tip=V[v],E.setAttribute("aria-label",V[v]),S.append(E)}let P=o("button","Hoje");P.type="button",P.dataset.widgetToday="",P.onclick=()=>{i=new Date,t=F(i),p(t)},k.append(S,P),r.append(k,I),h(t,!!l)}function c(){let l=e.querySelector(".reading-share-menu,.library-share");l&&e.querySelector("#hd")?.append(l),s(),p();let r=e.querySelector("[data-overview-block=time]");if(r){let m=Date.now(),g=d.monthlyShareSnapshot().sessions.reduce((x,A)=>{let T=Number(A.startTime),b=Number(A.duration);return x+(Number.isFinite(T)&&T<=m&&Number.isFinite(b)&&b>0?b:0)},0);r.replaceChildren(o("span","Tempo de leitura","widget-label"),o("strong",u(g),"widget-number"),o("span","Acumulado na biblioteca","widget-label"))}}e.addEventListener("readtrack:render",c),e.defaultView.addEventListener("readtrack-workspace",()=>{s()}),e.addEventListener("click",l=>{l.target.closest(".reading-share-menu")||e.querySelectorAll(".reading-share-menu[open]").forEach(r=>r.open=!1)}),e.addEventListener("keydown",l=>{if(l.key==="Escape"){let r=e.querySelector(".reading-share-menu[open]");r&&(r.open=!1,r.querySelector("summary").focus())}}),a.setInterval(s,3e4),e.addEventListener("visibilitychange",()=>{e.hidden||s()}),c()}$();var mt=["Direito","Psicologia","Filosofia","Hist\xF3ria","Ci\xEAncias","Sa\xFAde","Biologia e natureza","Tecnologia","Matem\xE1tica e estat\xEDstica","Neg\xF3cios e gest\xE3o","Economia e finan\xE7as","Marketing e comunica\xE7\xE3o","Educa\xE7\xE3o e concursos","Literatura e fic\xE7\xE3o","Arte e design","Poesia","Religi\xE3o e espiritualidade","Biografias","Geografia e viagens","Idiomas","Engenharia e arquitetura","M\xFAsica","Esportes","Culin\xE1ria","Desenvolvimento pessoal","Outros"];$();var Ut=[[/direito|jurid|legisl|constituc/,"scale",215],[/psicolog|neuro|comportament/,"brain",285],[/filosof|etica|logica/,"compass",245],[/historia|arqueolog/,"landmark",30],[/ciencia|quimica|fisica|pesquisa/,"flask",185],[/medicina|saude|enferm|nutri/,"heart",350],[/biolog|natureza|ecolog|ambient/,"leaf",140],[/tecnolog|program|informat|comput/,"code",210],[/matemat|estatistica|calculo/,"sigma",235],[/negocio|administr|gestao|empreend/,"briefcase",195],[/financ|econom|invest/,"coins",155],[/marketing|publicidade|comunic/,"megaphone",15],[/educa|pedagog|estud|concurso/,"graduation",200],[/literatura|romance|ficcao|fantasia/,"feather",320],[/arte|design|pintura/,"palette",275],[/poesia|poema/,"flower",335],[/relig|espirit|teolog/,"sparkles",45],[/biografia|memoria/,"person",25],[/geograf|viagem|turismo/,"globe",175],[/idioma|lingua|ingles|portugues/,"languages",220],[/engenharia|arquitet|construc/,"ruler",35],[/musica|musical/,"music",260],[/esporte|exercicio|fitness/,"activity",125],[/culinaria|gastronom|receita/,"chef",20],[/autoajuda|desenvolvimento pessoal|habito/,"sprout",160]];function gt(e){let d=String(e.category||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),a=Ut.find(([n])=>n.test(d)),i=0;for(let n of String(e.id||e.title||""))i=i*31+n.charCodeAt(0)>>>0;let t=["book","bookmark-cover","layers","library-cover","notebook"];return{symbol:X(e.kind==="article"?"file":a?.[1]||t[i%t.length]),hue:((a?.[2]??i%360)+(i%3-1)*8+360)%360}}$();function ke(e){let d=0;function a(t){let n=t.closest(".number-control");if(!n)return;let o=t.valueAsNumber,u=t.min===""?NaN:Number(t.min),s=t.max===""?NaN:Number(t.max),p=(t.step.split(".")[1]||"").length,c=Math.min(18,Math.max(4,t.value.length,Number.isFinite(u)?String(u).length:0,Number.isFinite(s)?String(s).length+(p?p+1:0):0));n.style.getPropertyValue("--number-digits")!==String(c)&&n.style.setProperty("--number-digits",c);for(let l of n.querySelectorAll("[data-direction]")){let r=t.matches(":disabled")||t.readOnly||Number.isFinite(o)&&(+l.dataset.direction>0?Number.isFinite(s)&&o>=s:Number.isFinite(u)&&o<=u);l.disabled!==r&&(l.disabled=r)}}function i(){for(let t of e.querySelectorAll("input[type=number]:not([data-set])")){if(t.closest(".number-control")){a(t);continue}t.id||(t.id=t.dataset.id?"reading-page-"+t.dataset.id:"number-field-"+ ++d);let n=t.getAttribute("aria-label")||t.closest("label")?.textContent.trim()||t.placeholder||(t.classList.contains("pg")?"P\xE1gina atual":"Valor");t.setAttribute("aria-label",n),t.style.removeProperty("width");let o=e.createElement("span");o.className="number-control",t.before(o),o.append(t);let u=e.createElement("span");u.className="number-arrows",o.append(u);for(let[s,p]of[[1,"plus"],[-1,"minus"]]){let c=e.createElement("button");c.type="button",c.dataset.direction=s,c.innerHTML=X(p),c.setAttribute("aria-label",(s>0?"Aumentar ":"Diminuir ")+n.toLowerCase()),c.setAttribute("aria-controls",t.id),c.onclick=()=>{if(t.matches(":disabled")||t.readOnly)return;let l=t.value;try{s>0?t.stepUp():t.stepDown()}catch{return}if(l===t.value){a(t);return}t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0})),queueMicrotask(()=>e.getElementById(t.id)?.focus({preventScroll:!0}))},u.append(c)}a(t)}}e.addEventListener("input",t=>{t.target.matches("input[type=number]")&&a(t.target)}),i(),new e.defaultView.MutationObserver(t=>{t.some(n=>n.type==="attributes"?n.target.matches("input[type=number],fieldset"):[...n.addedNodes].some(o=>o.nodeType===1&&(o.matches("input[type=number]")||o.querySelector("input[type=number]"))))&&i()}).observe(e.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["min","max","step","disabled","readonly"]})}$();function Se(e){let d=e.defaultView,a=e.createElement("div");a.id="readtrack-info-tip",a.className="info-tooltip",a.setAttribute("role","tooltip"),a.hidden=!0,e.body.append(a);let i,t,n,o,u=!1;function s(){if(clearTimeout(t),i){let r=(i.getAttribute("aria-describedby")||"").split(" ").filter(m=>m&&m!==a.id);r.length?i.setAttribute("aria-describedby",r.join(" ")):i.removeAttribute("aria-describedby")}i=null,a.hidden=!0}function p(r){!r||i===r||(s(),i=r,t=setTimeout(()=>{if(!r.isConnected)return s();if(a.replaceChildren(),r.dataset.tipHeading){let b=e.createElement("strong");b.textContent=r.dataset.tipHeading,a.append(b)}let m=r.dataset.tip.split(/\s*·\s*|\n/).filter(Boolean);for(let b of m){let f=e.createElement("span");f.textContent=b,a.append(f)}if(!m.length)return s();(r.closest("dialog")||e.body).append(a),a.hidden=!1;let g=r.getBoundingClientRect(),x=a.offsetWidth,A=a.offsetHeight;a.style.left=Math.max(8,Math.min(d.innerWidth-x-8,g.left+(g.width-x)/2))+"px",a.style.top=Math.max(8,Math.min(d.innerHeight-A-8,g.top-A-10>=8?g.top-A-10:g.bottom+10))+"px";let T=new Set((r.getAttribute("aria-describedby")||"").split(" ").filter(Boolean));T.add(a.id),r.setAttribute("aria-describedby",[...T].join(" "))},180))}function c(r){if(r.matches("iframe"))return;let m=r.getAttribute("title");m&&(r.dataset.tip=m,r.matches("button,a")&&!r.textContent.trim()&&!r.hasAttribute("aria-label")&&r.setAttribute("aria-label",m),r.removeAttribute("title"))}function l(r){r.nodeType===1&&c(r),r.querySelectorAll("[title]").forEach(c)}l(e),new d.MutationObserver(r=>{i&&!i.isConnected&&s();for(let m of r)if(m.type==="attributes")c(m.target);else for(let g of m.addedNodes)g.nodeType===1&&l(g)}).observe(e.body,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["title"]}),e.addEventListener("pointerover",r=>{r.pointerType==="mouse"&&p(r.target.closest("[data-tip]"))}),e.addEventListener("pointerout",r=>{i&&!i.contains(r.relatedTarget)&&s()}),e.addEventListener("focusin",r=>p(r.target.closest("[data-tip]"))),e.addEventListener("focusout",s),e.addEventListener("pointerdown",r=>{if(clearTimeout(n),u=!1,s(),r.pointerType==="touch"){let m=r.target.closest("[data-tip]");o={x:r.clientX,y:r.clientY},m&&(n=setTimeout(()=>{u=!0,p(m)},420))}}),e.addEventListener("pointermove",r=>{o&&Math.hypot(r.clientX-o.x,r.clientY-o.y)>10&&clearTimeout(n)});for(let r of["pointerup","pointercancel"])e.addEventListener(r,()=>{clearTimeout(n),o=null});e.addEventListener("click",r=>{u&&(r.preventDefault(),r.stopImmediatePropagation(),u=!1)},!0),e.addEventListener("scroll",()=>{let r=e.activeElement;s(),r?.matches("[data-tip]")&&p(r)},!0),d.addEventListener("resize",s),e.addEventListener("keydown",r=>{r.key==="Escape"&&s()})}$();var ht="readtrack.experience",ft={font:"sans",size:18,line:1.75,motion:!0};function $e(){try{return{...ft,...JSON.parse(localStorage.getItem(ht)||"{}")}}catch{return{...ft}}}function bt(e){function d(){let n=$e();for(let o of[document,e.contentDocument])o&&(o.documentElement.style.setProperty("--reading-font",n.font==="serif"?"Georgia,serif":"var(--sans)"),o.documentElement.style.setProperty("--reading-size",n.size+"px"),o.documentElement.style.setProperty("--reading-line",n.line),o.documentElement.dataset.motion=n.motion?"on":"off")}function a(n){localStorage.setItem(ht,JSON.stringify(n)),d()}document.addEventListener("fullscreenchange",()=>{!document.fullscreenElement&&e.contentDocument?.body.classList.contains("focus")&&e.contentDocument.querySelector('[data-act="foc"]')?.click()});function i(n){n.addEventListener("change",o=>{let u=o.target.dataset.experience;if(!u)return;let s=$e();s[u]=o.target.type==="checkbox"?o.target.checked:o.target.type==="range"?+o.target.value:o.target.value,a(s);let p=o.target.parentElement.querySelector("output");p&&(p.textContent=o.target.value)})}i(document);function t(){let n=e.contentDocument;i(n),new MutationObserver(()=>{if(n.body.classList.contains("focus")&&!n.querySelector(".focus-clock")){let o=n.createElement("time");o.className="focus-clock",o.textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),o.setAttribute("aria-label","Hor\xE1rio atual"),n.querySelector("#pg")?.prepend(o)}for(let o of n.querySelectorAll("[data-experience]")){let u=$e()[o.dataset.experience];o.type==="checkbox"?o.checked=u:o.value=u;let s=o.parentElement.querySelector("output");s&&(s.textContent=o.value)}}).observe(n.querySelector("#pg"),{childList:!0}),d(),setInterval(()=>{let o=n.querySelector(".focus-clock");if(o){let u=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});o.textContent!==u&&(o.textContent=u)}},1e3)}e.addEventListener("load",t,{once:!0}),window.readTrackFullscreen=n=>{n?document.documentElement.requestFullscreen?.().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen().catch(()=>{})},d()}$();function vt(e){let d=e.defaultView,a=d.matchMedia("(prefers-reduced-motion: reduce)"),i=null,t=[],n=()=>{t.forEach(u=>u.cancel()),t=[]},o=()=>!a.matches&&e.documentElement.dataset.motion!=="off";e.addEventListener("readtrack:render",u=>{let s=u.detail.view;if(n(),s!==i&&(i=s,!!o()))for(let[p,c]of[["#pg",180],["#hd",140]]){let l=e.querySelector(p);l&&t.push(l.animate([{opacity:.8},{opacity:1}],{duration:c,easing:"cubic-bezier(.22,1,.36,1)"}))}}),new d.MutationObserver(()=>{o()||n()}).observe(e.documentElement,{attributes:!0,attributeFilter:["data-motion"]}),e.addEventListener("visibilitychange",()=>{e.hidden&&n()}),a.addEventListener("change",()=>{o()||n()})}function xt(e,d){e.showModal(),d.remove()}$();function Te(e){let d=e.ownerDocument||e,a=d.defaultView,i=d.createElement("canvas");i.width=i.height=1;let t=i.getContext("2d",{willReadFrequently:!0});for(let n of e.querySelectorAll(".wt em,.goal-calendar-plot em")){let o=n.parentElement,u=o.querySelector("i"),s=o.closest(".wd")||o.closest("dialog"),p=a.getComputedStyle(o),c=a.getComputedStyle(u);t.clearRect(0,0,1,1),t.globalAlpha=1;for(let m of[a.getComputedStyle(d.documentElement).backgroundColor,a.getComputedStyle(s).backgroundColor,p.backgroundColor])t.fillStyle=m,t.fillRect(0,0,1,1);parseFloat(n.style.bottom)<parseFloat(u.style.height)&&(t.globalAlpha=+c.opacity,t.fillStyle=c.backgroundColor,t.fillRect(0,0,1,1));let r=[...t.getImageData(0,0,1,1).data].slice(0,3).reduce((m,g,x)=>{let A=g/255;return m+(A<=.04045?A/12.92:((A+.055)/1.055)**2.4)*[.2126,.7152,.0722][x]},0);n.style.color=(r+.05)/.05>=1.05/(r+.05)?"#000000":"#ffffff"}}function yt(e){let d=()=>Te(e);e.addEventListener("readtrack:render",d),e.defaultView.addEventListener("readtrack-theme",d),e.defaultView.addEventListener("readtrack-workspace",d),d()}$();var De=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,Ce=e=>new Date(e+"T12:00");function wt(e,d){let a=e.defaultView,i=e.createElement("dialog");i.className="goal-calendar-dialog",i.setAttribute("aria-labelledby","goal-calendar-title"),i.innerHTML=`<header class="goal-calendar-heading"><h2 id="goal-calendar-title">Calend\xE1rio das metas</h2><button type="button" data-calendar="close" aria-label="Fechar calend\xE1rio">${z.close}</button></header><div class="goal-calendar-month"><button type="button" data-calendar="previous" aria-label="M\xEAs anterior">${z.left}</button><strong aria-live="polite"></strong><button type="button" data-calendar="next" aria-label="Pr\xF3ximo m\xEAs">${z.right}</button></div><div class="goal-calendar-grid"></div><section class="goal-calendar-detail" aria-live="polite"></section>`,e.body.append(i);let t,n,o,u={p:0,ms:0,n:0,level:0};function s(){if(!i.open)return;let c=e.querySelector("[data-goal-calendar]"),l=c?.getBoundingClientRect();if(a.innerWidth<=600){i.style.left="1rem",i.style.top="";return}let r=i.offsetWidth,m=i.offsetHeight;i.style.left=Math.max(16,Math.min((l?.right||a.innerWidth-16)-r,a.innerWidth-r-16))+"px",i.style.top=Math.max(16,Math.min((l?.bottom||16)+8,a.innerHeight-m-16))+"px"}function p(){let c=d.goalCalendarSnapshot();i.querySelector(".goal-calendar-month strong").textContent=t.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});let l=i.querySelector(".goal-calendar-grid");l.replaceChildren();for(let b of["S","T","Q","Q","S","S","D"]){let f=e.createElement("span");f.textContent=b,f.setAttribute("aria-hidden","true"),l.append(f)}let r=(new Date(t.getFullYear(),t.getMonth(),1).getDay()+6)%7;for(let b=0;b<r;b++)l.append(e.createElement("span"));let m=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();for(let b=1;b<=m;b++){let f=new Date(t.getFullYear(),t.getMonth(),b),q=De(f),w=c.days[q]||u,C=e.createElement("button");C.type="button",C.className="goal-calendar-day l"+w.level,C.dataset.date=q,C.textContent=b,C.setAttribute("aria-label",f.toLocaleDateString("pt-BR")+`, ${w.p} p\xE1ginas, ${Math.floor(w.ms/6e4)} minutos`),C.setAttribute("aria-pressed",String(n===q)),q===c.today&&C.setAttribute("aria-current","date"),C.dataset.tipHeading=f.toLocaleDateString("pt-BR"),C.dataset.tip=`${w.p} p\xE1ginas \xB7 ${Math.floor(w.ms/6e4)} min \xB7 ${w.pomodoroSessions||0} sess\xF5es de Pomodoro`,l.append(C)}let g=i.querySelector(".goal-calendar-detail"),x=c.days[n]||u;g.replaceChildren();let A=e.createElement("h3");A.textContent=Ce(n).toLocaleDateString("pt-BR",{day:"numeric",month:"long"}),g.append(A);let T=e.createElement("p");if(T.className="goal-calendar-stats",T.textContent=`${x.p} p\xE1ginas \xB7 ${Math.floor(x.ms/6e4)} min \xB7 ${x.n} sess\xF5es`,g.append(T),c.goal){let b=c.goal.type==="pagesDay",f=S=>b?S.p:S.ms/6e4,q=b?"p\xE1g.":"min",w=0,C=Ce(n);for(let S=1;S<=7;S++)w+=f(c.days[De(new Date(C.getFullYear(),C.getMonth(),C.getDate()-S))]||u);let D=w/7,I=f(x),y=Math.max(1,I,c.goal.target,D)*1.15,h=S=>S.toLocaleString("pt-BR",{maximumFractionDigits:1}),k=e.createElement("div");k.className="goal-calendar-comparison",k.innerHTML=`<div class="goal-calendar-plot" role="img" aria-label="${h(I)} de ${h(c.goal.target)} ${q}. M\xE9dia anterior: ${h(D)} ${q}."><i style="height:${I/y*100}%"></i><em class="daily-average-line" style="bottom:${D/y*100}%" aria-hidden="true"></em><em class="daily-goal-line" style="bottom:${c.goal.target/y*100}%" aria-hidden="true"></em></div><div class="goal-calendar-references"><strong>${h(I)} de ${h(c.goal.target)} ${q}</strong><span><i class="daily-goal-line" aria-hidden="true"></i>Meta atual: ${h(c.goal.target)} ${q}/dia</span><span><i class="daily-average-line" aria-hidden="true"></i>M\xE9dia anterior: ${h(D)} ${q}/dia</span><small>M\xE9dia dos 7 dias anteriores \xE0 data selecionada.</small></div>`,g.append(k)}else{let b=e.createElement("p");b.className="goal-calendar-empty",b.textContent="Crie uma meta di\xE1ria de p\xE1ginas ou minutos para acompanhar a compara\xE7\xE3o.";let f=e.createElement("button");f.type="button",f.dataset.calendar="create",f.textContent="Criar meta",g.append(b,f)}s(),Te(i)}e.addEventListener("click",c=>{let l=c.target.closest("[data-goal-calendar]");l&&(e.querySelector("dialog[open]")||(o=l,n=d.goalCalendarSnapshot().today,t=Ce(n),i.showModal(),p(),i.querySelector('[data-date="'+n+'"]').focus({preventScroll:!0})))}),i.addEventListener("click",c=>{let l=c.target.closest("button");if(!l)return;l.dataset.date&&(n=l.dataset.date,p(),i.querySelector('[data-date="'+n+'"]').focus({preventScroll:!0}));let r=l.dataset.calendar;(r==="previous"||r==="next")&&(t=new Date(t.getFullYear(),t.getMonth()+(r==="next"?1:-1),1),n=De(t),p(),i.querySelector('[data-calendar="'+r+'"]').focus({preventScroll:!0})),r==="close"&&i.close(),r==="create"&&(i.close(),e.querySelector("[data-quick-goal]").click())}),i.addEventListener("close",()=>{(o?.isConnected?o:e.querySelector("[data-goal-calendar]"))?.focus({preventScroll:!0})}),i.addEventListener("keydown",c=>{if(c.key!=="Tab")return;let l=[...i.querySelectorAll("button")],r=l[0],m=l.at(-1);c.shiftKey&&e.activeElement===r?(c.preventDefault(),m.focus()):!c.shiftKey&&e.activeElement===m&&(c.preventDefault(),r.focus())}),a.addEventListener("resize",s)}$();function kt(e,d){let a=new Date().getFullYear(),i=F(new Date),t=(o,u,s)=>{let p=e.createElement(o);return u!==void 0&&(p.textContent=u),s&&(p.className=s),p};function n(){let o=e.querySelector("[data-activity-widget]");if(!o)return;if(e.documentElement.dataset.yearMap==="off"){o.replaceChildren();return}let u=d.monthlyShareSnapshot(),s=new Date,p=ue(u.sessions,a,s);o.replaceChildren();let c=t("div",void 0,"activity-heading"),l=t("div");l.append(t("p","CADA DIA CONTA","widget-eyebrow"),t("h2","Seu ano em leituras"));let r=t("select");r.setAttribute("aria-label","Ano do mapa de leitura");let m=new Set([s.getFullYear(),s.getFullYear()-1,s.getFullYear()-2,a]);for(let h of u.sessions){let k=new Date(Number(h.startTime)).getFullYear();k>=1900&&k<=s.getFullYear()&&m.add(k)}for(let h of[...m].sort((k,S)=>S-k)){let k=t("option",h);k.value=h,r.append(k)}r.value=a,r.onchange=()=>{a=Number(r.value),i=a===s.getFullYear()?F(s):a+"-12-31",n(),e.querySelector('[aria-label="Ano do mapa de leitura"]')?.focus()},c.append(l,r),o.append(c);let g=t("p",`${p.activeDays} ${p.activeDays===1?"dia com leitura":"dias com leitura"} \xB7 ${new Intl.NumberFormat("pt-BR").format(p.pages)} p\xE1ginas registradas`,"activity-totals");o.append(g);let x=t("div",void 0,"activity-scroll"),A=t("div",void 0,"activity-chart");A.style.setProperty("--activity-weeks",p.weeks),x.append(A);let T=t("div",void 0,"activity-months");for(let h=0;h<12;h++){let k=new Date(a,h,1),S=Math.round((Date.UTC(a,h,1)-Date.UTC(a,0,1))/864e5),P=Math.floor((S+p.offset)/7)+1,v=t("span",k.toLocaleDateString("pt-BR",{month:"short"}).replace(".",""));v.style.gridColumn=P,T.append(v)}A.append(T);let b=t("div",void 0,"activity-grid");b.setAttribute("role","group"),b.setAttribute("aria-label","Dias de leitura em "+a),b.setAttribute("aria-describedby","activity-keyboard-help"),A.append(b);for(let h=0;h<p.offset;h++){let k=t("span");k.setAttribute("aria-hidden","true"),b.append(k)}p.days.some(h=>h.date===i&&!h.future)||(i=p.days.findLast(h=>!h.future)?.date);let f=t("input");f.type="date",f.setAttribute("aria-label","Consultar dia no mapa de leitura"),f.min=a+"-01-01",f.max=a===s.getFullYear()?F(s):a+"-12-31",f.value=i;let q=t("p",void 0,"activity-detail");q.setAttribute("role","status");let w=[];function C(h,k=!1){i=h,f.value=h;let S=p.days.find(v=>v.date===h);if(!S)return;q.textContent=new Date(h+"T12:00").toLocaleDateString("pt-BR",{day:"numeric",month:"short"})+` \xB7 ${S.pages} p\xE1ginas \xB7 ${Math.floor(S.duration/6e4)} min \xB7 ${S.pomodoroSessions} sess\xF5es de Pomodoro`;for(let v of w)v.tabIndex=v.dataset.date===h?0:-1,v.setAttribute("aria-pressed",String(v.dataset.date===h));let P=w.find(v=>v.dataset.date===h);P&&(x.scrollLeft=Math.max(0,P.offsetLeft-x.clientWidth/2+P.offsetWidth/2),k&&P.focus())}for(let[h,k]of p.days.entries()){let S=t("button",void 0,"activity-day level-"+k.level);S.type="button",S.dataset.date=k.date,S.dataset.index=h,S.disabled=k.future,S.setAttribute("aria-label",new Date(k.date+"T12:00").toLocaleDateString("pt-BR")+`, ${k.pages} p\xE1ginas, ${Math.floor(k.duration/6e4)} minutos, ${k.pomodoroSessions} sess\xF5es de Pomodoro`),S.dataset.tipHeading=new Date(k.date+"T12:00").toLocaleDateString("pt-BR"),S.dataset.tip=`${k.pages} p\xE1ginas \xB7 ${Math.floor(k.duration/6e4)} min \xB7 ${k.pomodoroSessions} sess\xF5es de Pomodoro`,k.date===F(s)&&S.setAttribute("aria-current","date"),S.onclick=()=>C(k.date),S.onkeydown=P=>{let v=h,E={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1};if(P.key in E)v+=E[P.key];else if(P.key==="Home")v=P.ctrlKey?0:h-(h+p.offset)%7;else if(P.key==="End")v=P.ctrlKey?p.days.length-1:h+6-(h+p.offset)%7;else return;P.preventDefault(),v=Math.max(0,Math.min(p.days.findLastIndex(M=>!M.future),v)),C(p.days[v].date,!0)},w.push(S),b.append(S)}o.append(x);let D=t("div",void 0,"activity-bottom"),I=t("div",void 0,"activity-legend");I.setAttribute("aria-label","Intensidade por tempo de leitura"),I.append(t("span","Menos"));for(let h=0;h<V.length;h++){let k=t("i",void 0,"level-"+h);k.setAttribute("aria-label",V[h]),I.append(k)}I.append(t("span","Mais")),D.append(I,f),o.append(D,q);let y=t("p","Use as setas para navegar pelos dias, ou consulte uma data pelo seletor.","sr-only");y.id="activity-keyboard-help",o.append(y),f.onchange=()=>{f.checkValidity()&&f.value&&C(f.value)},C(i)}e.addEventListener("readtrack:render",n),e.defaultView.addEventListener("readtrack-workspace",n),n()}$();$();$();var Ee="readtrack.recap-invitations.v1";function ae(e){return Array.isArray(e)?[...new Set(e.filter(d=>typeof d=="string"&&/^(?:month:\d{4}-(?:0[1-9]|1[0-2])|year:\d{4})$/.test(d)))].slice(-72):[]}function St(e,d=[],a=new Date){let i=a.getDate(),t=a.getMonth(),n=a.getFullYear(),o=i===new Date(n,t+1,0).getDate(),u=[];t===11&&o&&u.push({period:"year",key:String(n)}),t===0&&i<=7&&u.push({period:"year",key:String(n-1)}),o&&u.push({period:"month",key:Q(a)}),i<=7&&u.push({period:"month",key:Q(new Date(n,t-1,1))});for(let s of u){if(s.id=s.period+":"+s.key,ae(d).includes(s.id))continue;let p=s.period==="year"?se(e,s.key,a):ne(e,s.key,a);if(p.sessions||p.completedCount)return{...s,label:s.period==="year"?s.key:p.label+" de "+p.year}}return null}function $t(e,d){return ae([...ae(e),d.id,...d.period==="year"?[`month:${d.key}-12`]:[]])}function Tt(e,d,a){let i=[];try{i=ae(JSON.parse(window.records.getItem(Ee)||"[]"))}catch{}let t=!1;function n(){let o=e.querySelector(".recap-invitation"),u=d.currentView()==="dash"||d.currentView()==="lib";if(e.documentElement.dataset.recapInvitations==="off"||!u||e.body.classList.contains("focus")||e.querySelector("dialog[open]")){o&&(o.hidden=!0);return}let s=St(d.monthlyShareSnapshot(),i);if(!s){o?.remove();return}if(o?.dataset.periodId===s.id){o.hidden=!1;return}o?.remove(),o=e.createElement("section"),o.className="card recap-invitation",o.dataset.periodId=s.id,o.setAttribute("aria-label","Convite para retrospectiva");let p=e.createElement("p");p.textContent=`Quer ver a retrospectiva ${s.period==="year"?"do ano":"do m\xEAs"} de ${s.label}?`;let c=e.createElement("div"),l=e.createElement("button"),r=e.createElement("button"),m=e.createElement("output");m.setAttribute("role","status"),l.type=r.type="button",l.innerHTML=z.share+" Ver retrospectiva",l.dataset.recapInvitation="open",r.textContent="Agora n\xE3o",r.dataset.recapInvitation="dismiss";async function g(){if(t)return!1;t=!0,l.disabled=r.disabled=!0;let x=$t(i,s);try{return await window.records.setItemAsync(Ee,JSON.stringify(x)),i=x,!0}catch{return m.textContent="N\xE3o foi poss\xEDvel salvar sua escolha. Tente novamente.",!1}finally{t=!1,l.disabled=r.disabled=!1}}l.onclick=async()=>{await g()&&(a(e.querySelector("[data-reading-recap],[data-overview-customize]"),s),o.remove())},r.onclick=async()=>{await g()&&(o.remove(),e.querySelector("[data-reading-recap],[data-overview-customize]")?.focus({preventScroll:!0}))},c.append(l,r),o.append(p,c,m),e.querySelector("#pg").prepend(o)}e.addEventListener("readtrack:render",n),e.defaultView.addEventListener("readtrack-workspace",n),e.addEventListener("close",()=>queueMicrotask(n),!0),e.addEventListener("visibilitychange",()=>{e.hidden||n()}),e.defaultView.setInterval(n,6e4),n()}var Dt="readtrack.share.v1";function Ct(e,d){let a=null;e.addEventListener("click",t=>{let n=t.target.closest("[data-reading-recap]");if(n){let o=n.closest("details");o&&(o.open=!1),i(o?.querySelector("summary")||n)}}),Tt(e,d,i);function i(t,n){if(a?.open)return;let o={};try{o=JSON.parse(window.records.getItem(Dt)||"{}")}catch{}let u=e.createElement("dialog");a=u,u.className="recap-dialog",u.setAttribute("aria-labelledby","recap-title"),u.innerHTML=`<header class="recap-dialog-heading"><div><p>PARA GUARDAR E COMPARTILHAR</p><h2 id="recap-title">Meu m\xEAs em leituras</h2></div><button type="button" data-recap-close aria-label="Fechar retrospectiva">${z.close}</button></header><div class="recap-body"><section class="recap-controls" aria-label="Personalizar retrospectiva"><label for="recap-period">Retrospectiva<select id="recap-period"><option value="month">Do m\xEAs</option><option value="year">Do ano</option></select></label><label id="recap-month-label" for="recap-month">M\xEAs<input id="recap-month" type="month" required></label><label id="recap-year-label" for="recap-year" hidden>Ano<select id="recap-year"></select></label><div class="recap-selects"><label for="recap-format">Formato<select id="recap-format"><option value="story">Stories \xB7 9:16</option><option value="feed">Feed \xB7 4:5</option></select></label><label for="recap-look">Visual<select id="recap-look"><option value="theme">Do meu tema</option><option value="paper">Papel</option><option value="night">Noturno</option></select></label></div><details class="recap-customize"><summary>Personalizar</summary><label for="recap-name">Seu nome ou @ (opcional)<input id="recap-name" maxlength="32" autocomplete="off" placeholder="Como quer aparecer na imagem"></label><label class="recap-check"><input id="recap-covers" type="checkbox" checked> Mostrar capa da leitura em destaque</label></details><p class="recap-explanation">P\xE1ginas e tempo v\xEAm das sess\xF5es registradas no per\xEDodo. Livros conclu\xEDdos usam a data de t\xE9rmino. O ranking prioriza p\xE1ginas e tempo.</p><p class="recap-explanation">A imagem \xE9 gerada neste dispositivo. Confira a pr\xE9via antes de compartilhar.</p><button type="button" id="recap-caption">${z.copy} Copiar legenda</button><label id="recap-caption-fallback" hidden>Legenda pronta<textarea readonly aria-label="Legenda para copiar"></textarea></label><p id="recap-feedback" role="status"></p><dl class="sr-only" id="recap-accessible"></dl></section><section class="recap-preview-pane" aria-label="Pr\xE9via da imagem"><div class="recap-preview"><canvas role="img" aria-label="Retrospectiva mensal de leitura"></canvas></div><p class="recap-size">1080 \xD7 1920 \xB7 PNG</p></section></div><footer class="recap-actions"><span>Seu m\xEAs merece uma hist\xF3ria.</span><div><button type="button" id="recap-download">${z.download} Salvar imagem</button><button type="button" class="pri" id="recap-share">${z.share} Compartilhar</button></div></footer>`,e.body.append(u);let s=E=>u.querySelector(E),p=s("#recap-month"),c=s("#recap-period"),l=s("#recap-year"),r=s("#recap-format"),m=s("#recap-look"),g=s("#recap-name"),x=s("#recap-covers"),A=s("canvas"),T=s("#recap-feedback");p.value=Q(),p.max=p.value;let b=new Date,f=new Set([b.getFullYear(),b.getFullYear()-1,b.getFullYear()-2]),q=d.monthlyShareSnapshot();for(let E of[...q.sessions.map(M=>Number(M.startTime)),...q.books.map(M=>new Date(M.finishDate+"T12:00").getTime())]){let M=new Date(E).getFullYear();M>=1900&&M<=b.getFullYear()&&f.add(M)}for(let E of[...f].sort((M,j)=>j-M)){let M=e.createElement("option");M.value=E,M.textContent=E,l.append(M)}c.value=n?.period==="year"||!n&&o.period==="year"?"year":"month",n?.period==="month"&&(p.value=n.key),l.value=n?.period==="year"?n.key:String(b.getFullYear()),r.value=o.format==="feed"?"feed":"story",m.value=["paper","night"].includes(o.look)?o.look:"theme",x.checked=o.covers!==!1;let w=[s("#recap-download"),s("#recap-share"),s("#recap-caption")],C=0,D=null,I="",y=null,h=E=>{T.textContent=E},k=E=>w.forEach(M=>M.disabled=E);async function S(){let E=++C;D=null,k(!0),A.style.opacity=".35",u.setAttribute("aria-busy","true"),h("Preparando sua retrospectiva\u2026"),s("#recap-caption-fallback").hidden=!0;try{let M=c.value==="year";if(s("#recap-month-label").hidden=M,s("#recap-year-label").hidden=!M,s("#recap-title").textContent=M?"Meu ano em leituras":"Meu m\xEAs em leituras",s(".recap-actions>span").textContent=M?"Seu ano merece uma hist\xF3ria.":"Seu m\xEAs merece uma hist\xF3ria.",!M&&!p.checkValidity())throw Error("Escolha o m\xEAs atual ou um m\xEAs anterior.");y=M?se(d.monthlyShareSnapshot(),l.value):ne(d.monthlyShareSnapshot(),p.value);let j=getComputedStyle(e.documentElement),N=j.getPropertyValue("--highlight").trim(),B=He(m.value,N,{dark:j.colorScheme==="dark",background:j.getPropertyValue("--ground").trim()}),K=e.createElement("canvas"),J=await Ke(K,y,{branding:window.records.getItem("readtrack.shareBranding")==="true",format:r.value,palette:B,covers:x.checked,name:g.value.trim().slice(0,32)});if(E!==C||!u.isConnected)return;A.width=K.width,A.height=K.height,A.getContext("2d").drawImage(K,0,0),A.style.opacity="1",D=new File([J],`readtrack-${y.periodKey}-${r.value}.png`,{type:"image/png"}),I=Ye(y);let G=`${y.period==="year"?y.year:y.label+" de "+y.year}. ${Ve(y.pages)} p\xE1ginas, ${be(y.duration)} de leitura, ${y.bookCount} livros e ${y.articleCount} artigos. ${y.ranked.map(fe=>fe.title).join(". ")}`;A.setAttribute("aria-label",G),s(".recap-size").textContent=`1080 \xD7 ${r.value==="story"?"1920":"1350"} \xB7 PNG`;let Me=s("#recap-accessible");Me.replaceChildren();for(let[fe,Ht]of[["P\xE1ginas",y.pages],["Tempo",be(y.duration)],["Livros conclu\xEDdos",y.completedCount],["Dias com atividade",y.activeDays]]){let Pe=e.createElement("dt"),qe=e.createElement("dd");Pe.textContent=fe,qe.textContent=Ht,Me.append(Pe,qe)}window.records.setItem(Dt,JSON.stringify({period:c.value,format:r.value,look:m.value,covers:x.checked})),h(y.sessions||y.completedCount?"Sua imagem est\xE1 pronta.":"Este per\xEDodo ainda n\xE3o tem atividade registrada. Voc\xEA pode compartilhar o come\xE7o da sua jornada."),k(!1)}catch(M){E===C&&h(M.message||"N\xE3o foi poss\xEDvel preparar a imagem. Tente novamente.")}finally{E===C&&u.removeAttribute("aria-busy")}}s("#recap-download").onclick=()=>{D&&(W(D.name,D,"image/png"),h("Imagem salva. Agora voc\xEA pode public\xE1-la no Instagram ou em outra rede."))},s("#recap-share").onclick=async()=>{if(D)try{typeof navigator.canShare=="function"&&navigator.canShare({files:[D]})?(await navigator.share({files:[D],title:y.period==="year"?"Meu ano no ReadTrack":"Meu m\xEAs no ReadTrack"}),h("Imagem entregue ao compartilhamento do seu dispositivo.")):(W(D.name,D,"image/png"),h("A imagem foi salva. Abra sua rede social e selecione o arquivo para publicar."))}catch(E){E.name==="AbortError"?h("Compartilhamento cancelado. Sua imagem continua pronta."):h("N\xE3o foi poss\xEDvel compartilhar. Use Salvar imagem para baixar o PNG.")}},s("#recap-caption").onclick=async()=>{try{await navigator.clipboard.writeText(I),h("Legenda copiada. Voc\xEA pode ajustar o texto antes de publicar.")}catch{let E=s("#recap-caption-fallback");E.hidden=!1,E.querySelector("textarea").value=I,E.querySelector("textarea").focus(),E.querySelector("textarea").select(),h("Selecione e copie a legenda abaixo.")}};let P;g.oninput=()=>{clearTimeout(P),C++,D=null,k(!0),A.style.opacity=".35",P=setTimeout(S,200)};for(let E of[c,p,l,r,m,x])E.onchange=S;let v=()=>{m.value==="theme"&&S()};e.defaultView.addEventListener("readtrack-theme",v),s("[data-recap-close]").onclick=()=>u.close(),u.addEventListener("keydown",E=>{if(E.key!=="Tab")return;let M=[...u.querySelectorAll("button,input,select,textarea,summary")].filter(B=>!B.disabled&&B.getClientRects().length),j=M[0],N=M.at(-1);E.shiftKey&&e.activeElement===j?(E.preventDefault(),N.focus()):!E.shiftKey&&e.activeElement===N&&(E.preventDefault(),j.focus())}),u.addEventListener("close",()=>{C++,clearTimeout(P),e.defaultView.removeEventListener("readtrack-theme",v),u.remove(),a=null,t?.isConnected&&t.focus({preventScroll:!0})},{once:!0}),u.showModal(),S()}}$();function Et(e,d){let a=e.createElement("dialog");a.className="quick-goal-dialog",a.setAttribute("aria-labelledby","quick-goal-title"),a.innerHTML=`<form><div class="quick-goal-heading"><h2 id="quick-goal-title">Criar meta</h2><button type="button" data-dismiss aria-label="Fechar cria\xE7\xE3o de meta">${z.close}</button></div><label for="quick-goal-type">O que acompanhar<select id="quick-goal-type" required></select></label><label for="quick-goal-target">Quantidade<input id="quick-goal-target" type="number" required min="1" max="1000000" step="1" value="20"></label><div class="quick-goal-presets" role="group" aria-label="Sugest\xF5es de p\xE1ginas"><button type="button" data-value="20" aria-pressed="true">20 p\xE1ginas</button><button type="button" data-value="25" aria-pressed="false">25 p\xE1ginas</button></div><p class="quick-goal-hint">A meta se repete a cada dia. O progresso \xE9 acompanhado automaticamente.</p><p class="quick-goal-error" role="alert"></p><div class="quick-goal-actions"><button type="button" data-dismiss>Cancelar</button><button type="submit" class="pri">Criar meta</button></div></form>`,e.body.append(a);let i=a.querySelector("form"),t=a.querySelector("select"),n=a.querySelector("input"),o=a.querySelector(".quick-goal-presets"),u=a.querySelector(".quick-goal-error"),s={pagesDay:20,minDay:25,hoursWeek:5,booksMonth:1,booksYear:12},p=!1;for(let[l,r]of d.goalTypes()){let m=e.createElement("option");m.value=l,m.textContent=r,t.append(m)}function c(l){l&&(n.value=s[t.value]),n.min=t.value==="hoursWeek"?".5":"1",n.step=t.value==="hoursWeek"?".5":"1",o.hidden=t.value!=="pagesDay",o.querySelectorAll("button").forEach(m=>m.setAttribute("aria-pressed",String(+m.dataset.value==+n.value)));let r={pagesDay:"a cada dia",minDay:"a cada dia",hoursWeek:"a cada semana",booksMonth:"a cada m\xEAs",booksYear:"a cada ano"}[t.value];a.querySelector(".quick-goal-hint").textContent=`A meta se repete ${r}. O progresso \xE9 acompanhado automaticamente.`,u.textContent=""}e.addEventListener("click",l=>{l.target.closest("[data-quick-goal]")&&(e.querySelector("dialog[open]")||(i.reset(),c(!0),a.showModal(),n.focus(),n.select()))}),t.addEventListener("change",()=>c(!0)),n.addEventListener("input",()=>c(!1)),a.addEventListener("click",l=>{if(p)return;l.target.closest("[data-dismiss]")&&a.close();let r=l.target.closest("[data-value]");r&&(n.value=r.dataset.value,c(!1),n.focus())}),a.addEventListener("cancel",l=>{p&&l.preventDefault()}),a.addEventListener("close",()=>e.querySelector("[data-quick-goal]")?.focus({preventScroll:!0})),a.addEventListener("keydown",l=>{if(l.key!=="Tab")return;let r=[...a.querySelectorAll("button,input,select")].filter(x=>!x.disabled&&x.getClientRects().length),m=r[0],g=r.at(-1);l.shiftKey&&e.activeElement===m?(l.preventDefault(),g.focus()):!l.shiftKey&&e.activeElement===g&&(l.preventDefault(),m.focus())}),i.addEventListener("submit",async l=>{if(l.preventDefault(),!(p||!i.reportValidity())){p=!0,u.textContent="",i.setAttribute("aria-busy","true"),i.querySelectorAll("button,input,select").forEach(r=>r.disabled=!0);try{await d.createQuickGoal(t.value,+n.value),a.close()}catch{u.textContent="N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente."}finally{p=!1,i.setAttribute("aria-busy","false"),i.querySelectorAll("button,input,select").forEach(r=>r.disabled=!1)}}})}$();var At="readtrack.onboarding.v1",re=[{title:"Seu espa\xE7o de leitura",text:"Bem-vindo ao ReadTrack. Conhe\xE7a seu espa\xE7o em uma apresenta\xE7\xE3o r\xE1pida. Voc\xEA pode pular agora e voltar pelas Configura\xE7\xF5es.",view:"dash"},{title:"Vis\xE3o geral",text:"Retome a \xFAltima leitura e acompanhe seu progresso. Calend\xE1rio e metas ficam juntos para mostrar o ritmo da sua semana.",view:"dash",target:'[data-nav="dash"]'},{title:"Biblioteca",text:"Re\xFAna livros e artigos. Ao cadastrar uma leitura, voc\xEA pode vincular o PDF e preencher os dados dispon\xEDveis no documento.",view:"lib",target:'[data-nav="lib"]'},{title:"Sess\xF5es e Pomodoro",text:"Escolha uma leitura, ajuste o tempo de foco e as pausas. O cron\xF4metro s\xF3 come\xE7a quando voc\xEA iniciar a sess\xE3o.",view:"read",target:'[data-nav="read"]'},{title:"Leitor de PDF",text:"Abra um PDF vinculado \xE0 sua leitura para destacar, comentar e retomar a p\xE1gina em que parou. A pesquisa, o sum\xE1rio e o modo foco ficam no leitor.",view:"lib",target:"#pg"},{title:"Estat\xEDsticas",text:"Veja p\xE1ginas lidas, tempo de estudo e evolu\xE7\xE3o. Cada sess\xE3o registrada ajuda a formar uma vis\xE3o mais clara dos seus h\xE1bitos.",view:"stats",target:'[data-nav="stats"]'},{title:"Hist\xF3rico",text:"Consulte os dias de estudo e suas sess\xF5es. Destaques e coment\xE1rios pertencem a cada livro e ficam no hist\xF3rico da pr\xF3pria leitura.",view:"hist",target:'[data-nav="hist"]'},{title:"Configura\xE7\xF5es",text:"Escolha tema, cores, posi\xE7\xE3o do menu e intensidade das anima\xE7\xF5es. Aqui tamb\xE9m ficam backup, privacidade, contato e esta apresenta\xE7\xE3o.",view:"set",target:'[data-nav="set"]'}];function zt(e,d,a){let i=e.defaultView,t=e.createElement("dialog");t.className="welcome-tour",t.setAttribute("aria-labelledby","tour-title"),t.setAttribute("aria-describedby","tour-description"),t.innerHTML=`<div class="tour-spotlight" aria-hidden="true" hidden></div><section class="tour-card"><div class="tour-top"><span class="tour-count"></span><button type="button" data-tour="skip">Pular</button></div><div class="tour-symbol" aria-hidden="true">${z.book}</div><h2 id="tour-title"></h2><p id="tour-description" aria-live="polite" aria-atomic="true"></p><div class="tour-actions"><button type="button" data-tour="back">Voltar</button><button type="button" class="pri" data-tour="next">Conhecer o ReadTrack</button></div></section>`,e.body.append(t);let n=t.querySelector(".tour-card"),o=t.querySelector(".tour-spotlight"),u=t.querySelector('[data-tour="next"]'),s=t.querySelector('[data-tour="back"]'),p=0,c="dash",l=null,r=!1;function m(){if(!t.open)return;let T=re[p],f=(T.target&&e.querySelector(T.target))?.getBoundingClientRect(),q=f&&f.width>0&&f.height>0&&f.top<i.innerHeight&&f.bottom>0,w=p>0&&q&&i.innerWidth>700;if(o.hidden=!w,w&&Object.assign(o.style,{left:Math.max(8,f.left-4)+"px",top:Math.max(8,f.top-4)+"px",width:Math.min(f.width+8,i.innerWidth-Math.max(8,f.left-4)-8)+"px",height:Math.min(f.height+8,i.innerHeight-Math.max(8,f.top-4)-8)+"px"}),n.style.left="",n.style.top="",p>0&&i.innerWidth>700){let C=n.offsetWidth,D=n.offsetHeight,I=q&&f.width<300?f.right+24:(i.innerWidth-C)/2,y=q&&f.width<300?f.top:(i.innerHeight-D)/2;n.style.left=Math.max(16,Math.min(I,i.innerWidth-C-16))+"px",n.style.top=Math.max(16,Math.min(y,i.innerHeight-D-16))+"px"}}function g(){let T=re[p];a.navigate(T.view),t.querySelector(".tour-count").textContent=p===0?"Um novo cap\xEDtulo":`${p} de ${re.length-1}`,t.querySelector("#tour-title").textContent=T.title,t.querySelector("#tour-description").textContent=T.text,t.querySelector(".tour-symbol").hidden=p!==0,s.hidden=p===0,u.textContent=p===0?"Conhecer o ReadTrack":p===re.length-1?"Come\xE7ar a usar":"Pr\xF3ximo",t.classList.toggle("tour-welcome",p===0),m(),u.focus({preventScroll:!0})}function x(T){t.open||e.querySelector("dialog[open]")||(l=T||null,c=a.currentView(),p=0,t.showModal(),g())}async function A(){if(!r){r=!0;try{await d.setItemAsync(At,"done")}catch{let T=e.createElement("p");T.className="tour-notice",T.setAttribute("role","status"),T.textContent="A apresenta\xE7\xE3o foi fechada, mas n\xE3o foi poss\xEDvel salvar essa prefer\xEAncia. Ela poder\xE1 aparecer novamente.",e.body.append(T),i.setTimeout(()=>T.remove(),8e3)}t.close(),a.navigate(c),(l?.isConnected?l:e.querySelector('#nv [aria-current="page"]'))?.focus({preventScroll:!0}),r=!1}}if(t.addEventListener("keydown",T=>{if(T.key!=="Tab")return;let b=[...t.querySelectorAll("button:not(:disabled)")].filter(w=>w.getClientRects().length),f=b[0],q=b[b.length-1];T.shiftKey&&(e.activeElement===f||!t.contains(e.activeElement))?(T.preventDefault(),q.focus()):!T.shiftKey&&(e.activeElement===q||!t.contains(e.activeElement))&&(T.preventDefault(),f.focus())}),t.addEventListener("cancel",T=>{T.preventDefault(),A()}),t.addEventListener("click",T=>{let b=T.target.closest("[data-tour]")?.dataset.tour;b==="skip"&&A(),b==="back"&&p>0&&(p--,g()),b==="next"&&(p===re.length-1?A():(p++,g()))}),e.addEventListener("click",T=>{let b=T.target.closest("[data-onboarding]");b&&x(b)}),i.addEventListener("resize",m),!d.getItem(At)){let T;try{T=JSON.parse(d.getItem("readtrack_v1")||"{}")}catch{return}["books","articles","sessions","goals"].some(f=>T[f]?.length)||d.getItem("readtrack_timer")||x()}}$();function Ae(e){let d=!!e.querySelector("#reader"),a=e.createElement("dialog");a.className="command-dialog",a.setAttribute("aria-label","Buscar a\xE7\xF5es"),a.innerHTML='<label for="command-query">Buscar a\xE7\xF5es</label><input id="command-query" type="search" autocomplete="off"><div class="command-list"></div>',e.body.append(a);let i=a.querySelector("input"),t=a.querySelector(".command-list");function n(){return d?[["Abrir PDF","#open"],["Pesquisar no PDF","#find-open"],["Configura\xE7\xF5es do leitor","#reader-settings"],["Vis\xE3o geral do ReadTrack","#dashboard"],["Destaques","#highlights-tab"],["Sum\xE1rio",'[data-reader-tool="Sum\xE1rio"]'],["Marcadores",'[data-reader-tool="Marcadores"]'],["Alternar modo foco","#reader-focus"]].map(([p,c])=>[p,e.querySelector(c)]):[...e.querySelectorAll("#nv [data-nav]")].map(p=>[p.title,p])}function o(){let s=p=>p.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();t.replaceChildren();for(let[p,c]of n()){if(!c||!s(p).includes(s(i.value.trim())))continue;let l=e.createElement("button");l.textContent=p,l.onclick=()=>{a.close(),c.click()},t.append(l)}t.childElementCount||(t.textContent="Nenhuma a\xE7\xE3o encontrada.")}function u(){e.querySelector("dialog[open]")||(i.value="",o(),a.showModal(),i.focus())}i.oninput=o,i.onkeydown=s=>{s.key==="Enter"&&(s.preventDefault(),t.querySelector("button")?.click())},a.onclick=s=>{if(s.target===a&&!i.contains(s.target)){let p=a.getBoundingClientRect();(s.clientX<p.left||s.clientX>p.right||s.clientY<p.top||s.clientY>p.bottom)&&a.close()}},e.addEventListener("click",s=>{s.target.closest("[data-command]")&&u()}),e.addEventListener("keydown",s=>{(s.ctrlKey||s.metaKey)&&s.key.toLowerCase()==="k"&&(s.preventDefault(),u())})}$();function Mt(e){let d=e.querySelector("#nv"),a=e.querySelector("#drawer-toggle");function i(t,n=!1){d.classList.toggle("drawer-open",t),a.setAttribute("aria-expanded",String(t)),t?d.querySelector("[aria-current], a")?.focus():n&&a.focus()}a.onclick=()=>i(!d.classList.contains("drawer-open")),e.addEventListener("keydown",t=>{t.key==="Escape"&&d.classList.contains("drawer-open")&&i(!1,!0)}),e.addEventListener("click",t=>{d.classList.contains("drawer-open")&&!a.contains(t.target)&&i(!1,!0)})}var Vt=Le(Pt());var ze=`* {
  box-sizing: border-box;
}
:root {
  color-scheme: dark;
  font-family: Inter, "Segoe UI", Arial, sans-serif;
  color: #e3e5ea;
  background: #15171b;
  --edge: #303237;
  --muted: #a4a7ae;
  --accent: #e5a481;
}
body {
  margin: 0;
  height: 100dvh;
  display: flex;
  flex-direction: column;
}
button,
input {
  font: inherit;
}
button {
  cursor: pointer;
  border: 0;
  color: inherit;
  background: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border-radius: 6px;
}
button:hover {
  background: #36383c;
}
button:disabled {
  opacity: 0.32;
  cursor: default;
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
i,
.logo {
  display: inline-flex;
  flex: none;
}
svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
header,
.toolbar,
footer {
  display: flex;
  align-items: center;
  flex: none;
  border-bottom: 1px solid var(--edge);
}
header {
  height: 70px;
  background: #191b1f;
  padding: 0 29px;
  gap: 18px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.8px;
}
.brand strong {
  font-weight: 400;
  color: #b7b6b2;
}
.logo {
  margin-right: 6px;
  color: #e7af8f;
}
.logo svg {
  width: 30px;
  height: 30px;
  stroke-width: 1.9;
}
.brandline,
.divider {
  height: 19px;
  width: 1px;
  background: #414246;
}
.product {
  color: var(--muted);
  font-size: 14px;
}
#open {
  margin-left: auto;
  background: #e7b090;
  color: #25201d;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 16px;
}
#open:hover {
  background: #f2c2a6;
}
.toolbar {
  height: 54px;
  gap: 12px;
  background: #212327;
  padding: 0 25px;
  font-size: 14px;
  position: relative;
  justify-content: space-between;
}
.filename {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  max-width: 33%;
}
.filename i {
  color: #b9bac1;
}
.filename span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.controls {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #c5c6cb;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-variant-numeric: tabular-nums;
}
.controls button,
#close {
  width: 28px;
  height: 29px;
}
.controls .divider {
  margin: 0 7px;
}
.controls input {
  background: #2d3035;
  border: 1px solid #46494f;
  width: 39px;
  height: 28px;
  border-radius: 4px;
  text-align: center;
  color: white;
}
.slash {
  color: #80838c;
}
#zoom {
  min-width: 41px;
  text-align: center;
}
#toggle {
  font-size: 13px;
  background: #34302e;
  color: #ebba9c;
  border: 1px solid #53443d;
  padding: 6px 10px;
}
#toggle[aria-expanded="false"] {
  background: transparent;
  color: var(--muted);
  border-color: var(--edge);
}
main {
  display: flex;
  min-height: 0;
  flex: 1;
  position: relative;
}
#reader {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 34px 28px;
  background: #15171a;
  scrollbar-color: #4a4c50 #191b1d;
}
.paper {
  margin: 0 auto;
  position: relative;
  background: #f7f4eb;
  box-shadow: 0 4px 16px #0004;
}
.hiddenCanvasElement {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}
.paper canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.marks,
.textLayer {
  position: absolute;
  inset: 0;
}
.marks {
  pointer-events: none;
  mix-blend-mode: multiply;
}
.marks b {
  position: absolute;
  opacity: 0.58;
}
.textLayer {
  overflow: clip;
  text-align: initial;
  line-height: 1;
  text-size-adjust: none;
  forced-color-adjust: none;
  transform-origin: 0 0;
  caret-color: transparent;
}
.textLayer :is(span, br) {
  color: transparent;
  position: absolute;
  white-space: pre;
  cursor: text;
  transform-origin: 0 0;
}
.textLayer span.markedContent {
  top: 0;
  height: 0;
}
.textLayer ::selection {
  background: #6b92c966;
}
aside {
  width: 285px;
  background: #1c1e22;
  border-left: 1px solid var(--edge);
  display: flex;
  flex-direction: column;
}
aside[hidden],
[hidden] {
  display: none ;
}
.asidehead {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 21px 20px 18px;
}
.asidehead > i {
  color: var(--accent);
}
h1 {
  font-size: 17px;
  margin: 0;
  font-weight: 600;
}
.asidehead #count {
  font: 12px monospace;
  background: #303237;
  padding: 2px 6px;
  border-radius: 4px;
  color: #bbb;
}
#close {
  margin-left: auto;
  color: #95989f;
}
.pick {
  margin: 0 20px;
  padding: 0 0 19px;
  border-bottom: 1px solid var(--edge);
}
.pick p {
  font-size: 13px;
  color: #aaadb5;
  margin: 0 0 12px;
}
#colors {
  display: flex;
  gap: 11px;
}
#colors button {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--color);
  border: 4px solid #1c1e22;
  outline: 1px solid transparent;
  color: #292929;
}
#colors button[aria-pressed="true"] {
  outline-color: var(--color);
}
#colors svg {
  width: 13px;
  height: 13px;
  stroke-width: 2.4;
}
#notes {
  overflow: auto;
  padding: 0 20px;
  flex: 1;
}
.empty {
  text-align: center;
  margin: 65px 0 20px;
}
.empty i {
  background: #272a2e;
  padding: 13px;
  color: #91959b;
  border-radius: 12px;
}
.empty h2 {
  font-size: 15px;
  margin: 16px 0 8px;
  font-weight: 500;
}
.empty p {
  color: #a4a7af;
  font-size: 13px;
  line-height: 1.6;
  margin: 0 auto;
  max-width: 212px;
}
.note {
  display: block;
  text-align: left;
  width: 100%;
  margin-top: 16px;
  border: 1px solid var(--edge);
  border-left: 3px solid var(--color);
  padding: 12px;
  font-size: 14px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.note small {
  display: block;
  color: #adb0b6;
  margin-bottom: 6px;
}
.local,
footer {
  color: #9b9fa7;
  font-size: 12px;
}
.local {
  display: flex;
  align-items: center;
  gap: 8px;
  border-top: 1px solid var(--edge);
  padding: 15px 20px;
}
.local svg,
footer svg {
  width: 14px;
  height: 14px;
}
footer {
  background: #1c1e22;
  border-top: 1px solid var(--edge);
  height: 31px;
  padding: 0 22px;
  justify-content: space-between;
  gap: 16px;
}
footer > span {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
#footname {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#position {
  white-space: nowrap;
}
#message {
  position: fixed;
  bottom: 45px;
  left: 50%;
  transform: translateX(-50%);
  background: #36383d;
  padding: 10px 18px;
  border-radius: 8px;
  box-shadow: 0 4px 20px #0006;
  font-size: 14px;
}
@media (max-width: 850px) {
  aside {
    width: 246px;
  }
  .filename {
    max-width: 25%;
  }
  #reader {
    padding: 23px 15px;
  }
}
@media (max-width: 680px) {
  header {
    height: 57px;
    padding: 0 14px;
    gap: 10px;
  }
  .product,
  .brandline,
  .filename,
  #toggle span {
    display: none;
  }
  .toolbar {
    padding: 0 12px;
  }
  .controls {
    position: static;
    transform: none;
  }
  .toolbar #toggle {
    margin-left: auto;
  }
  aside {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 2;
    box-shadow: -5px 0 22px #0005;
  }
  .brand {
    font-size: 18px;
  }
  #reader {
    padding: 18px 10px;
  }
  footer {
    padding: 0 10px;
  }
}
.tools,
.pickhead,
.edithead,
.editactions {
  display: flex;
  align-items: center;
  gap: 8px;
}
#marker,
#visibility,
#dismiss {
  width: 32px;
  height: 32px;
  color: var(--muted);
}
#marker[aria-pressed="true"] {
  color: var(--accent);
  background: #34302e;
  box-shadow: inset 0 -2px var(--accent);
}
.pickhead {
  justify-content: space-between;
  margin-bottom: 8px;
}
.pickhead p {
  margin: 0;
}
#visibility[aria-pressed="false"] {
  opacity: 0.52;
}
.hide-marks .marks {
  visibility: hidden;
}
.comment-preview {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 8px;
  color: var(--muted);
  font-size: 13px;
  white-space: pre-wrap;
}
dialog {
  background: #202226;
  color: inherit;
  border: 1px solid #414348;
  border-radius: 12px;
  padding: 20px;
  width: min(396px, calc(100% - 26px));
  max-height: 85dvh;
  box-shadow: 0 16px 65px #0006;
}
dialog::backdrop {
  background: #090a0c70;
}
.edithead {
  justify-content: space-between;
}
.edithead h2 {
  font-size: 18px;
  margin: 0;
}
dialog blockquote {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 23dvh;
  overflow: auto;
  margin: 16px 0 5px;
  padding: 0 12px;
  border-left: 3px solid;
  font:
    17px/1.5 Georgia,
    serif;
}
#source {
  margin: 0 0 20px 15px;
  color: var(--muted);
  font-size: 12px;
  overflow-wrap: anywhere;
}
dialog label {
  font-size: 14px;
}
dialog textarea {
  display: block;
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  color: inherit;
  background: #17191d;
  border: 1px solid #4c4e53;
  border-radius: 6px;
  padding: 10px;
  margin-top: 7px;
  resize: vertical;
  width: 100%;
}
#feedback {
  font-size: 13px;
  color: var(--accent);
  margin: 8px 0;
}
#feedback:empty {
  display: none;
}
.editactions {
  margin-top: 16px;
}
.editactions button {
  font-size: 13px;
  padding: 8px;
}
#remove {
  color: #e5aca1;
}
#save {
  margin-left: auto;
  background: #e7b090;
  color: #25201d;
  padding-inline: 16px;
}
@media (max-width: 430px) {
  .toolbar {
    gap: 4px;
    padding-inline: 8px;
  }
  .controls {
    gap: 3px;
  }
  .controls .divider {
    margin: 0 3px;
  }
  .tools {
    gap: 3px;
  }
}
@media (max-width: 350px) {
  .controls button {
    width: 24px;
  }
  .controls input {
    width: 29px;
  }
}
#more-wrap {
  position: relative;
}
#more {
  letter-spacing: 2px;
  min-width: 36px;
  height: 32px;
  font-weight: bold;
  color: var(--muted);
}
#options {
  position: absolute;
  right: 0;
  top: 100%;
  width: 238px;
  z-index: 6;
  background: #24262b;
  border: 1px solid #44474b;
  border-radius: 8px;
  box-shadow: 0 10px 26px #0006;
  padding: 12px;
  max-height: calc(100dvh - 135px);
  overflow: auto;
}
#options label {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 3px;
}
#options select {
  width: 100%;
  background: #303239;
  border: 1px solid var(--edge);
  border-radius: 4px;
  padding: 6px;
  color: inherit;
  margin-bottom: 8px;
}
#options > button {
  padding: 7px 6px;
  width: 100%;
  justify-content: flex-start;
}
#options hr {
  border: 0;
  border-top: 1px solid #414348;
  margin: 6px 0;
}
.zoomrow,
.zoomrow > div,
.trackhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.zoomrow {
  padding-left: 6px;
}
.zoomrow button {
  width: 32px;
  height: 32px;
}
#tracker {
  width: 96vw;
  max-width: 1400px;
  height: 94dvh;
  max-height: 94dvh;
  padding: 0;
}
#tracker[open] {
  display: flex;
  flex-direction: column;
}
.trackhead {
  padding: 8px 16px;
  background: #222429;
}
.trackhead button {
  padding: 7px 10px;
  background: #37393c;
}
iframe {
  width: 100%;
  flex: 1;
  border: 0;
  background: #15171b;
}
.slot {
  margin: 0 auto 18px;
  background: #353639;
  position: relative;
}
.slot:last-child {
  margin-bottom: 0;
}
#elapsed {
  margin-left: auto;
}
:root {
  --accent: var(--rt-ac, #7c8cff);
  --muted: var(--rt-mu, #aaa);
  --edge: var(--rt-bd, #303238);
  background: var(--rt-bg, #101114);
  color: var(--rt-tx, #ddd);
}
header,
aside,
footer,
.trackhead,
dialog,
#options {
  background: var(--rt-card, #191b1f);
}
.toolbar,
#options select,
.controls input,
.empty i,
#count,
.trackhead button {
  background: var(--rt-card2, #23252a);
}
#reader,
dialog textarea {
  background: var(--rt-bg, #15171a);
}
.logo,
.asidehead > i,
#elapsed {
  color: var(--accent);
}
#open,
#save {
  background: var(--accent);
  color: #12141a;
}
#open:hover {
  background: color-mix(in srgb, var(--accent) 85%, white);
}
#toggle,
#marker[aria-pressed="true"] {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, var(--rt-card, #202226));
  border-color: color-mix(in srgb, var(--accent) 35%, var(--rt-card, #202226));
}
#colors button {
  border-color: var(--rt-card, #191b1f);
}
.note-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.note-controls select {
  color: inherit;
  background: var(--rt-card2, #23252a);
  border: 1px solid var(--edge);
  border-radius: 5px;
  padding: 4px;
}
#elapsed {
  font-size: 12px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
#quick-actions {
  position: fixed;
  z-index: 10;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid var(--edge);
  color: var(--rt-tx, #ddd);
  background: var(--rt-card2, #26282d);
  box-shadow: 0 4px 16px #0005;
}
.quick-buttons,
.quick-colors {
  display: flex;
  gap: 1px;
}
.quick-buttons button,
.quick-colors button {
  width: 32px;
  height: 32px;
  padding: 0;
}
.quick-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--note-color);
  color: #252525;
}
.quick-dot svg {
  width: 13px;
  height: 13px;
}
#quick-delete:hover {
  color: #ef9a91;
}
#quick-actions form {
  padding: 6px;
  display: grid;
  gap: 8px;
  width: min(238px, calc(100vw - 30px));
}
#quick-actions label {
  font-size: 13px;
}
#quick-actions textarea {
  width: 100%;
  box-sizing: border-box;
  resize: none;
  font: inherit;
  font-size: 14px;
  background: var(--rt-bg, #181a1e);
  color: inherit;
  border: 1px solid var(--edge);
  border-radius: 4px;
  padding: 7px;
}
#quick-actions form button {
  justify-self: end;
  font-size: 13px;
  padding: 4px 10px;
  color: var(--accent);
}
#tracker[open]{inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0}
.intro{margin:12vh auto;padding:36px;max-width:550px}.intro h2{font:34px Georgia,serif;margin:16px 0}.intro p{color:var(--muted);line-height:1.7}.intro button,#study-tools button,#results button{padding:8px;border:1px solid var(--edge)}.night .paper canvas{filter:invert(.92) hue-rotate(180deg)}#study-dialog{width:min(540px,96vw)}#study-tools,#results{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0}#results p,#results textarea{width:100%;white-space:pre-wrap}i,.logo,.empty i{background:transparent}#quick-actions svg{background:transparent}.trackhead:has(#back[hidden]){display:none}
#reminder{font-size:12px;color:var(--muted)}.tools #open{font-size:13px;padding:6px 9px;background:transparent;color:inherit}.quick-buttons button,.logo,.empty i{background:transparent}
@media(max-width:550px){.tools #open{font-size:0;gap:0}.controls{gap:1px}}
#nav-wrap{position:relative}#nav-popup{position:absolute;right:0;top:100%;min-width:155px;z-index:6;background:var(--rt-card,#202226);border:1px solid var(--edge);border-radius:7px;padding:5px}#nav-popup button{display:block;width:100%;text-align:left;padding:8px}
#comment-tip{position:fixed;z-index:7;pointer-events:none;background:color-mix(in srgb,var(--annotation) 15%,var(--rt-card,#202226));border:1px solid color-mix(in srgb,var(--annotation) 52%,transparent);border-left:3px solid var(--annotation);padding:8px 12px;border-radius:6px;max-width:min(290px,90vw);max-height:30vh;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}
#pdf-settings label,#pdf-settings select{display:block;margin:6px 0}#file-exports button{padding:8px}

/* Dashboard components */

      :root {
        --bg: #080808;
        --card: #111;
        --card2: #171717;
        --tx: #ececec;
        --mu: #8a8a8a;
        --bd: #1f1f1f;
        --ac: #7c8cff;
        --ac2: color-mix(in srgb, var(--ac) 14%, var(--card));
        color-scheme: dark;
        box-sizing: border-box;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }
      #pg > h2 {
        display: none;
      }
      #hd {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
      }
      .ht {
        font-size: 20px;
      }
      .clk {
        font-size: 26px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.02em;
      }
      .ringw {
        position: relative;
        width: min(70vw, 260px);
        margin: 10px auto;
      }
      .ringw svg {
        display: block;
        width: 100%;
      }
      .ringi {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
      .ringw .big {
        font-size: 48px;
      }
      .fc .ringw {
        width: min(80vw, 340px);
      }
      .fc .ringw .big {
        font-size: 64px;
      }
      body.focus nav {
        display: none;
      }
      body.focus main {
        max-width: 640px;
        margin: 0 auto;
      }
      .sw {
        animation: fi 0.3s ease;
      }
      @keyframes fi {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .cal {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 4px;
        text-align: center;
      }
      .cd {
        aspect-ratio: 1;
        padding: 0;
        border-radius: 6px;
        background: var(--card2);
        transition: background 0.3s ease;
      }
      .l1 {
        background: color-mix(in srgb, var(--ac) 25%, var(--card));
      }
      .l2 {
        background: color-mix(in srgb, var(--ac) 45%, var(--card));
      }
      .l3 {
        background: color-mix(in srgb, var(--ac) 70%, var(--card));
      }
      .l4 {
        background: var(--ac);
        color: #000;
      }
      .cd.sel {
        outline: 2px solid var(--tx);
      }
      .sw1 {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        padding: 0;
        border: 2px solid var(--bd);
      }
      .sw1.on {
        border-color: var(--tx);
      }
      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none ;
          transition: none ;
        }
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        background: var(--bg);
        color: var(--tx);
        font:
          15px/1.5 system-ui,
          -apple-system,
          'Segoe UI',
          sans-serif;
      }
      .app {
        display: flex;
        min-height: 100vh;
      }
      nav {
        width: 210px;
        padding: 20px 12px;
        border-right: 1px solid var(--bd);
        position: sticky;
        top: 0;
        height: 100vh;
        flex-shrink: 0;
      }
      nav h1 {
        font-size: 18px;
        margin: 0 8px 16px;
      }
      nav a {
        display: block;
        padding: 8px 10px;
        border-radius: 8px;
        color: var(--mu);
        cursor: pointer;
        margin-bottom: 2px;
      }
      nav a.on {
        background: var(--ac2);
        color: var(--ac);
        font-weight: 600;
      }
      main {
        flex: 1;
        padding: 24px;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      #hd,
      #pg {
        width: 100%;
        max-width: 960px;
      }
      body.focus #hd,
      body.focus #pg {
        max-width: 640px;
      }
      h2 {
        margin: 0 0 16px;
        font-size: 22px;
      }
      h3 {
        margin: 20px 0 10px;
        font-size: 16px;
      }
      .card {
        background: var(--card);
        border: 1px solid var(--bd);
        border-radius: 12px;
        padding: 14px;
        min-width: 0;
        transition:
          background 0.25s ease,
          border-color 0.25s ease,
          transform 0.25s ease;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 10px;
        justify-content: center;
      }
      .bgrid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 12px;
        justify-content: center;
      }
      .k {
        font-size: 24px;
        font-weight: 700;
        overflow-wrap: break-word;
      }
      .mu {
        color: var(--mu);
        font-size: 13px;
        overflow-wrap: break-word;
      }
      .book {
        display: flex;
        gap: 12px;
      }
      .cov {
        width: 64px;
        height: 92px;
        border-radius: 6px;
        background: var(--ac2);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        font-size: 24px;
      }
      .cov img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .bi {
        flex: 1;
        min-width: 0;
      }
      .bar {
        height: 6px;
        background: var(--bd);
        border-radius: 3px;
        margin: 6px 0;
        overflow: hidden;
      }
      .bar i {
        display: block;
        height: 100%;
        background: var(--ac);
        transition: width 0.5s ease;
      }
      button,
      select,
      input,
      textarea {
        font: inherit;
        color: var(--tx);
        background: var(--card);
        border: 1px solid var(--bd);
        border-radius: 8px;
        padding: 6px 10px;
        transition:
          background 0.2s ease,
          border-color 0.2s ease,
          opacity 0.2s ease;
      }
      button {
        cursor: pointer;
      }
      button:hover {
        opacity: 0.85;
      }
      button.pri {
        background: var(--ac);
        border-color: var(--ac);
        color: #fff;
      }
      button.sm {
        padding: 3px 8px;
        font-size: 13px;
      }
      .row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 8px;
      }
      input.pg {
        width: 64px;
        padding: 2px 6px;
      }
      .c {
        text-align: center;
      }
      .big {
        font-size: 64px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .badge {
        display: inline-block;
        background: var(--ac2);
        color: var(--ac);
        border-radius: 20px;
        padding: 2px 12px;
        font-size: 13px;
      }
      .c .row {
        justify-content: center;
      }
      #modal {
        position: fixed;
        inset: 0;
        background: #0007;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 20;
      }
      #modal form {
        background: var(--card);
        border-radius: 12px;
        padding: 18px;
        width: 100%;
        max-width: 420px;
        max-height: 90vh;
        overflow: auto;
        display: grid;
        gap: 8px;
      }
      label {
        display: grid;
        gap: 2px;
        font-size: 13px;
        color: var(--mu);
      }
      label input,
      label select {
        width: 100%;
      }
      .hi {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 0;
        border-bottom: 1px solid var(--bd);
        flex-wrap: wrap;
      }
      textarea {
        width: 100%;
        height: 110px;
      }
      @media (max-width: 720px) {
        .app {
          display: block;
        }
        nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          width: auto;
          height: auto;
          display: flex;
          overflow-x: auto;
          padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
          border: 0;
          border-top: 1px solid var(--bd);
          background: var(--card);
          z-index: 10;
          top: auto;
        }
        nav h1 {
          display: none;
        }
        nav a {
          white-space: nowrap;
          margin: 0;
        }
        main {
          padding: 16px 14px 90px;
        }
        .big {
          font-size: 52px;
        }
      }

      /* mapa da semana */
      .wkh {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        flex-wrap: wrap;
      }
      .wkt {
        font-size: 20px;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--mu);
        flex: none;
      }
      .dot.strong {
        background: #4ade80;
      }
      .dot.normal {
        background: var(--ac);
      }
      .dot.low {
        background: #fbbf24;
      }
      .dot.weak {
        background: #f87171;
      }
      .wkg {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 6px;
        margin-top: 14px;
      }
      .wd {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 8px 2px;
        background: var(--card2);
        border-radius: 8px;
        font-size: 12px;
      }
      .wd:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .wd.today {
        border-color: var(--ac);
      }
      .wv {
        min-height: 18px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .wt {
        position: relative;
        width: 100%;
        max-width: 30px;
        height: 84px;
        background: color-mix(in srgb, var(--tx) 9%, var(--card2));
        border-radius: 5px;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
      }
      .wt i {
        display: block;
        width: 100%;
        background: var(--ac);
        border-radius: 3px 3px 0 0;
        transition: height 0.5s ease;
      }
      .wt em {
        position: absolute;
        left: 0;
        right: 0;
        border-top: 1px dashed var(--tx);
        opacity: 0.6;
      }
      .ws {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      .ws div {
        background: var(--card2);
        border-radius: 8px;
        padding: 8px 10px;
      }
      .ws b {
        display: block;
        font-size: 18px;
      }
      #tip {
        position: fixed;
        display: none;
        z-index: 30;
        max-width: 260px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--card2);
        color: var(--tx);
        border: 1px solid var(--bd);
        box-shadow: 0 8px 24px #0009;
        font-size: 12.5px;
        line-height: 1.4;
        white-space: pre-line;
        pointer-events: none;
      }
      h3[data-tip],
      b[data-tip],
      .wkt[data-tip] {
        cursor: help;
      }
      button:disabled {
        cursor: default;
        opacity: 0.45;
      }
      @media (hover: hover) {
        .hn {
          display: none;
        }
      }
      .tl {
        text-align: center;
      }
      .bst {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .bst .card:last-child .k {
        font-size: 20px;
        line-height: 1.3;
      }
      .book.full {
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 20px 14px;
      }
      .book.full .cov {
        width: 84px;
        height: 120px;
        font-size: 32px;
      }
      .book.full .bi {
        width: 100%;
        max-width: 560px;
        flex: none;
      }
      @media (max-width: 560px) {
        .bst {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      /* artigos */
      .arts {
        display: grid;
        gap: 14px;
        max-width: 760px;
        margin: 16px auto 0;
      }
      .art {
        display: grid;
        gap: 8px;
        padding: 18px 20px;
        background: var(--card);
        border: 1px solid var(--bd);
        border-left: 3px solid var(--ac);
        border-radius: 4px 12px 12px 4px;
      }
      .art[data-st='done'] {
        border-left-color: #4ade80;
      }
      .art[data-st='todo'],
      .art[data-st='paused'],
      .art[data-st='dropped'] {
        border-left-color: var(--mu);
      }
      .art-k {
        font-size: 12px;
        letter-spacing: 0.06em;
        color: var(--ac);
      }
      .art-t {
        margin: 0;
        font:
          700 22px/1.25 Georgia,
          'Times New Roman',
          serif;
      }
      .art-t a {
        cursor: pointer;
      }
      .art-t a:hover {
        color: var(--ac);
      }
      .art-s {
        margin: 0;
        font:
          15px/1.6 Georgia,
          'Times New Roman',
          serif;
        color: var(--mu);
      }
      .art-src {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
        justify-content: inherit;
        font-size: 12px;
        color: var(--mu);
      }
      .chip {
        padding: 2px 10px;
        border: 1px solid var(--bd);
        border-radius: 999px;
        background: var(--card2);
        color: var(--tx);
      }
      .art-f {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .art-f .bar {
        flex: 1;
        min-width: 120px;
        margin: 0;
      }
      .adet {
        max-width: 680px;
        margin: 0 auto;
        display: grid;
        gap: 12px;
        justify-items: center;
        padding: 28px 18px;
        border-top: 1px solid var(--bd);
        border-bottom: 1px solid var(--bd);
      }
      .adet .bar {
        width: 100%;
        margin: 0;
      }
      .art-h {
        margin: 0;
        font:
          700 32px/1.2 Georgia,
          'Times New Roman',
          serif;
        text-wrap: balance;
      }
      .art-sum {
        margin: 0;
        max-width: 60ch;
        text-align: left;
        font:
          17px/1.7 Georgia,
          'Times New Roman',
          serif;
      }
      .srcs {
        display: grid;
        gap: 6px;
        max-height: 150px;
        overflow: auto;
        padding: 8px 10px;
        border: 1px solid var(--bd);
        border-radius: 8px;
      }
      .srcs legend {
        font-size: 12px;
        color: var(--mu);
        padding: 0 4px;
      }
      .ck {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 8px;
      }
      .ck input {
        width: auto;
      }

      /* menu: \xEDcones, vers\xE3o compacta e vers\xE3o no topo */
      nav a {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .ic {
        font-size: 16px;
        line-height: 1;
        filter: grayscale(1);
        opacity: 0.75;
      }
      nav a.on .ic,
      nav a:hover .ic {
        filter: none;
        opacity: 1;
      }
      @media (min-width: 721px) {
        body.nm nav {
          width: 60px;
          padding: 16px 8px;
        }
        body.nm nav h1,
        body.nm nav .lb {
          display: none;
        }
        body.nm nav a {
          justify-content: center;
          padding: 10px 0;
        }
        body.nm .ic {
          font-size: 20px;
        }
        body.nt .app {
          flex-direction: column;
        }
        body.nt nav {
          width: auto;
          height: auto;
          position: sticky;
          top: 0;
          z-index: 10;
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 4px;
          padding: 8px 16px;
          border-right: 0;
          border-bottom: 1px solid var(--bd);
          background: var(--bg);
          overflow-x: auto;
        }
        body.nt nav h1 {
          margin: 0 12px 0 0;
          font-size: 16px;
          white-space: nowrap;
        }
        body.nt nav a {
          margin: 0;
          white-space: nowrap;
          padding: 6px 12px;
        }
      }
      @media (max-width: 720px) {
        nav a {
          flex-direction: column;
          gap: 2px;
          font-size: 11px;
          padding: 6px 10px;
        }
      }
      body.focus nav {
        display: none ;
      }
      /* abas da biblioteca */
      .tabs {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .tb {
        display: flex;
        align-items: center;
        gap: 6px;
        border-radius: 20px;
        padding: 5px 14px;
        background: none;
        color: var(--mu);
      }
      .tb span {
        font-size: 12px;
        opacity: 0.7;
      }
      .tb.on {
        background: var(--ac2);
        border-color: var(--ac);
        color: var(--ac);
        font-weight: 600;
      }
      /* navega\xE7\xE3o de semanas e linhas das configura\xE7\xF5es */
      .wkn {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .wkn button:disabled {
        opacity: 0.3;
        cursor: default;
      }
      .srow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid var(--bd);
      }
      .srow:last-child {
        border-bottom: 0;
      }
      .srow input[type='range'] {
        width: 160px;
        padding: 0;
      }
    .wkn{justify-content:space-between}.wkn [data-act="wn"]{margin-left:auto;order:5}.ws,.tl,.quote,.last{text-align:center}.last .book{max-width:360px;margin:auto}.last .cov{margin:auto}.ic:empty{display:none}.row:has(#resume-pdf){justify-content:center}.nav-icon{width:18px;height:18px;stroke:currentColor;stroke-width:1.5;fill:none;background:transparent}.last .book{display:flex;flex-direction:column;align-items:center}.last h3,.last .bi{text-align:center}.goal,.tl,.ws{text-align:center}.goals{text-align:center;margin:24px auto;max-width:840px}.goals .row{justify-content:center}.goals .card{border:1px solid var(--bd);box-shadow:none}

/* Online cover choices share the compact registration scale. */
.online-covers{display:grid;gap:8px;min-width:0}.online-cover-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.registration-body .online-cover-heading label{display:flex;align-items:center;gap:8px;font-size:14px}.online-cover-heading input[type=checkbox]{width:16px;min-width:16px;height:16px;flex:none;padding:0}.online-cover-heading button{display:inline-flex;align-items:center;gap:8px;padding:8px 12px}.online-cover-heading svg{width:16px;height:16px}.online-covers>small,.online-covers>[role=status]{font-size:12px;color:var(--secondary);margin:0}.online-covers>[role=status]:empty,.online-cover-results:empty{display:none}.online-cover-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:8px 0}.online-cover-card{display:grid;align-content:start;justify-items:center;gap:8px;min-width:0;padding:8px;border:1px solid transparent;border-radius:12px;background:transparent;text-align:center}.online-cover-card[aria-pressed=true]{border-color:var(--highlight);background:var(--surface)}.online-cover-card img{width:100%;max-width:88px;height:120px;object-fit:contain;border-radius:4px}.online-cover-card strong,.online-cover-card small{width:100%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:12px;line-height:1.4;overflow-wrap:anywhere}.online-cover-card small{color:var(--secondary)}.online-cover-card[hidden]{display:none}@media(max-width:400px){.online-cover-results{gap:8px}.online-cover-heading{gap:8px}.online-cover-card{padding:4px}.online-cover-card img{height:104px}}

/* Shared components */
body{font:400 var(--base)/1.5 var(--sans);color:var(--ink);background:var(--ground)}
button,input,select,textarea{font-family:inherit}
button,a[data-nav],input,select,textarea{transition:background-color var(--fast),color var(--fast),border-color var(--fast)}
button,input,select,textarea{border-radius:8px}
:where(button,a,input,select,textarea,summary):focus-visible{outline:2px solid var(--brand);outline-offset:3px}
.card,dialog,#options,#nav-popup,#quick-actions{border:1px solid var(--rule);border-radius:var(--radius);box-shadow:none;background:var(--surface)}
.card{padding:24px;margin-block:16px}.grid,.bgrid,.row{gap:var(--unit)}
h1,h2,.ht{font:650 var(--xl)/1.15 var(--sans);letter-spacing:-.035em}
h3{font:600 var(--lg)/1.35 var(--sans);margin:24px 0 8px}.mu,.local,footer{color:var(--secondary);font-size:var(--xs)}
button.pri,#intro-open,#save{background:var(--highlight);color:var(--neutral);border:1px solid transparent}
button.pri:hover,#intro-open:hover,#save:hover{background:color-mix(in srgb,var(--highlight) 94%,var(--on-action))}
.lucide{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;background:transparent}
header,.toolbar,aside,footer,#nv,#reader{border-color:var(--rule)}header,aside,footer,#nv{background:var(--surface)}
header{height:72px;padding-inline:32px}.toolbar{background:var(--ground);height:56px}
.brand,.ht{color:var(--ink)}.logo,.asidehead>i,#nv a.on,.brand strong{color:var(--brand)}
#nv a{padding:8px 16px;gap:16px;border-radius:8px}#nv a.on{background:color-mix(in srgb,var(--brand) 10%,var(--ground))}
#hd{padding-bottom:16px;border-bottom:1px solid var(--rule);margin-bottom:24px}
#pg>h3:first-child{margin-top:0}.dot.strong,.dot.normal{background:var(--brand)}.dot.low,.dot.weak{background:var(--highlight)}
#pg .wk .ws,.last{padding-block:16px}.trackhead{background:var(--surface)}
#reader{background:var(--ground)}
.intro{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(200px,.9fr);align-items:center;gap:48px;max-width:960px;margin:clamp(32px,10vh,104px) auto;padding:clamp(24px,5vw,64px);border:1px solid var(--rule);border-radius:24px;background:var(--surface)}
.intro h2{font:600 clamp(32px,4.4vw,64px)/1.06 var(--sans);letter-spacing:-.055em;max-width:12ch;margin:0 0 24px;text-wrap:balance}
.intro p{font:400 var(--base)/1.6 var(--sans);color:var(--secondary);margin:0 0 32px;max-width:40ch}
#intro-open{display:inline-flex;padding:12px 24px;min-height:48px;font-size:var(--sm);font-weight:650;gap:8px}
.intro .reading-art{width:100%;height:auto;fill:none;stroke:none;color:var(--brand);overflow:visible}
#read-help,.product,.filename{font-size:var(--sm)}
#nav-popup:not([hidden]),#options:not([hidden]),#study-dialog[open]{animation:appear 180ms ease-out}
@keyframes appear{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:680px){header{height:56px;padding-inline:16px}.intro{gap:24px;margin:24px auto;padding:32px 24px;grid-template-columns:1fr}.intro .reading-art{grid-row:1;width:112px}.intro h2{font-size:32px;max-width:none;margin-bottom:16px}.intro p{margin-bottom:24px}.card{padding:16px}.toolbar{height:48px}#nv a{padding:8px}.ht{font-size:var(--lg)}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none;transition:none;scroll-behavior:auto}}
body.nt #nv { justify-content: safe center; }
.page-theme{display:flex;align-items:center;gap:4px;font-size:var(--xs);color:var(--secondary)}.page-theme select{font:inherit;padding:6px;color:var(--ink);background:var(--surface);border:1px solid var(--rule)}
#notes h2{font:600 var(--sm)/1.4 var(--sans);margin:20px 0 8px;color:var(--secondary)}
.note-list,.outline-list{list-style:none;padding:0;margin:0;width:100%}
.note-list li+li,.outline-list li+li{border-top:1px solid var(--rule)}
.note-list .note{margin:0;border:0;border-left:3px solid var(--color);border-radius:0;padding:8px 12px;text-align:left;background:transparent}
#results .outline-list button{width:100%;justify-content:space-between;text-align:left;border:0;border-radius:4px;min-height:40px}
.outline-list small{white-space:nowrap;color:var(--secondary)}.outline-list .outline-list{padding-left:16px;border-left:1px solid var(--rule)}
.note-list button:hover,#results .outline-list button:hover{background:var(--raised)}
#colors,.quick-colors{flex-wrap:wrap}.quick-colors{max-width:9rem}
@media(max-width:680px){.page-theme span{display:none}.page-theme select{max-width:60px}.toolbar .tools{gap:2px}}
header .filename{display:flex;max-width:calc(100% - 64px)}
header #dashboard{margin-inline-start:auto;width:44px;height:44px;color:var(--brand)}
header #dashboard svg{width:24px;height:24px}
.toolbar .tools{margin-inline-start:auto}
#pg .row,.bgrid,.grid{gap:12px}
#pg .last{margin-block:24px}
#pg button:not(.sw1):not(.wd):not(.cd){min-height:36px}
@media(prefers-reduced-motion:no-preference){
 #dashboard svg{transition:transform 180ms ease}
 #dashboard:hover svg,#dashboard:focus-visible svg{transform:translateY(-2px)}
 .book[data-act]{transition:transform 180ms ease,border-color 180ms ease}
 .book[data-act]:hover{transform:translateY(-2px);border-color:var(--brand)}
}
.reader-focus>.reader-header,.reader-focus aside,.reader-focus .toolbar .tools,.reader-focus footer>span:first-of-type:not(#reading-dates){display:none}
.reader-focus .toolbar{height:40px;justify-content:center}
.reader-focus .controls{position:static;transform:none}
#exit-reader-focus{color:var(--brand);padding:4px 8px}
#reading-dates{color:var(--secondary);white-space:normal}
footer:has(#reading-dates:not([hidden])){height:auto;min-height:32px;flex-wrap:wrap}
#pdf-settings label:has(input[type=checkbox]){display:flex;align-items:center;gap:8px;margin:12px 0}
#session-history .hi{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 0}
#session-history .hi button{margin-inline-start:12px;padding:6px 12px}
#session-history summary{padding-block:12px;cursor:pointer}
.session-layout,.focus #pg{max-width:920px;margin-inline:auto}.session-layout .row,.focus #pg .row{justify-content:center;gap:12px}.session-layout h2,.session-layout h3{text-align:center}
header #find-open{margin-left:auto;min-height:40px;min-width:40px}header #dashboard{margin-left:8px}
#find-bar:not([hidden]){display:flex;align-items:center;gap:8px;width:min(100%,640px);align-self:center;padding:8px 12px;background:var(--surface);border-bottom:1px solid var(--rule)}
#find-query{flex:1;min-width:0;font:inherit;border:0;background:transparent;color:var(--ink);padding:8px}#find-count{font-size:var(--xs);color:var(--secondary);max-width:32%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#find-bar button,#page-theme{min-width:32px;min-height:32px}
::highlight(pdf-find){background:#f7bd57;color:#171717}
@media(max-width:480px){.session-layout .row>button{flex:1 1 112px}#find-bar{gap:2px}#find-query{font-size:14px}}
.hex-control,#quick-actions .hex-control{display:flex;align-items:center;gap:4px;width:100%;margin-top:8px;padding:0}
.hex-control input{min-width:0;width:6.5rem;flex:1;padding:6px;border:1px solid var(--chosen,var(--rule));border-radius:6px;font:14px monospace;background:var(--surface);color:var(--ink)}
.hex-control button,#quick-actions .hex-control button{width:auto;padding:6px;font-size:12px}
.toolbar .controls{position:static;transform:none;margin-inline:auto}
.toolbar .tools{margin-inline-start:0}
.reader-zoom{display:flex;align-items:center;gap:4px;margin-inline-start:8px;padding-inline-start:8px;border-inline-start:1px solid var(--rule)}
.reader-zoom #zoom{min-width:5ch;text-align:center;font-variant-numeric:tabular-nums}
@media(max-width:760px){
 .toolbar:not(.reader-focus .toolbar){height:auto;flex-wrap:wrap;justify-content:center;padding-block:4px;gap:4px 12px}
 .toolbar .controls{margin-inline:0}
}

.reader-focus .toolbar,.reader-focus footer{display:none}
.reader-focus #reader{padding:0}
.reader-focus aside:not([hidden]){display:flex;position:absolute;right:8px;top:64px;bottom:8px;z-index:12;width:min(336px,94vw);border:1px solid var(--rule);border-radius:12px;overflow:auto}
#focus-dock{position:fixed;z-index:16;top:0;left:50%;transform:translateX(-50%);padding:8px 0}
#focus-tools{position:relative;display:flex;align-items:center;padding:4px;max-width:98vw;overflow:auto;border-radius:14px;background:var(--surface);border:1px solid var(--rule);box-shadow:0 2px 12px #0002;transition:opacity .18s,transform .18s}
#focus-tools button{width:36px;height:36px;flex:none}
#focus-dot{height:12px;width:12px;border-radius:50%}
#focus-zoom{font-size:.75rem;font-variant-numeric:tabular-nums}
#focus-handle{position:absolute;left:50%;top:0;transform:translateX(-50%);width:72px;height:22px}
#focus-handle span{background:var(--secondary);width:32px;height:3px;border-radius:4px}
#focus-dock.retracted #focus-tools{opacity:0;transform:translateY(-110%);pointer-events:none}
#focus-dock.retracted{width:80px;height:24px}
#focus-dock[data-position=side]{right:0;left:auto;top:50%;transform:translateY(-50%);padding:0 8px}
#focus-dock[data-position=side] #focus-tools{flex-direction:column;max-height:94dvh}
#focus-dock[data-position=side] #focus-handle{left:auto;right:0;top:50%;transform:translateY(-50%);width:22px;height:72px}
#focus-dock[data-position=side] #focus-handle span{height:32px;width:3px}
#focus-dock[data-position=side].retracted{width:24px;height:80px}
#focus-dock[data-position=side].retracted #focus-tools{transform:translateX(110%)}
.reader-focus:has(#focus-dock[data-position=side]) aside{right:60px;width:min(336px,calc(100vw - 76px))}
.page-writing{position:absolute;z-index:3;padding:0;border:0;border-radius:0;background:transparent}
.paper .page-writing canvas{width:100%;height:auto}
.page-writing:hover{outline:1px dashed #888;background:transparent}
.placing-text .paper,.placing-text .paper *{cursor:crosshair;user-select:none}
#write-dialog{width:min(360px,94vw)}#write-dialog textarea{display:block;width:100%;margin:8px 0 16px}
@media(max-width:480px){#focus-tools button{width:32px}}
@media(prefers-reduced-motion:reduce){#focus-tools{transition:none}}

/* Shared geometry across the dashboard, library, sessions and reader. */
.card,.shelf,.art,.intro{border-radius:20px}
dialog,#options,#nav-popup,#quick-actions,#find-bar,.book .cov{border-radius:16px}
button:not(.sw1):not(.cb),input:not([type=color]):not([type=checkbox]):not([type=radio]),select,textarea,#nv a,.note{border-radius:10px}

.button-primary,button.pri,#save,#intro-open{background:var(--highlight);color:var(--on-action)}
.button-secondary,.theme-select{border:1px solid var(--rule);background:var(--surface);color:var(--ink)}
.button-ghost{border-color:transparent;background:transparent;color:var(--ink)}
.button-destructive,[data-act="del"],[data-act="clr"],#remove,#quick-delete{color:var(--danger)}
button:not(.page-writing):not(.sp):not(.cd){min-height:2.25rem}
button:active:not(:disabled){filter:brightness(.94)}button:disabled,[aria-busy=true]{opacity:.6}button[aria-busy=true]{cursor:progress}
input:not([type=checkbox]):not([type=range]),select,textarea{color:var(--ink);background-color:var(--surface);border-color:var(--rule)}
[aria-invalid=true],input:user-invalid{outline:2px solid var(--danger)}
dialog::backdrop{background:#10131880}dialog{max-height:94dvh;overflow:auto}
#tracker{overflow:hidden}
#nv,aside{overflow-y:auto;overscroll-behavior:contain}
#nav-popup,#options,#focus-dock{z-index:var(--z-menu)}
#message{z-index:var(--z-toast)}
#nv [aria-current=page]{color:var(--ink);background:var(--raised)}
#hd .ht{margin:0}#hd{height:auto;min-height:4rem}
#hd .row{min-width:0}.theme-control{display:inline-flex;align-items:center}
.art-sum,#excerpt,#results p,.comment-preview{max-width:70ch;text-align:left;line-height:1.65;overflow-wrap:anywhere}
blockquote{margin-inline:0;padding-inline-start:1rem;border-inline-start:.2rem solid var(--brand)}
pre,code,kbd{font-family:var(--mono)}pre{overflow:auto;padding:1rem;background:var(--raised)}td,th{padding:.5rem;text-align:start}
.book{position:relative}.book:not(.full) .bi>b button::after{content:"";position:absolute;inset:0}.book .row button{position:relative}
@media(max-width:680px){#hd{grid-template-columns:minmax(0,1fr) auto}#hd #clk{display:none}.theme-select{max-width:7rem}#reader~aside:not([hidden]){position:absolute;inset:0 0 0 auto;width:min(85vw,22rem);z-index:var(--z-menu);box-shadow:var(--shadow)}}

#drawer-toggle{display:none}
#mdl:not([open]){display:none}#mdl[open]{padding:0;border:0;width:min(32rem,94vw);background:var(--surface)}
#mdl #modal{position:static;display:block;padding:0;background:transparent}
#mdl form{width:100%;max-width:none;color:var(--ink);background:var(--surface)}
@media(max-width:720px){
 body:not(.focus) #drawer-toggle{display:inline-flex;margin:.5rem 1rem;background:var(--surface);color:var(--ink)}
 body .app #nv{display:none}body .app #nv.drawer-open{display:flex;flex-direction:column;align-items:stretch;position:fixed;inset:3.5rem auto .5rem .5rem;width:min(18rem,85vw);height:auto;padding:1rem;background:var(--surface);border:1px solid var(--rule);border-radius:var(--radius);box-shadow:var(--shadow);z-index:var(--z-menu)}
 #nv.drawer-open a{flex-direction:row;justify-content:flex-start;min-height:2.5rem}#nv.drawer-open .lb{display:inline}
}

:where(table){width:100%;border-collapse:collapse}tr+tr{border-block-start:1px solid var(--rule)}
:where(article,blockquote) :is(ul,ol){padding-inline-start:1.5em}
:where(article) a[download]{display:inline-flex;align-items:center;gap:var(--unit);padding:var(--unit)}
progress,input[type=checkbox],input[type=range]{accent-color:var(--highlight)}
#tracker .trackhead,#nv{scrollbar-gutter:stable}
#options kbd{margin-inline-start:auto;color:var(--secondary);font-size:var(--xs)}
#hd .row{flex-wrap:wrap}#hd .theme-control{max-width:100%}
#notes .empty,#results:empty{color:var(--secondary)}
[data-state=success]{color:var(--success)}[role=alert],[data-state=error]{color:var(--danger)}[data-state=warning]{color:var(--warning)}
#message{background:var(--raised);color:var(--ink)}

/* Page appearance is display-only: PDF bytes and the OCR canvas stay original. */
.paper canvas{filter:url(#page-tones)}
#page-theme{position:relative;display:inline-grid;place-items:center;width:2.5rem;height:2.5rem;cursor:pointer}
#page-theme .theme-select{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
#page-theme:focus-within{outline:2px solid var(--brand);border-radius:var(--radius)}
#page-theme .light-icon,html:is([data-theme="warm-sepia"],[data-theme="soft-mist"],[data-theme="all-white"]) #page-theme .dark-icon{display:none}
html:is([data-theme="warm-sepia"],[data-theme="soft-mist"],[data-theme="all-white"]) #page-theme .light-icon{display:flex}
#colors button,.quick-colors button{flex:0 0 2.25rem;width:2.25rem;height:2.25rem;min-height:2.25rem;aspect-ratio:1;border-radius:50%;padding:0}
#colors button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}
#hd{display:flex;justify-content:space-between;gap:var(--unit);flex-wrap:wrap}
#hd h1{color:var(--secondary);font-weight:500}
#hd button svg{width:1.125rem;height:1.125rem;stroke-width:1.6}
.card,dialog,#options,#nav-popup,#quick-actions{border-radius:var(--radius-card);box-shadow:none}
button:not(.sw1):not(.cb):not([data-color]),input,textarea,select{border-radius:var(--radius)}
.quick-colors button:not(.sw1):not(.cb){border-radius:50%}
.card{padding:clamp(1rem,2vw,1.75rem)}
.card.tl{display:grid;align-content:center;gap:.5rem;container-type:inline-size;font-variant-numeric:tabular-nums}
.card.tl .k{font-size:clamp(1rem,12cqi,2rem);line-height:1.15;overflow-wrap:anywhere}
.tl small{color:var(--secondary)}
.book-highlights{max-width:70ch;margin:2rem auto;line-height:1.65}.book-highlights ol{list-style:none;padding:0}.book-highlights li{margin:1rem 0;padding:1rem;background:var(--surface);border-radius:var(--radius-card);overflow-wrap:anywhere}.book-highlights blockquote{border-left-width:2px;white-space:pre-wrap}.book-highlights p{white-space:pre-wrap}
.transfer-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:1rem}.transfer-grid h4{margin:0 0 1rem}.transfer input{max-width:100%}.transfer output{color:var(--secondary)}
.command-dialog{width:min(28rem,94vw);padding:1.25rem}.command-dialog input{width:100%;margin:.5rem 0;padding:.65rem}.command-list{display:grid;gap:.25rem}.command-list button{justify-content:flex-start;text-align:left;padding:.5rem}
:root{scrollbar-width:thin}.badge,.chip{background:var(--raised);color:var(--ink);border-radius:999px}
html body [hidden][hidden]{display:none}
@media(prefers-reduced-motion:reduce){html body *,html body *::after,html body *::before{animation:none;transition:none;scroll-behavior:auto}}
.reader-header{height:auto;min-height:3.5rem;flex-wrap:wrap;gap:.25rem;padding:.5rem 1rem}
.reader-header .filename{flex:1 1 6rem;opacity:.65}
.reader-header .toolbar{position:static;flex:1 1 auto;border:0;background:transparent;padding:0;height:auto;gap:.5rem}
.reader-header .tools{display:flex;flex-wrap:wrap;justify-content:center}
.reader-header #dashboard{margin:0}
.transfer-card{background:var(--raised);border-radius:var(--radius-card);padding:1rem;display:grid;gap:.5rem;align-content:start}
.transfer-card h3{display:flex;align-items:center;gap:.5rem;margin:0 0 .5rem}
html:is([data-theme=all-black],[data-theme=midnight-slate],[data-theme=deep-forest]) .marks{mix-blend-mode:screen}
@media(max-width:700px){.reader-header .toolbar{flex-basis:100%}}
.transfer-card button,.transfer-grid .card button{padding-inline:var(--space-3)}
.transfer-grid h4{display:flex;align-items:center;gap:var(--unit)}
.transfer-grid h4 svg{width:1.125rem;height:1.125rem}


.book-highlights table{width:100%;table-layout:fixed;border-collapse:collapse}
.book-highlights th,.book-highlights td{vertical-align:top;text-align:start;padding:.75rem;overflow-wrap:anywhere;white-space:pre-wrap}
.book-highlights th:first-child{width:55%}.book-highlights th{font-size:.875rem;color:var(--secondary)}
.book-highlights blockquote{margin:.25rem 0}
#quick-actions [hidden]{display:none}

#find-bar[hidden]{display:none}
.book .row{gap:.5rem;flex-wrap:wrap}.book .row button{min-height:2.5rem;padding-inline:.875rem}
#study-dialog:has(#pdf-settings:not([hidden])){width:min(28rem,94vw);padding:1.5rem;border-radius:.875rem}
#pdf-settings{display:grid;gap:.5rem}
#pdf-settings select{width:100%;min-height:2.5rem;padding-inline:.75rem}
#pdf-settings label{font-size:.875rem}
#pdf-settings label:has(input){margin:.25rem 0}

/* Explicit visibility wins over each panel's component display rules. */
#pdf-settings[hidden],#file-exports[hidden],#study-tools button[hidden]{display:none}
#nv,body.nt #nv{background:transparent;border:0;box-shadow:none}
#hd{background:transparent;border:0;min-height:2.5rem;padding-inline:0}
#nv a{background:transparent}
#nv a.on,#nv [aria-current=page]{background:transparent;color:var(--brand)}
.accent-options{border:0;padding:0;margin:1rem 0;display:flex;gap:.75rem;flex-wrap:wrap}
.accent-options legend{font-size:.875rem;color:var(--secondary);padding:0;margin-bottom:.75rem}
button:where(:not(.pri):not(.button-primary):not(#save):not(#intro-open):not(.page-writing):not([data-color]):not(#focus-handle)),.accent-options button{border-radius:1rem;background:var(--surface);box-shadow:3px 3px 8px color-mix(in srgb,var(--ground) 80%,black),-2px -2px 6px color-mix(in srgb,var(--surface) 93%,white);padding-inline:.875rem}
button:active:not(:disabled),.accent-options [aria-pressed=true]{box-shadow:inset 2px 2px 5px color-mix(in srgb,var(--ground) 80%,black);color:var(--brand)}
button.pri,#save,#intro-open{background:var(--highlight);color:var(--on-action)}
.accent-options button{min-height:2.5rem}
#quick-actions button,#colors button,.quick-colors button{box-shadow:none}
#colors button,.quick-colors button{border-radius:50%}

/* Keep action labels readable in every pointer state. */
button.pri,button.pri:hover,button.pri:active,button.button-primary,button#save,button#intro-open{
 background:var(--highlight);color:var(--on-action);opacity:1;font-weight:600
}
button:not(:disabled){opacity:1}
#nv a,#nv a:hover,#nv a[aria-current=page]{text-decoration:none;border-bottom:0}
#hd{border-bottom:0}
.row,.editactions,.editactions>form{gap:.75rem}
button{line-height:1.4}
.note-list{display:grid;gap:1rem}
.note-list li+li{border:0}
.note-list .note{padding:1rem;border-radius:.75rem}
.note .comment-preview{display:block;margin-top:.75rem;padding-top:.75rem;border-top:1px solid var(--rule)}
.book-highlights table{border-collapse:separate;border-spacing:0 .875rem}
.book-highlights tbody td{background:var(--surface);padding:1rem}
.book-highlights th:first-child{width:18%}
.book-highlights th:nth-child(2){width:42%}
.book-highlights td+td{border-inline-start:1px solid var(--rule)}
.book-highlights tbody td:first-child{border-radius:.75rem 0 0 .75rem}
.book-highlights tbody td:last-child{border-radius:0 .75rem .75rem 0}
@media(max-width:480px){.book-highlights th,.book-highlights tbody td{padding:.5rem;font-size:.875rem}}
#comment-tip{background:color-mix(in srgb,var(--annotation) 28%,var(--surface));color:var(--ink);border:1px solid color-mix(in srgb,var(--annotation) 65%,var(--surface));border-radius:1rem;padding:.875rem 1rem;line-height:1.6;box-shadow:var(--shadow)}
#comment-tip[hidden]{display:none}

#quick-color{padding:0;flex:0 0 2.25rem;width:2.25rem}
#quick-actions .quick-dot{display:inline-flex;align-items:center;justify-content:center;flex:0 0 .875rem;width:.875rem;min-width:.875rem;height:.875rem;aspect-ratio:1;border-radius:50%}

.book,.book.full{display:flex;flex-direction:column;align-items:center;text-align:center;gap:1rem}
.book .bi,.book.full .bi{width:100%;min-width:0;text-align:center}
.book .bi>b{display:block}
.book .bi>b button{justify-content:center;text-align:center;max-width:100%;overflow-wrap:anywhere}
.book .bi>.mu{margin-top:.5rem}
.book .row{justify-content:center;margin-top:1rem}
.book .bar{width:min(100%,24rem);height:.75rem;margin:1rem auto .75rem;border-radius:999px;overflow:hidden;background:var(--raised)}
.book .bar i{display:block;height:100%;border-radius:inherit;background:var(--highlight);transition:width 240ms ease}
.session-picker fieldset{border:0;padding:0;margin:0}
.session-picker legend{margin-bottom:1rem;font-weight:500}
.session-books{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:1rem}
.session-books button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;min-height:8rem;padding:1rem;text-align:center;overflow-wrap:anywhere}
.session-books button span,.session-books button small{color:var(--secondary)}
.session-books button[aria-pressed=true]{outline:2px solid var(--brand);outline-offset:2px;background:var(--raised);color:var(--ink)}
.session-picker>.row{justify-content:center;margin-top:1.5rem;gap:1rem}
@media(prefers-reduced-motion:reduce){.book .bar i{transition:none}}

#nv a svg{display:block;width:1.25rem;height:1.25rem;min-width:1.25rem;flex:0 0 1.25rem;stroke:currentColor;fill:none}
body.nm #nv a{min-width:2.5rem;min-height:2.75rem;padding:.625rem 0}
.duration-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));gap:1rem;margin:1.5rem 0}
.duration-card{padding:1rem;background:var(--surface);border-radius:1rem;text-align:center}
.duration-card label{display:block;color:var(--ink);font-weight:500}
.duration-card small{color:var(--secondary)}
.duration-stepper{display:flex;align-items:center;justify-content:center;gap:.5rem;margin:.5rem 0}
.duration-stepper input{appearance:textfield;width:5rem;text-align:center;font-size:1.75rem;font-variant-numeric:tabular-nums;border:0;padding:.25rem}
.duration-stepper input::-webkit-inner-spin-button,.duration-stepper input::-webkit-outer-spin-button{appearance:none;margin:0}
.duration-stepper>div{display:grid;gap:.25rem}
.duration-stepper button{width:2.5rem;min-height:2.25rem;padding:0}
.duration-presets{justify-content:center;gap:.75rem}
.duration-presets [aria-pressed=true]{outline:2px solid var(--brand);outline-offset:2px}
#notes{overflow:auto;overscroll-behavior:contain}
#notes .note{width:100%;overflow-wrap:anywhere}

/* Activity color remains visible above shared button surfaces. */
:root[data-theme]{--calendar-1:color-mix(in srgb,var(--highlight) 35%,var(--ground));--calendar-2:var(--highlight);--calendar-3:color-mix(in srgb,var(--highlight) 35%,var(--ink));--calendar-ink-1:var(--ink);--calendar-ink-2:var(--on-action);--calendar-ink-3:var(--ground)}
.cal button.cd{display:flex;flex-direction:column;gap:.375rem;align-items:center;justify-content:center;min-height:4rem;padding:.5rem .25rem;border:1px solid var(--rule);border-radius:.75rem;box-shadow:none;background:var(--raised);color:var(--ink)}
.cal button.cd.l1,.wkg button.wd.l1,.calendar-key.level-1{background:var(--calendar-1);color:var(--calendar-ink-1)}
.cal button.cd.l2,.wkg button.wd.l2,.calendar-key.level-2{background:var(--calendar-2);color:var(--calendar-ink-2)}
.cal button.cd.l3,.wkg button.wd.l3,.calendar-key.level-3{background:var(--calendar-3);color:var(--calendar-ink-3)}
.cal button.cd.l4,.wkg button.wd.l4,.calendar-key.level-4{background:var(--calendar-4);color:var(--calendar-ink-4)}
.cal button.cd.l5,.wkg button.wd.l5,.calendar-key.level-5{background:var(--calendar-5);color:var(--calendar-ink-5)}


.cal button.cd small{font-size:.625rem;color:inherit;white-space:nowrap}
.cal button.cd[aria-current=date]{border:2px solid var(--ink)}
.cal button.cd[aria-pressed=true]{outline:3px solid var(--brand);outline-offset:2px}
.calendar-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem 1rem;margin-top:1rem;font-size:.75rem;color:var(--secondary)}
.calendar-legend>span{display:inline-flex;align-items:center;gap:.375rem}
.calendar-key{width:.875rem;height:.875rem;display:inline-block;border-radius:.25rem;background:var(--raised);border:1px solid var(--rule)}
.cal{grid-template-columns:repeat(7,minmax(0,1fr))}
.cal button.cd{width:100%;min-width:0}
@media(max-width:480px){.cal button.cd{min-height:3rem;aspect-ratio:auto;padding:.375rem 0}.cal button.cd small{font-size:.55rem}}

.art-sum{font-family:var(--reading-font);font-size:var(--reading-size);line-height:var(--reading-line);max-width:68ch;margin:1.5rem auto;text-align:start;white-space:pre-wrap}
.reading-preferences{display:grid;gap:1.25rem}
.reading-preferences label{display:grid;gap:.5rem}
.reading-preferences output{font-variant-numeric:tabular-nums;color:var(--secondary)}
.focus-clock{display:block;text-align:center;color:var(--secondary);font-size:1rem;font-variant-numeric:tabular-nums;margin:1rem auto}
body.focus .ringw{margin-inline:auto}
#quick-actions,#focus-tools{background:color-mix(in srgb,var(--surface) 94%,transparent);backdrop-filter:blur(12px)}
#reader-progress{display:block;width:100%;height:3px;border:0;appearance:none;flex:none;background:var(--raised)}
#reader-progress::-webkit-progress-bar{background:var(--raised)}
#reader-progress::-webkit-progress-value{background:var(--highlight)}
#reader-progress::-moz-progress-bar{background:var(--highlight)}
.reader-focus #reader-progress{display:none}

.settings-page{display:grid;gap:2.5rem;width:100%;max-width:56rem;margin:auto}
.settings-section{display:grid;grid-template-columns:minmax(10rem,1fr) minmax(0,2.4fr);gap:2rem;align-items:start}
.settings-heading h2{font-size:1.125rem;font-weight:600;letter-spacing:-.02em;margin:0 0 .5rem}
.settings-heading p{font-size:.875rem;line-height:1.6;color:var(--secondary);margin:0;max-width:24ch}
.settings-card{background:var(--surface);padding:1.5rem;border:1px solid color-mix(in srgb,var(--rule) 55%,transparent);border-radius:18px;display:grid;gap:1.5rem;min-width:0}
.settings-card label{margin:0}
.setting-row,.setting-switch{display:flex;align-items:center;justify-content:space-between;gap:1rem;line-height:1.5}
.settings-card .theme-select{max-width:none}
.setting-row select{min-width:9rem;max-width:60%;min-height:2.5rem}
.setting-range{display:grid;gap:.75rem}
.setting-range>span{display:flex;align-items:baseline;gap:.5rem}
.setting-range output{margin-inline-start:auto;color:var(--secondary);font-variant-numeric:tabular-nums}
.settings-card input[type=range]{width:100%;margin:0}
.setting-switch input[type=checkbox]{appearance:none;position:relative;flex:0 0 2.75rem;width:2.75rem;height:1.5rem;margin:0;background:var(--raised);border:1px solid var(--rule);border-radius:999px;cursor:pointer;transition:background 160ms ease}
.setting-switch input[type=checkbox]::before{content:"";position:absolute;width:1rem;height:1rem;left:.1875rem;top:.1875rem;background:var(--secondary);border-radius:50%;transition:transform 160ms ease}
.setting-switch input:checked{background:var(--highlight);border-color:var(--highlight)}
.setting-switch input:checked::before{background:var(--on-action);transform:translateX(1.25rem)}
.settings-card fieldset{border:0;padding:0;margin:0;min-width:0}
.settings-card legend{padding:0;margin-bottom:.75rem;color:var(--ink);font-size:.875rem}
.navigation-options .row{gap:.5rem;margin:0;flex-wrap:wrap}
.navigation-options [aria-pressed=true]{outline:2px solid var(--brand);outline-offset:2px}
.settings-links{display:grid;gap:1rem}
.settings-links button{justify-content:space-between;min-height:2.75rem;text-align:start}
.settings-links a{font-size:.875rem;color:var(--secondary)}
.settings-card details{min-width:0}
.settings-card summary{cursor:pointer;font-size:.875rem;padding:.375rem 0}
.settings-card details[open]>summary{margin-bottom:1rem}
.settings-card textarea{width:100%;margin:.75rem 0;padding:.75rem}
.settings-card .transfer-grid{margin-bottom:1rem;align-items:end}
.settings-card .transfer-grid h3{font-size:.875rem;border:0;margin:0 0 .75rem;padding:0}
.settings-danger summary{color:var(--danger)}
.settings-danger p{color:var(--secondary);font-size:.875rem}
.settings-card #transfer-status:empty{display:none}
@media(max-width:800px){.settings-section{grid-template-columns:1fr;gap:1rem}.settings-heading p{max-width:none}}
@media(max-width:420px){.settings-card{padding:1rem}.setting-row{flex-wrap:wrap}.setting-row select{max-width:100%;flex:1}.settings-card .accent-options{gap:.5rem}}
@media(prefers-reduced-motion:reduce){.setting-switch input,.setting-switch input::before{transition:none}}

@keyframes readtrack-enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:no-preference){
 html:not([data-motion=off]) #nv a{transition:color 160ms ease,background-color 160ms ease}
 html:not([data-motion=off]) button{transition:background-color 160ms ease,color 160ms ease,box-shadow 160ms ease}
}

.info-tooltip{position:fixed;z-index:var(--z-toast);width:max-content;max-width:min(19rem,calc(100vw - 1rem));max-height:calc(100dvh - 1rem);overflow:hidden;display:grid;gap:.375rem;padding:.875rem 1rem;color:var(--ink);background:color-mix(in srgb,var(--surface) 96%,transparent);backdrop-filter:blur(12px);border:1px solid var(--rule);border-radius:14px;box-shadow:0 .5rem 1.5rem #0002;pointer-events:none;font-size:.8125rem;line-height:1.6;overflow-wrap:anywhere}
.info-tooltip strong{font-size:.875rem;font-weight:600;letter-spacing:-.01em}
.info-tooltip span{color:var(--secondary);font-variant-numeric:tabular-nums}
.info-tooltip[hidden]{display:none}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .info-tooltip:not([hidden]){animation:readtrack-enter 140ms var(--ease)}}

.number-control{display:inline-flex;align-items:center;gap:.25rem;max-width:100%;vertical-align:middle;border:1px solid var(--rule);border-radius:12px;background:var(--surface);padding:.25rem}
.number-control input[type=number]{appearance:textfield;min-width:2.5rem;width:5rem;max-width:100%;border:0;margin:0;background:transparent;padding:.25rem;text-align:center;font-variant-numeric:tabular-nums}
.number-control input::-webkit-inner-spin-button,.number-control input::-webkit-outer-spin-button{appearance:none;margin:0}
.number-arrows{display:grid;gap:.125rem;flex:none}
.number-arrows button{padding:0;width:2.25rem;min-height:2.25rem;box-shadow:none}
.number-arrows svg{width:1rem;height:1rem;stroke:currentColor;stroke-width:1.6;fill:none}
.book .generated-cover{position:relative;display:flex;align-items:center;justify-content:center;min-height:0;padding:0;background:hsl(var(--cover-hue) 22% 26%);color:#e3e8e2;border:1px solid #ffffff18;border-radius:3px 9px 9px 3px;box-shadow:none}
.book .generated-cover::before{content:"";position:absolute;inset:0 auto 0 5px;width:1px;background:#ffffff18}
.book .generated-cover>span{display:flex;align-items:center;justify-content:center}
.book .generated-cover svg{width:26px;height:26px;stroke:currentColor;stroke-width:1.4;fill:none;opacity:.85}
.book.full .generated-cover svg{width:32px;height:32px}
.cover-options{border:1px solid var(--rule);border-radius:12px;padding:1rem;margin:1rem 0}
.cover-options legend{padding:0 .5rem;color:var(--secondary)}
#cover-feedback:empty{display:none}
#cover-feedback{font-size:.875rem;color:var(--danger)}
#cover-upload[hidden]{display:none}

/* One compact horizontal control keeps the same height as neighboring buttons. */
.number-control{font-size:.875rem;display:inline-grid;grid-template-columns:1.75rem minmax(2.5rem,1fr) 1.75rem;align-items:center;gap:0;width:calc(4.5rem + var(--number-digits,4)*1ch + 2px);min-width:6rem;height:2.25rem;padding:0;border:0;background:transparent;border-radius:0;box-shadow:none;overflow:visible}
.number-control input[type=number]{grid-column:2;grid-row:1;width:100%;min-width:0;height:2.25rem;padding:.25rem;font-size:.875rem}
.number-control .number-arrows{display:contents}
.number-control .number-arrows button{grid-row:1;width:1.75rem;height:2.25rem;min-height:2.25rem;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;color:var(--secondary)}
.number-control [data-direction="-1"]{grid-column:1}
.number-control [data-direction="1"]{grid-column:3}
.number-control .number-arrows button:hover,.number-control .number-arrows button:active{border:0;background:transparent;box-shadow:none;color:var(--ink)}
.number-control .number-arrows svg{width:.875rem;height:.875rem}

@media(min-width:721px){
 body.nm #nv{display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:.5rem}
 body.nm #nv a{flex:none;width:2.75rem;margin:0}
 body.nt #nv{justify-content:safe center;align-items:center}
}

.document-kind{display:block;color:var(--secondary);font-size:.6875rem;line-height:1.5;margin-bottom:.5rem}
@media(min-width:721px){
 body.top-compact #nv{justify-content:safe center;gap:.75rem;padding:.5rem 1rem}
 body.top-compact #nv .lb{display:none}
 body.top-compact #nv a{display:flex;align-items:center;justify-content:center;width:2.5rem;min-height:2.5rem;padding:.5rem;margin:0}
}

#mdl[open]{width:min(34rem,calc(100vw - 1.5rem));max-height:calc(100dvh - 1.5rem);border:1px solid var(--rule);border-radius:18px;overflow:auto}
#mdl form.registration-form{display:block;padding:0;margin:0;border:0}
.registration-header{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:1rem;height:auto;min-height:4rem;padding:1rem 1.5rem;background:var(--surface);border:0}
.registration-header h2{margin:0;font-size:1.25rem;font-weight:600;letter-spacing:-.03em}
.registration-header button{width:2.25rem;min-height:2.25rem;padding:0;background:transparent;box-shadow:none}
.registration-body{display:grid;gap:1.75rem;padding:1rem 1.5rem 1.5rem}
.registration-section,.registration-body .cover-options{display:grid;gap:1rem;min-width:0;margin:0;padding:0;border:0}
.registration-section legend,.registration-body .cover-options legend{padding:0;margin-bottom:1rem;font-size:.75rem;font-weight:500;color:var(--secondary)}
.registration-body label{display:grid;gap:.5rem;margin:0;font-size:.875rem;line-height:1.5;min-width:0}
.registration-body input:not([type=checkbox]):not([type=number]),.registration-body select,.registration-body textarea{width:100%;min-width:0;min-height:2.5rem;padding:.625rem .75rem;border:1px solid var(--rule);border-radius:10px;font:inherit;background:var(--ground)}
.registration-body textarea{height:auto;min-height:7rem;resize:vertical;line-height:1.65}
.registration-body .number-control{justify-self:start}
.registration-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.registration-body small{color:var(--secondary);font-size:.75rem}
.registration-body input[type=file]{font-size:.75rem;overflow:hidden}
.registration-body input[type=file]::file-selector-button{border:0;border-radius:6px;padding:.5rem .75rem;margin-inline-end:.5rem;color:var(--ink);background:var(--raised);cursor:pointer;font:inherit}
.registration-body summary{cursor:pointer;font-size:.875rem;line-height:1.5;color:var(--secondary)}
.registration-body details[open]>summary{margin-bottom:1rem}
.registration-body .srcs{max-height:12rem;overflow:auto;padding:0;border:0;margin:1rem 0;display:grid;gap:.75rem}
.registration-body .srcs .ck{display:flex;align-items:center;gap:.5rem}
.registration-footer{position:sticky;bottom:0;display:flex;justify-content:flex-end;align-items:center;gap:.75rem;height:auto;padding:1rem 1.5rem;background:var(--surface);border:0}
.registration-footer button{min-height:2.5rem;padding:.5rem 1.25rem}
@media(max-width:420px){.registration-header,.registration-footer{padding:1rem}.registration-body{padding:1rem;gap:1.5rem}.registration-grid{gap:.75rem}}

.card,.settings-card,.duration-card,#mdl[open]{background:var(--surface);border:1px solid color-mix(in srgb,var(--ink) 5%,transparent);box-shadow:var(--soft-shadow);border-radius:18px}
.registration-header,.registration-footer{background:var(--surface)}
#mdl .registration-body input:not([type=checkbox]):not([type=number]):not([type=file]),#mdl .registration-body select,#mdl .registration-body textarea{background:var(--surface);border:1px solid transparent;box-shadow:var(--soft-inset);border-radius:14px;padding:.75rem 1rem}
.registration-upload{padding:1rem;background:var(--surface);box-shadow:var(--soft-inset);border-radius:16px}
.registration-upload>span{display:flex;align-items:center;gap:.5rem}
.registration-upload small{margin-left:auto}
.registration-upload svg{width:1.125rem;height:1.125rem;stroke:currentColor}
#mdl .registration-upload input[type=file]{border:0;padding:.5rem 0 0;background:transparent}
.registration-body .registration-section:first-child>legend{display:none}
.registration-progress>fieldset,.registration-cover>fieldset{margin-top:1rem}
.registration-progress,.registration-cover,.registration-sources{padding:.25rem 0}
#mdl .registration-footer button{box-shadow:var(--soft-shadow);border-radius:14px}
#mdl .registration-footer button:active{box-shadow:var(--soft-inset)}
.book .row button,.settings-links button,.duration-presets button{box-shadow:var(--soft-shadow)}
.book .row button:active,.settings-links button:active,.duration-presets button:active{box-shadow:var(--soft-inset)}
@media(max-width:600px){.card,.settings-card,.duration-card{box-shadow:var(--soft-shadow);border-radius:16px}.registration-body{padding:1rem 1.25rem}.registration-footer,.registration-header{padding:1rem 1.25rem}}

.book .generated-cover{background:color-mix(in srgb,var(--highlight) 24%,var(--surface));color:var(--ink);border-color:color-mix(in srgb,var(--highlight) 35%,var(--surface))}
.book[data-kind=article] .generated-cover{background:color-mix(in srgb,var(--highlight) 40%,var(--surface));border-radius:4px 16px 4px 4px}
.book[data-kind=article] .generated-cover::before{display:none}
.book[data-kind=article] .generated-cover::after{content:"";position:absolute;right:0;top:0;width:.875rem;height:.875rem;border-radius:0 12px 0 4px;background:color-mix(in srgb,var(--highlight) 65%,var(--surface))}
.document-type{display:inline-block;padding:.125rem .5rem;border-radius:999px;color:var(--ink);background:color-mix(in srgb,var(--highlight) 22%,var(--surface));font-weight:600}
.book[data-kind=article] .document-type{background:color-mix(in srgb,var(--highlight) 38%,var(--surface))}
#nv a[aria-current=page]{background:color-mix(in srgb,var(--highlight) 20%,var(--surface));color:var(--ink)}
.navigation-options [aria-pressed=true],.duration-presets [aria-pressed=true],.session-books [aria-pressed=true]{background:color-mix(in srgb,var(--highlight) 22%,var(--surface));color:var(--ink)}
.week-comparison b{font-variant-numeric:tabular-nums}
.registration-footer{flex-wrap:wrap}
#registration-status{flex-basis:100%;margin:0;color:var(--danger);font-size:.875rem;line-height:1.5}
#registration-status:empty{display:none}

/* Informa\xE7\xF5es institucionais, sem interromper a leitura. */
.settings-information-links{display:flex;flex-wrap:wrap;gap:1rem 1.5rem;align-items:center}
.settings-information-links a{color:var(--ink);font-size:.875rem;text-underline-offset:.25em}
.settings-information-note{color:var(--secondary);font-size:.75rem;margin:1rem 0 0}
@keyframes app-arrive{from{opacity:.8}to{opacity:1}}

/* A single motion rhythm, with no overlapping page/card entrance effects. */
#pg.sw,.settings-card,.session-books button{animation:none}
button{vertical-align:middle}
button:hover:not(:disabled){opacity:1}
.row>button,.settings-links>button,.tour-actions>button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;line-height:1.4}
.settings-links>button{justify-content:space-between}
button svg{flex-shrink:0;vertical-align:middle}
.settings-information-links{margin-top:1.25rem}
@media(prefers-reduced-motion:no-preference){
 html:not([data-motion=off]) button,
 html:not([data-motion=off]) #nv a{transition:background-color 180ms var(--ease),color 180ms var(--ease),box-shadow 220ms var(--ease),transform 180ms var(--ease)}
 html:not([data-motion=off]) button:active:not(:disabled){transform:translateY(1px)}
 html:not([data-motion=off]) dialog[open]:not(#tracker):not(.welcome-tour){animation:readtrack-enter 220ms var(--ease)}
 html:not([data-motion=off]) #tracker[open]{animation:app-arrive 180ms var(--ease)}
}
.welcome-tour{position:fixed;inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0;padding:0;background:transparent;overflow:hidden;color:var(--ink);pointer-events:none;box-shadow:none}
.welcome-tour::backdrop{background:#0005}
.welcome-tour.tour-welcome::backdrop{backdrop-filter:blur(4px)}
.tour-spotlight{position:fixed;z-index:0;border:2px solid var(--brand);border-radius:12px;box-shadow:0 0 0 200vmax #0005;pointer-events:none}
.tour-spotlight[hidden]{display:none}
.tour-card{position:fixed;z-index:1;left:50%;top:50%;transform:translate(-50%,-50%);width:min(24rem,calc(100% - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;padding:1.5rem;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:20px;box-shadow:var(--soft-shadow);pointer-events:auto}
.welcome-tour:not(.tour-welcome) .tour-card{transform:none}
.tour-top{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.5rem}
.tour-count{font-size:.75rem;color:var(--secondary);letter-spacing:.03em}
.tour-top button,.tour-actions [data-tour=back]{border:0;background:transparent;box-shadow:none;color:var(--secondary);padding:.5rem;min-height:2.5rem}
.tour-symbol{display:grid;place-items:center;width:3rem;height:3rem;margin-bottom:1.5rem;color:var(--brand)}
.tour-symbol[hidden]{display:none}.tour-symbol svg{width:2.5rem;height:2.5rem;stroke-width:1.25}
.tour-card h2{font-size:1.5rem;line-height:1.2;font-weight:600;margin:0 0 1rem;letter-spacing:-.04em}
.tour-card p{font-size:.9375rem;line-height:1.75;color:var(--secondary);margin:0 0 1.5rem}
.tour-actions{display:flex;justify-content:flex-end;align-items:center;gap:1rem;flex-wrap:wrap}
.tour-actions [data-tour=next]{min-height:2.75rem;padding:.625rem 1rem;border-radius:12px}
.tour-actions [hidden]{display:none}
.tour-notice{position:fixed;bottom:1rem;left:1rem;right:1rem;z-index:40;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:12px;padding:1rem;font-size:.875rem}
@media(max-width:700px){.welcome-tour:not(.tour-welcome) .tour-card{left:1rem;right:1rem;bottom:1rem;top:auto;width:auto}.tour-card{padding:1.25rem}}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .tour-spotlight{transition:left 240ms var(--ease),top 240ms var(--ease),width 240ms var(--ease),height 240ms var(--ease)}html:not([data-motion=off]) .welcome-tour[open] .tour-card{animation:tour-reveal 240ms var(--ease)}}
@keyframes tour-reveal{from{opacity:0}to{opacity:1}}
/* Keep the empty PDF canvas out of the dashboard entrance transition. */
#tracker::backdrop{background:var(--ground)}

/* The whole day cell follows the same four-level scale in both calendars. */
.wkg button.wd{border:1px solid var(--rule);box-shadow:none}
.wkg button.wd.l0{background:var(--raised);color:var(--ink)}
.wkg .wd .mu{color:inherit}
.wkg .wd .wt{color:var(--chart-ink);background:color-mix(in srgb,currentColor 12%,transparent)}
.wkg .wd .wt i{background:currentColor;opacity:.65}
.wkg .wd .wt em{border-color:currentColor}
.wkg .wd.today{outline:2px solid var(--brand);outline-offset:2px}
.goal-summary{padding:1.25rem 1.5rem;text-align:start}
.goal-summary-heading{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1.25rem}
.goal-summary-heading h2{font-size:1.125rem;margin:0 0 .25rem}
.goal-summary-heading p,.goal-summary-more{margin:0;color:var(--secondary);font-size:.75rem}
.goal-summary-heading button{flex-shrink:0;background:transparent;box-shadow:none}
.goal-summary-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:1.5rem}
.goal-summary-label,.goal-summary-detail{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;font-size:.8125rem}
.goal-summary-label strong{font-weight:500;overflow-wrap:anywhere}
.goal-summary-label>span{color:var(--secondary);font-variant-numeric:tabular-nums}
.goal-summary-bar{height:.375rem;border-radius:999px;background:var(--raised);overflow:hidden;margin:.75rem 0}
.goal-summary-bar i{display:block;height:100%;border-radius:inherit;background:var(--highlight)}
.goal-summary-detail{font-size:.75rem;color:var(--secondary);flex-wrap:wrap;gap:.25rem 1rem}
.goal-summary-more{margin-top:1rem}
.goal-summary-empty{margin:0;font-size:.875rem;color:var(--secondary)}
@media(max-width:480px){.goal-summary{padding:1rem}.goal-summary-heading{gap:.5rem}.goal-summary-items{gap:1.25rem}}

.goal-summary-controls{display:flex;align-items:center;gap:.5rem;flex-shrink:0}
.goal-summary-add{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-width:2.25rem;min-height:2.25rem;padding:.375rem;border:0;border-radius:10px;background:transparent;box-shadow:none}
.goal-summary-add svg{width:1.125rem;height:1.125rem}
.quick-goal-dialog{width:min(22rem,calc(100vw - 2rem));padding:1.5rem;border-radius:18px;max-height:calc(100dvh - 2rem);overflow:auto}
.quick-goal-dialog form{display:grid;gap:1.25rem}
.quick-goal-heading{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.quick-goal-heading h2{margin:0;font-size:1.25rem}
.quick-goal-heading button{display:grid;place-items:center;width:2.25rem;height:2.25rem;padding:.375rem;background:transparent;border:0;box-shadow:none}
.quick-goal-dialog label{display:grid;gap:.5rem;font-size:.875rem}
.quick-goal-dialog select{width:100%;min-height:2.5rem}
.quick-goal-dialog .number-control{width:100%;justify-content:space-between}
.quick-goal-dialog .number-control input{flex:1;width:100%;font-size:1.25rem}
.quick-goal-presets{display:flex;gap:.75rem;flex-wrap:wrap}.quick-goal-presets[hidden]{display:none}
.quick-goal-presets button{font-size:.8125rem;border:0;background:transparent;box-shadow:none}
.quick-goal-presets [aria-pressed=true]{background:color-mix(in srgb,var(--highlight) 18%,var(--surface));color:var(--ink)}
.quick-goal-hint{font-size:.75rem;color:var(--secondary);line-height:1.6;margin:0}
.quick-goal-actions{display:flex;align-items:center;justify-content:flex-end;gap:1rem}
.quick-goal-actions button{min-height:2.5rem}
.quick-goal-error{color:var(--danger);font-size:.8125rem;margin:0}.quick-goal-error:empty{display:none}
@media(max-width:400px){.quick-goal-dialog{padding:1.25rem}.goal-summary-controls{gap:.25rem}.goal-summary-heading .sm{font-size:.75rem}}

/* Chart ink follows each day; reference lines choose their own plain color. */
.wkg .wd{--chart-ink:var(--calendar-ink-0,var(--ink))}
.wkg .wd.l1{--chart-ink:var(--calendar-ink-1)}
.wkg .wd.l2{--chart-ink:var(--calendar-ink-2)}
.wkg .wd.l3{--chart-ink:var(--calendar-ink-3)}
.wkg .wd .wt em{opacity:1;border-top-width:2px;filter:none;box-shadow:none;outline:0}
.wkg .wd:disabled{opacity:1}
.wkg .wd:disabled>span:not(.wt){opacity:.6}
.calendar-guide{margin:1rem 0 0;font-size:.75rem;color:var(--secondary)}
.calendar-guide>summary{display:flex;align-items:center;justify-content:center;gap:.375rem;width:fit-content;min-height:2rem;margin-inline:auto;padding:.25rem .5rem;cursor:pointer;list-style:none;border-radius:8px}
.calendar-guide>summary::-webkit-details-marker{display:none}
.calendar-guide>summary svg{width:.875rem;height:.875rem;stroke-width:1.5}
.calendar-guide[open]>summary svg{transform:rotate(180deg)}
.calendar-guide>summary:hover{color:var(--ink)}
.calendar-guide-note{margin:1rem 0 0;text-align:center;line-height:1.6}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .calendar-guide>summary svg{transition:transform 180ms var(--ease)}}

.study-planning{margin-top:1.5rem}
.study-planning .goal-summary{margin:0}
.goal-calendar-dialog{position:fixed;inset:auto;margin:0;padding:1.25rem;width:min(23rem,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;border-radius:18px;background:var(--surface);color:var(--ink)}
.goal-calendar-heading,.goal-calendar-month{display:flex;align-items:center;justify-content:space-between;gap:.75rem}
.goal-calendar-heading{margin-bottom:1rem}
.goal-calendar-heading h2{font-size:1.125rem;margin:0}
.goal-calendar-heading button,.goal-calendar-month button{display:grid;place-items:center;min-width:2rem;min-height:2rem;padding:.375rem;border:0;background:transparent;box-shadow:none}
.goal-calendar-month strong{font-size:.875rem;font-weight:500;text-transform:capitalize}
.goal-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.25rem;margin:1rem 0}
.goal-calendar-grid>span{font-size:.75rem;text-align:center;color:var(--secondary)}
.goal-calendar-day{padding:.375rem 0;min-height:2rem;border:0;border-radius:8px;box-shadow:none;background:var(--raised);color:var(--ink);font-size:.8125rem;font-variant-numeric:tabular-nums}
.goal-calendar-day.l1{background:var(--calendar-1);color:var(--calendar-ink-1)}
.goal-calendar-day.l2{background:var(--calendar-2);color:var(--calendar-ink-2)}
.goal-calendar-day.l3{background:var(--calendar-3);color:var(--calendar-ink-3)}
.goal-calendar-day[aria-current=date]{box-shadow:inset 0 0 0 1px currentColor}
.goal-calendar-day[aria-pressed=true]{outline:2px solid var(--brand);outline-offset:1px}
.goal-calendar-detail{border-top:1px solid var(--rule);padding-top:1rem}
.goal-calendar-detail h3{font-size:.875rem;font-weight:500;margin:0 0 .5rem}
.goal-calendar-stats,.goal-calendar-empty{font-size:.75rem;line-height:1.6;color:var(--secondary);margin:0 0 1rem}
.goal-calendar-comparison{display:flex;align-items:center;gap:1rem}
.goal-calendar-plot{position:relative;display:flex;align-items:flex-end;flex:none;width:2.5rem;height:5rem;border-radius:6px;overflow:hidden;background:var(--raised)}
.goal-calendar-plot>i{display:block;width:100%;background:var(--highlight)}
.goal-calendar-plot>em{position:absolute;left:0;right:0;border:0;filter:none;box-shadow:none;outline:0}
.goal-calendar-plot .daily-goal-line{border-top:2px solid currentColor}
.goal-calendar-plot .daily-average-line{border-top:2px dashed currentColor}
.goal-calendar-references{display:grid;gap:.375rem;min-width:0;font-size:.75rem;line-height:1.5}
.goal-calendar-references>strong{font-size:.875rem;font-weight:500}
.goal-calendar-references>span{display:flex;align-items:center;gap:.375rem}
.goal-calendar-references>span>i{width:.875rem;flex:none;border-top:2px solid currentColor}
.goal-calendar-references>span>.daily-average-line{border-top-style:dashed}
.goal-calendar-references small{font-size:.6875rem;color:var(--secondary)}
@media(max-width:600px){.goal-calendar-dialog{bottom:1rem;width:calc(100% - 2rem)}.goal-summary-add span{display:none}.goal-summary-heading h2{font-size:1rem}}
.goal-calendar-heading{height:auto;min-height:2rem;padding:0;border:0;background:transparent}

/* Monthly reading recap */
.recap-entry{display:flex;justify-content:flex-end;margin:0 0 16px}.recap-entry button,.recap-heading button{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:14px;min-height:40px}.recap-entry svg,.recap-heading svg,.recap-dialog button svg{width:18px;height:18px;flex-shrink:0}.recap-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:16px}.recap-heading h2{margin:0}.recap-dialog{width:min(1000px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);padding:0;border:1px solid var(--rule);border-radius:24px;background:var(--surface);color:var(--ink);overflow:auto;box-sizing:border-box}.recap-dialog::backdrop{background:#000a;backdrop-filter:blur(6px)}.recap-dialog-heading{height:auto;min-height:0;position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:24px;border:0;background:var(--surface)}.recap-dialog-heading p{font-size:11px;letter-spacing:.08em;color:var(--secondary);margin:0 0 8px}.recap-dialog-heading h2{font-size:24px;margin:0}.recap-dialog-heading>button{padding:8px;display:grid;place-items:center;min-width:40px;min-height:40px}.recap-body{display:grid;grid-template-columns:minmax(240px,320px) minmax(0,1fr);gap:24px;padding:0 24px 24px}.recap-controls{display:flex;flex-direction:column;gap:16px;min-width:0}.recap-controls>label,.recap-selects label,.recap-customize label:not(.recap-check){display:flex;flex-direction:column;gap:8px;font-size:14px}.recap-dialog input:not([type=checkbox]),.recap-dialog select,.recap-dialog textarea{box-sizing:border-box;width:100%;min-width:0;font:inherit;border:1px solid var(--rule);border-radius:12px;background:var(--ground);color:var(--ink);padding:12px}.recap-selects{display:grid;grid-template-columns:1fr 1fr;gap:12px}.recap-customize{font-size:14px}.recap-customize summary{cursor:pointer;padding:8px 0}.recap-customize label{margin-top:16px}.recap-check{display:flex;gap:12px;align-items:flex-start;font-size:14px}.recap-check input[type=checkbox]{width:16px;height:16px;min-width:16px;flex:0 0 16px;padding:0;margin-top:3px}.recap-explanation{color:var(--secondary);font-size:12px;line-height:1.6;margin:0}.recap-controls button{display:inline-flex;gap:8px;align-items:center;justify-content:center}.recap-preview-pane{border-radius:16px;background:var(--ground);padding:16px;min-width:0}.recap-preview{max-width:340px;margin:0 auto}.recap-preview canvas{display:block;width:100%;height:auto;border-radius:8px}.recap-size{font-size:12px;text-align:center;color:var(--secondary);margin:12px 0 0}.recap-actions{position:sticky;bottom:0;z-index:2;background:var(--surface);border-top:1px solid var(--rule);height:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 24px;margin:0}.recap-actions>span{font-size:12px;color:var(--secondary)}.recap-actions>div{display:flex;flex-wrap:wrap;gap:12px}.recap-actions button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px}.recap-dialog [hidden]{display:none!important}#recap-feedback{font-size:12px;line-height:1.6;margin:0}#recap-caption-fallback textarea{min-height:160px;resize:vertical}@media(max-width:680px){.recap-dialog{width:calc(100vw - 16px);max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);border-radius:20px}.recap-dialog-heading{padding:16px}.recap-dialog-heading h2{font-size:20px}.recap-dialog-heading p{font-size:10px}.recap-body{grid-template-columns:1fr;gap:16px;padding:0 16px 16px}.recap-controls{gap:12px}.recap-preview{max-width:300px}.recap-actions{padding:12px 16px;display:block}.recap-actions>span{display:none}.recap-actions>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.recap-actions button{font-size:12px;padding:10px 8px}.recap-entry{justify-content:center}.recap-selects{gap:8px}}@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .recap-dialog[open]{animation:recap-in 180ms ease-out}.recap-preview canvas{transition:opacity 150ms ease-out}}

@keyframes recap-in{from{opacity:.3;transform:translateY(8px)}to{opacity:1;transform:none}}

.widget-month-day.l1,.goal-calendar-day.l1{background:var(--calendar-1);color:var(--calendar-ink-1)}

.widget-month-day.l2,.goal-calendar-day.l2{background:var(--calendar-2);color:var(--calendar-ink-2)}

.widget-month-day.l3,.goal-calendar-day.l3{background:var(--calendar-3);color:var(--calendar-ink-3)}

.widget-month-day.l4,.goal-calendar-day.l4{background:var(--calendar-4);color:var(--calendar-ink-4)}

.widget-month-day.l5,.goal-calendar-day.l5{background:var(--calendar-5);color:var(--calendar-ink-5)}

.wkg .wd.l4{--chart-ink:var(--calendar-ink-4)}.wkg .wd.l5{--chart-ink:var(--calendar-ink-5)}

/* Numeric readouts stay aligned and never interpolate their text. */
:is(.k,.big,.clk,.ws,.book,.goal-summary,.goal-calendar,.widget-number,output,input[type=number],#position,#elapsed){font-variant-numeric:tabular-nums lining-nums}
`;var qt=`/* A shared visual language for reading, planning and the PDF tools. */
:root[data-theme]{--radius-card:24px;--radius-panel:24px;--radius-control:12px;--workspace-alpha:76%;--workspace-shade:78%}
html{isolation:isolate}html[data-wallpaper=on]::before{content:"";position:fixed;inset:0;z-index:-1;background-image:linear-gradient(color-mix(in srgb,var(--ground) var(--workspace-shade),transparent),color-mix(in srgb,var(--ground) var(--workspace-shade),transparent)),var(--workspace-image);background-size:cover;background-position:center;pointer-events:none}
html[data-wallpaper=on] body,html[data-wallpaper=on] .app,html[data-wallpaper=on] main,html[data-wallpaper=on] #reader{background:transparent}
.card,.settings-card,.book,.wk,#nv{border-radius:var(--radius-card)}.card,.settings-card,.book,.wk{border:1px solid var(--rule)}
html[data-widget-layout=blocks] .overview-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-block:24px!important}html[data-widget-layout=blocks] .tl{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:144px;padding:24px 16px}.kpi-symbol{display:none}html[data-widget-layout=blocks] .kpi-symbol{display:block;line-height:1;color:var(--brand)}.kpi-symbol svg{width:22px;height:22px;stroke-width:1.5}html[data-widget-layout=blocks] .tl .k{font-size:clamp(24px,2.8vw,36px);font-weight:600;letter-spacing:-.04em;line-height:1.25;overflow-wrap:anywhere}html[data-widget-layout=blocks] .tl .mu{font-size:13px}.study-planning{margin-block:24px}.activity-widget{margin-block:24px;padding:24px;min-width:0}html[data-year-map=off] [data-activity-widget]{display:none}
html[data-surface-style=solid] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface);box-shadow:none}
html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv,.registration-header,.registration-footer,.recap-dialog-heading,.recap-actions){background:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);backdrop-filter:blur(18px) saturate(1.1);-webkit-backdrop-filter:blur(18px) saturate(1.1);border-color:color-mix(in srgb,var(--ink) 18%,transparent);box-shadow:0 8px 32px #00000012}
html[data-surface-style=glass] :is(.wd,.cd,.goal-calendar-day,.goal-calendar-plot,.paper){backdrop-filter:none;-webkit-backdrop-filter:none}#tracker{border-radius:0}#focus-dock{border-radius:24px}
@supports not (backdrop-filter:blur(1px)){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface)}}
@media(prefers-reduced-transparency:reduce){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none}}
.workspace-settings{display:grid;gap:16px}.workspace-settings .setting-range,.workspace-settings .setting-row{margin:0}.workspace-note{font-size:12px;color:var(--secondary);line-height:1.6;margin:0}.wallpaper-options{border:0;padding:0;margin:0}.wallpaper-options legend{font-size:14px;margin-bottom:12px}.wallpaper-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.wallpaper-grid button{display:grid;gap:8px;width:100%;min-width:0;padding:6px;border:1px solid var(--rule);border-radius:16px;background:var(--ground);box-shadow:none;font-size:12px}.wallpaper-grid button[aria-pressed=true]{border-color:var(--highlight);outline:1px solid var(--highlight);outline-offset:1px}.wallpaper-grid img,.wallpaper-none{display:block;width:100%;height:64px;object-fit:cover;border-radius:10px}.wallpaper-none{background:var(--surface)}.workspace-upload{display:grid;gap:12px}.workspace-upload label{display:grid;gap:8px;font-size:14px}.workspace-upload input{width:100%;min-width:0;font-size:12px}.workspace-upload button{justify-self:start}.workspace-check{display:flex;align-items:flex-start;gap:12px;font-size:14px}.workspace-check input[type=checkbox]{width:16px;height:16px;flex:0 0 16px;min-width:16px;padding:0;margin-top:3px}#workspace-feedback{font-size:12px;line-height:1.6}.workspace-settings [hidden]{display:none!important}
.activity-heading{display:flex;align-items:center;justify-content:space-between;gap:16px}.activity-heading h2{font-size:20px;line-height:1.25;margin:0}.activity-heading select{min-height:40px;border:1px solid var(--rule);background:var(--surface);color:var(--ink);border-radius:12px;padding:8px;max-width:100px}.widget-eyebrow{font-size:10px;letter-spacing:.12em;color:var(--secondary);margin:0 0 8px}.activity-totals{font-size:13px;color:var(--secondary);margin:16px 0 24px}.activity-scroll{overflow-x:auto;overscroll-behavior-x:contain;min-width:0;padding:4px 3px 8px;scrollbar-width:thin}.activity-chart{position:relative;width:max(100%,calc(var(--activity-weeks) * 15px));min-width:0}.activity-months{display:grid;grid-template-columns:repeat(var(--activity-weeks),minmax(0,1fr));gap:3px;margin-bottom:8px;font-size:10px;color:var(--secondary)}.activity-grid{display:grid;grid-template-rows:repeat(7,minmax(0,1fr));grid-template-columns:repeat(var(--activity-weeks),minmax(0,1fr));grid-auto-flow:column;gap:3px}.activity-day{appearance:none;display:block;aspect-ratio:1;min-width:0;min-height:0;width:100%;height:auto;padding:0!important;margin:0;border:0;border-radius:3px;box-shadow:none!important;cursor:pointer}.activity-day.level-0,.activity-legend .level-0{background:var(--raised)}.activity-day.level-1,.activity-legend .level-1{background:var(--calendar-1,var(--highlight))}.activity-day.level-2,.activity-legend .level-2{background:var(--calendar-2,var(--highlight))}.activity-day.level-3,.activity-legend .level-3{background:var(--calendar-3,var(--highlight))}.activity-day[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}.activity-day:disabled{opacity:.25;cursor:default}.activity-grid>span{aspect-ratio:1}.activity-bottom{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:16px}.activity-legend{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--secondary)}.activity-legend i{display:block;width:12px;height:12px;border-radius:3px}.activity-bottom input{min-width:0;max-width:160px;font-size:12px;color:var(--ink);background:var(--surface);border:1px solid var(--rule);border-radius:10px;padding:8px}.activity-detail{font-size:12px;color:var(--secondary);line-height:1.6;margin:16px 0 0;min-height:20px}
@media(max-width:720px){html[data-widget-layout=blocks] .overview-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.activity-widget{padding:16px}.activity-heading h2{font-size:18px}.wallpaper-grid{grid-template-columns:repeat(2,minmax(0,1fr))}html[data-widget-layout=blocks] .tl{padding:16px 12px;min-height:136px}html[data-widget-layout=blocks] .tl .mu{font-size:12px}}

:root[data-theme][data-wallpaper=on]{--secondary:var(--ink);--mu:var(--ink)}.workspace-upload>span{font-size:14px}.workspace-upload>div{display:flex;gap:12px;flex-wrap:wrap}
html[data-wallpaper=on] :is(.public-header,.public-article,.public-footer){background:var(--surface);border:1px solid var(--rule);border-radius:24px;padding:24px}html[data-wallpaper=on][data-surface-style=glass] :is(.public-header,.public-article,.public-footer){background:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);backdrop-filter:blur(18px)}html[data-wallpaper=on] .public-header{margin-top:16px}html[data-wallpaper=on] .public-article{width:min(76ch,calc(100% - 32px))}html[data-wallpaper=on] .public-footer{margin-bottom:16px}@media(prefers-reduced-transparency:reduce){html[data-wallpaper=on][data-surface-style=glass] :is(.public-header,.public-article,.public-footer){background:var(--surface);backdrop-filter:none}}
:root[data-theme]{--radius:12px}#pg .activity-widget .activity-grid .activity-day{min-height:0;height:auto;min-width:0;padding:0;border-radius:3px}

/* Overview composition shares the same spacing, surfaces and controls as the reader. */
.overview-title,.section-title{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}.overview-title h2,.section-title h2{margin:0}.overview-title button,.overview-editor-heading button{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:transparent;box-shadow:none;border:0;padding:8px;font-size:12px}.overview-title svg,.overview-editor-heading svg,.reading-share-menu svg{width:18px;height:18px;stroke-width:1.5}.overview-editor{display:grid;gap:16px;margin-bottom:24px}.overview-editor[hidden]{display:none!important}.overview-editor-heading{display:flex;align-items:center;justify-content:space-between;gap:16px}.overview-editor-heading h3{font-size:16px;margin:0}.overview-editor .setting-row{margin:0}.overview-toggles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.overview-toggles .workspace-check{margin:0;line-height:1.5}.workspace-subtitle{font-size:16px;margin:8px 0 0}.workspace-feedback{font-size:12px;line-height:1.6}
.overview-context{display:grid;grid-template-columns:repeat(auto-fit,minmax(184px,1fr));gap:24px;margin-bottom:24px}.overview-context:has(>[data-overview-block]:not([hidden])){min-width:0}.overview-context .card{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:144px;position:relative;padding:24px}.widget-number{font-size:clamp(32px,4vw,48px);font-weight:500;letter-spacing:-.05em;line-height:1.1;font-variant-numeric:tabular-nums}.widget-label{font-size:12px;color:var(--secondary)}.date-widget .widget-label:first-child,.date-widget .widget-label:last-child{text-transform:capitalize}.widget-clock-icon{position:absolute;right:16px;top:16px;color:var(--secondary)}.widget-clock-icon svg{width:18px;height:18px;stroke-width:1.5}
.overview-layout{display:grid;grid-template-columns:minmax(0,1fr) 304px;grid-template-areas:"main calendar";gap:24px;align-items:start;margin-bottom:24px}.overview-main{grid-area:main;min-width:0;display:grid;gap:24px}.overview-layout .overview-metrics{margin:0!important}.overview-layout .study-planning{margin:0}.overview-calendar{grid-area:calendar;min-width:0;margin:0;padding:24px}.overview-main:has(>[data-overview-block=metrics]):has(>[data-overview-block=goals]){min-width:0}html[data-calendar-position=left] .overview-layout{grid-template-columns:304px minmax(0,1fr);grid-template-areas:"calendar main"}html[data-calendar-position=bottom] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "calendar"}html[data-show-calendar=off] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main"}html[data-show-week=off][data-show-goals=off] .overview-main{display:none}html[data-show-week=off][data-show-goals=off] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"calendar"}html[data-show-week=off][data-show-goals=off][data-show-calendar=off] .overview-layout{display:none}
html[data-widget-layout=blocks] .overview-layout .tl{min-height:120px;padding:24px 16px}html[data-widget-layout=blocks] .kpi-symbol{color:var(--ink)}.widget-calendar-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}.widget-calendar-heading h2{font-size:14px;font-weight:500;text-transform:capitalize;margin:0;text-align:center}.widget-calendar-heading button,.widget-calendar-footer button{border:0;background:transparent;box-shadow:none;padding:8px;min-height:36px;font-size:12px}.widget-calendar-heading svg{width:16px;height:16px}.widget-month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:24px 0 16px}.widget-month-grid>span{font-size:10px;color:var(--secondary);text-align:center;margin-bottom:4px}#pg .widget-month-grid .widget-month-day{min-height:0;min-width:0;width:100%;aspect-ratio:1;padding:0;border:0;border-radius:6px;box-shadow:none;font-size:12px;font-variant-numeric:tabular-nums}.widget-month-day.l0{background:var(--raised);color:var(--ink)}.widget-month-day[aria-current=date]{box-shadow:inset 0 0 0 1px currentColor!important}.widget-month-day[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:1px}.widget-month-day[data-future=true]{opacity:.5}.widget-calendar-footer{display:flex;justify-content:space-between;align-items:center;gap:8px}.widget-calendar-footer .activity-legend{gap:4px}.widget-calendar-footer .activity-legend i{width:10px;height:10px;border-radius:2px}.widget-month-detail{font-size:11px;line-height:1.6;color:var(--secondary);margin:16px 0 0;min-height:36px}html[data-calendar-position=bottom] .overview-calendar{width:100%;max-width:none}html[data-calendar-position=bottom] .widget-month-grid{max-width:448px;margin-inline:auto}html[data-calendar-position=bottom] .widget-month-detail{text-align:center}
html[data-show-date=off] [data-overview-block=date],html[data-show-clock=off] [data-overview-block=clock],html[data-show-time=off] [data-overview-block=time],html[data-show-calendar=off] [data-overview-block=calendar],html[data-show-week=off] [data-overview-block=week],html[data-show-metrics=off] [data-overview-block=metrics],html[data-show-goals=off] [data-overview-block=goals],html[data-show-last=off] [data-overview-block=last],html[data-show-continue=off] [data-overview-block=continue]{display:none!important}html[data-show-date=off][data-show-clock=off][data-show-time=off] .overview-context{display:none}html[data-show-metrics=off] .overview-metrics,html[data-show-goals=off] .study-planning{margin:0!important}
.reading-share-menu{position:relative;flex:none}.reading-share-menu>summary{list-style:none;display:grid;place-items:center;width:40px;min-height:40px;cursor:pointer;border-radius:12px}.reading-share-menu>summary::-webkit-details-marker{display:none}.reading-share-menu>summary:hover{background:var(--raised)}.reading-share-menu>summary:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.reading-share-menu>div{position:absolute;z-index:6;right:0;top:calc(100% + 8px);min-width:240px;max-width:calc(100vw - 48px);padding:8px;border:1px solid var(--rule);border-radius:16px;background:var(--surface);box-shadow:0 8px 24px #0002}.reading-share-menu button{display:flex;align-items:center;gap:12px;border:0;background:transparent;box-shadow:none;width:100%;text-align:left;font-size:14px;padding:12px}
.activity-day.level-4,.activity-legend .level-4{background:var(--calendar-4)}.activity-day.level-5,.activity-legend .level-5{background:var(--calendar-5)}
@media(max-width:1100px){.overview-layout,html[data-calendar-position=left] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "calendar"}html[data-calendar-position=left] .overview-layout{grid-template-areas:"calendar" "main"}.widget-month-grid{max-width:448px;margin-inline:auto}.widget-month-detail{text-align:center}}
@media(max-width:480px){.overview-title{gap:8px}.overview-title button{padding:8px 0}.overview-toggles{gap:16px 8px;font-size:12px}.overview-toggles .workspace-check{font-size:12px;gap:8px}.overview-calendar{padding:16px}.overview-context{grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:16px}.overview-context .card{padding:24px 16px;min-height:128px}.overview-editor{padding:16px}.widget-number{font-size:36px}}
.overview-title:empty{display:none}#hd [data-overview-customize]{display:inline-flex;align-items:center;gap:8px;border:0;box-shadow:none;background:transparent;padding:8px;font-size:12px;margin-left:auto}#hd [data-overview-customize] svg{width:16px;height:16px}html[data-widget-layout=blocks] .overview-layout .overview-metrics{margin:0!important}html[data-widget-layout=blocks] .overview-layout .card.tl{margin:0;box-shadow:none;min-height:120px;padding:24px 16px}.overview-layout .goal-summary{margin:0}.overview-context .card{box-shadow:none}
.library-title{display:none}#hd .reading-share-menu{margin-left:auto}#hd .reading-share-menu button{font-size:14px}#hd .reading-share-menu summary svg{width:20px;height:20px}
.time-widget .widget-number{font-size:clamp(22px,3vw,36px);white-space:nowrap;letter-spacing:-.04em}@media(max-width:480px){.overview-context .time-widget{grid-column:1/-1;min-height:104px}}
#hd .library-share{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-left:auto;background:transparent;box-shadow:none;border:0;padding:8px;font-size:14px}#hd .library-share svg{width:18px;height:18px}@media(max-width:480px){#hd .library-share{font-size:12px;max-width:200px}}
.recap-invitation{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 24px;padding:16px 24px}.recap-invitation p{font-size:14px;margin:0}.recap-invitation>div{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.recap-invitation button{font-size:12px;display:inline-flex;align-items:center;gap:8px}.recap-invitation svg{width:16px;height:16px}.recap-invitation output{font-size:12px}.recap-invitation[hidden]{display:none!important}@media(max-width:600px){.recap-invitation{align-items:flex-start;flex-direction:column;padding:16px}.recap-invitation>div{width:100%}}

.overview-main>[data-overview-block=week] .wk{margin:0}
html[data-show-week=off][data-show-goals=off] .overview-calendar{width:100%;max-width:448px;justify-self:center}
.manual-reading-entry{display:flex;justify-content:center;margin-block:16px}.manual-reading-entry button{display:inline-flex;align-items:center;gap:8px;font-size:14px}.manual-reading-entry svg{width:16px;height:16px}.manual-reading-dialog{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:24px;border:1px solid var(--rule);border-radius:24px;background:var(--surface);color:var(--ink)}.manual-reading-dialog::backdrop{background:#0008;backdrop-filter:blur(4px)}.manual-reading-dialog [hidden]{display:none!important}.manual-reading-dialog form{margin:0}.manual-reading-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;height:auto;min-height:0;padding:0;margin:0 0 24px;border:0;background:transparent}.manual-reading-heading h2{font-size:20px;margin:0}.manual-reading-book{font-size:12px;color:var(--secondary);margin:8px 0 0;overflow-wrap:anywhere}.manual-reading-heading>button{border:0;box-shadow:none;background:transparent;padding:8px;display:grid;place-items:center}.manual-reading-heading svg{width:18px;height:18px}.manual-reading-fields{display:grid;gap:16px}.manual-reading-dialog label{display:grid;gap:8px;font-size:14px;min-width:0}.manual-reading-dialog input{box-sizing:border-box;width:100%;min-width:0;background:var(--ground);color:var(--ink);border:1px solid var(--rule);border-radius:12px;padding:12px;font:inherit}.manual-reading-quantities{display:grid;grid-template-columns:1fr 1fr;gap:16px}.manual-reading-hint{font-size:12px;line-height:1.6;color:var(--secondary);margin:0}.manual-reading-position summary{font-size:12px;cursor:pointer;padding:8px 0}.manual-reading-position label{margin:8px 0 16px}.manual-reading-actions{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0;margin:24px 0 0;border:0;background:transparent;height:auto}.manual-reading-actions>div,.manual-reading-delete>div{display:flex;gap:12px;flex-wrap:wrap;justify-content:flex-end;margin-left:auto}.manual-reading-dialog button{font-size:14px}.manual-reading-error{font-size:12px;line-height:1.6;margin:16px 0 0}.manual-reading-delete{display:grid;gap:16px}.manual-reading-delete>p{margin:0}@media(max-width:420px){.manual-reading-dialog{padding:16px;border-radius:20px}.manual-reading-quantities{gap:12px}.manual-reading-actions{gap:8px}.manual-reading-dialog button{font-size:12px}}
`;var It=`/* Palette values are shared by the landing page, reader and dashboard. */
:root,html[data-theme="all-black"] {color-scheme:dark;--ground:#000000;--surface:#121212;--ink:#E4E4E7;--highlight:#3B82F6;--on-action:#101114}
html[data-theme="midnight-slate"]{color-scheme:dark;--ground:#0F172A;--surface:#1E293B;--ink:#F8FAFC;--highlight:#38BDF8;--on-action:#101114}
html[data-theme="deep-forest"]{color-scheme:dark;--ground:#141E1B;--surface:#1F2E29;--ink:#E2E8F0;--highlight:#34D399;--on-action:#101114}
html[data-theme="warm-sepia"]{color-scheme:light;--ground:#F5EFE6;--surface:#EAE0D5;--ink:#2C2621;--highlight:#D97706;--on-action:#19120a}
html[data-theme="soft-mist"]{color-scheme:light;--ground:#F8FAFC;--surface:#FFFFFF;--ink:#1E293B;--highlight:#2563EB;--on-action:#fff}
html[data-theme="all-white"]{color-scheme:light;--ground:#FFFFFF;--surface:#F4F4F5;--ink:#09090B;--highlight:#18181B;--on-action:#fff}
:root[data-theme]{
 --success:light-dark(#17623a,#4ade80);--danger:light-dark(#982e36,#f87171);--warning:light-dark(#795000,#e8bc75);
 --raised:color-mix(in srgb,var(--surface) 92%,var(--ink));--secondary:color-mix(in srgb,var(--ink) 76%,var(--surface));
 --rule:color-mix(in srgb,var(--ink) 25%,var(--surface));--brand:color-mix(in srgb,var(--highlight) 65%,var(--ink));--neutral:var(--on-action);
 --bg:var(--ground);--card:var(--surface);--card2:var(--raised);--tx:var(--ink);--mu:var(--secondary);--bd:var(--rule);--ac:var(--highlight);
 --rt-bg:var(--bg);--rt-card:var(--card);--rt-card2:var(--card2);--rt-tx:var(--tx);--rt-mu:var(--mu);--rt-bd:var(--bd);--rt-ac:var(--ac);
 --space-1:.25rem;--unit:.5rem;--space-3:.75rem;--space-4:1rem;--space-6:1.5rem;--space-8:2rem;
 --radius:.375rem;--radius-card:.625rem;--shadow:0 .5rem 2rem #0002;--fast:160ms;
 --z-base:0;--z-bar:5;--z-menu:16;--z-modal:24;--z-toast:32;
 --sans:Inter,"Segoe UI",system-ui,sans-serif;--mono:ui-monospace,monospace;--xs:.75rem;--sm:.875rem;--base:1rem;--lg:1.25rem;--xl:clamp(1.25rem,2vw,1.75rem);
 accent-color:var(--highlight);background:var(--ground);color:var(--ink)
}
*,*::before,*::after{box-sizing:border-box}
:where(main,section,article,aside,header,nav,.row,.grid,.bgrid,.bi)>*{min-width:0}
:focus-visible{outline:3px solid var(--brand);outline-offset:2px}
.skip-link,.sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%)}
.skip-link:focus{position:fixed;inset:.5rem auto auto .5rem;width:auto;height:auto;clip-path:none;padding:.75rem;background:var(--surface);color:var(--ink);z-index:var(--z-toast)}
.theme-select{min-height:2.25rem;max-width:11rem;padding:.25rem .5rem;border:1px solid var(--rule);border-radius:var(--radius);background:var(--surface);color:var(--ink)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

:root{--ease:cubic-bezier(.22,1,.36,1);--reading-font:var(--sans);--reading-size:18px;--reading-line:1.75;--radius-control:10px;--radius-panel:18px;--duration-fast:160ms}
html[data-motion=off] *,html[data-motion=off] *::before,html[data-motion=off] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}

html[data-theme="paper-light"]{color-scheme:light;--ground:#f7f4ed;--surface:#efebe3;--ink:#30332f;--highlight:#426d62;--on-action:#f3f5f1}
html[data-theme="editorial-sepia"]{color-scheme:light;--ground:#eee3cf;--surface:#e5d8bd;--ink:#3d3429;--highlight:#795734;--on-action:#f7f0e4}
html[data-theme="soft-night"]{color-scheme:dark;--ground:#1b1e20;--surface:#24282b;--ink:#e4e5df;--highlight:#93bfb0;--on-action:#19221e}

:root[data-theme]{--soft-shadow:5px 5px 12px light-dark(#00000018,#00000048),-4px -4px 10px light-dark(#ffffffb0,#ffffff08);--soft-inset:inset 3px 3px 7px light-dark(#00000018,#00000040),inset -3px -3px 7px light-dark(#ffffffa0,#ffffff08)}
`;var Lt=`<!doctype html>
<html lang="pt-BR" data-readtrack>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>ReadTrack</title>
    <link
      rel="icon"
      type="image/svg+xml"
      href="data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2032%2032%27%3E%3Crect%20width=%2732%27%20height=%2732%27%20rx=%277%27%20fill=%27%23000%27/%3E%3Cpath%20d=%27M16%209.5c-2-1.6-5-2.2-8-2v14.5c3-.2%206%20.4%208%202%202-1.6%205-2.2%208-2V7.5c-3-.2-6%20.4-8%202z%27%20fill=%27none%27%20stroke=%27%23fff%27%20stroke-width=%271.8%27%20stroke-linejoin=%27round%27/%3E%3Cpath%20d=%27M16%209.5V24%27%20stroke=%27%23fff%27%20stroke-width=%271.8%27/%3E%3C/svg%3E"
    />
    <link
      rel="icon"
      type="image/png"
      sizes="64x64"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEVklEQVR4nOyb3UtUWxjGH+eoh+NR/IBzlIPgEel4rNRUMCUVo7uCLgpM0gzEiK4FPyChQhHRC/8A0QsvnIsuSqjbRFEUTEfJ1LALwY8M/Bg0DS3tfdc0shu3zp41k+le+wePsz/Wnj3r2e9a273evYJhjCukq6Rs0j+kWNKfOFl8Ii2RFkhDpBekV94OCjpiXzCpglQHV6VPI2zGY1I76YteAT0DbKQi0hPSGZiDd6SHpKekPe0OPQNukTpIf8BcbJJuk55rN/7mUegmyU4KhfkIgSuyp0kT7o3aCEgjDcJ8V96TLdIl0iivuA3gSBgnnYUavCFdIH21fd9wD+pUnjkPV51FBESQ3pP+glp8JJ3hez13fKpVnvmbdIMNKIS65LAB/0Jd/lfdgDjuBD+TfoePJCYmora2FtnZ2YiLi0NsbCzW19fhdDqFlpeXMTMzA4fDgeHhYfG5tbVl6LvDwsKQkZGBrKws8ZmUlISYmBhERkYKRUREYGlpCYuLixgaGkJjYyNmZ2chgZMN2IMEnZ2dKC0tNVx+e3sbdrsdra2tGB0d1S2TmpqK6upqFBUVISQkBEbp6OhAeXk5ZLBBkpSUFJ/Kh4aGoqysDCMjI+jt7UVeXt7+voKCAvT392N8fBwlJSU+VZ5JS0uDLMEIABsbG+KqRkVFITo6WoQrh/Fh5Ofno6+vD21tbWK9oqLC6zk2NzexsrKC1dVVrK2tiaYRHh4OfwmIAdPT0+IqamET+Crn5uaisLAQOTk5B447quIDAwPo6enB4OCgiA6uvBbuV7iP8JeAGKAH/+Du7m4hJj4+HsXFxaLSycnJusdMTk6ivb0dXV1dmJ+fx3Eg3QcEBQX5VH5ubg4tLS2ivTY3Nx/Y39TUhPT0dFHGSOV9Pf9hSBuwtyd18xB3g6qqKkxNTe1v4+Wamhrs7OwY/h7Z83si3QT8vQLcceotH9f53UhHgFmwDIDiWAZAcSwDoDiWAVAcywAojmUAFMcyAIpjGQDFsQyA4ihvgPSgqHZUlhMUvK6XHOWMEafD+NPX5GhmZqaQXnI0UAR0VJh/GIuTIIw2W/Qzk6P+IN0ExsbGfCrvmRzV5vV42Z/kKKfJZJFOjyckJKCysnI/M2uz2QwnR2XwTI7u7u6K7RMTE2hoaMDCwgJkkDbAG0aSo0fhLTkaKH6aAZ6c1OTosRnghvuC+vp60Xy42TAczpwwraur8yk/GAiO3QA3fIfghCjDbZjD/Fcg/ZKUSXByDH6AunywDKA/DqiLgw14BnWxcyfIek3KgFrw//IXOAL4NvgE6vGI/7gf6VSLAnH1ecH9NMhRwC/bGntgP91wHcvcK9rHYb4b3IW54UfIO3BNEBN4zht8C5cR1+GaZ2cm+Mrz9KAfJk4e9rId9wU8gfI/mAOeOsuTJg+M4hw2IsRjVudI9+GagHxa4d/+AK666A5hGX3d8jLpGukiTv70eR5IGCC9JPV6O+gbAAAA//+1qKcwAAAABklEQVQDAM79hW8GFQIfAAAAAElFTkSuQmCC"
    />
    
  <script src="src/theme.js"><\/script><meta name="robots" content="noindex,follow"></head>
  <body><a class="skip-link" href="#principal">Pular para o conte\xFAdo principal</a>
    <div class="app">
      <button type="button" id="drawer-toggle" aria-expanded="false" aria-controls="nv">Menu</button><nav aria-label="Se\xE7\xF5es do ReadTrack" id="nv"></nav>
      <main id="principal" tabindex="-1">
        <header id="hd"></header>
        <section id="pg"></section>
      </main>
    </div>
    <dialog id="mdl" aria-labelledby="form-title"></dialog>
    <script>
      /*
       * ReadTrack: acompanhamento de leitura.
       * Arquivo \xFAnico, sem backend. Os dados ficam no IndexedDB do navegador.
       *
       * Organiza\xE7\xE3o deste script (de cima para baixo):
       *   1. Estado e utilit\xE1rios     S, save, dk, fmtT, esc, pct ...
       *   2. Timer / Pomodoro         T, tStart, tPause, tSkip, tick
       *   3. Telas                    vDash, vLib, vRead, vStats, vHist, vBook, vGoals, vSet
       *   4. Tema e renderiza\xE7\xE3o      applyTheme, render, go
       *   5. Mapa da semana
       *   6. Dicas ao passar o mouse  m\xF3dulo tooltips.js e atributo data-tip
       *   7. Eventos e inicializa\xE7\xE3o  cliques (data-act), formul\xE1rios, importar/exportar
       */
      // Estado, armazenamento local e utilit\xE1rios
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
          done: 'Conclu\xEDdo',
          dropped: 'Abandonado',
        },
        RG = {
          c: 'Personalizado',
          365: '\xDAltimos 12 meses',
          7: '\xDAltimos 7 dias',
          30: '\xDAltimos 30 dias',
          90: '\xDAltimos 90 dias',
          y: 'Este ano',
          all: 'Todo o per\xEDodo',
        };
      const GT = {
        pagesDay: 'P\xE1ginas por dia',
        minDay: 'Minutos por dia',
        hoursWeek: 'Horas por semana',
        booksMonth: 'Livros por m\xEAs',
        booksYear: 'Livros por ano',
      };
      const NAV = [
          ['dash', '', 'Vis\xE3o geral'],
          ['lib', '', 'Biblioteca'],
          ['read', '', 'Sess\xF5es'],
          ['reader', '', 'Leitor de PDF'],
          ['stats', '', 'Estat\xEDsticas'],
          ['hist', '', 'Hist\xF3rico'],
          ['set', '', 'Configura\xE7\xF5es'],
        ],
        PT = {
          dash: 'Vis\xE3o geral',
          lib: 'Minha biblioteca',
          read: 'Sess\xF5es de leitura',
          pomo: 'Sess\xF5es de leitura',
          stats: 'Estat\xEDsticas',
          hist: 'Hist\xF3rico',
          goals: 'Metas',
          set: 'Configura\xE7\xF5es',
          book: 'Livro',
          bookhist: 'Hist\xF3rico do livro',
          artd: 'Artigo',
        };
      let mk = 'book', // tipo do formul\xE1rio aberto: 'book' ou 'art'
        lt = 'all', // aba da biblioteca: 'all', 'book' ou 'art'
        wo = 0, // semana exibida na Vis\xE3o geral (0 = esta, -1 = passada...)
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
      // Livros e artigos t\xEAm o mesmo formato; as sess\xF5es guardam o id de qualquer um dos dois em bookId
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
        const title=T.running ? t + ' \xB7 ReadTrack' : 'ReadTrack';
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
      ) => \`<div class="card book\${full ? ' full c' : ''}" data-kind="\${b.kind==='article'?'article':'book'}" data-status="\${esc(b.status)}"><div class="cov\${b.cover ? '' : ' generated-cover'}" style="--cover-hue:\${parent.readTrackCover(b).hue}">\${b.cover ? \`<img src="\${esc(parent.safeReadTrackCover(b.cover))}" alt="Capa de \${esc(b.title)}" loading="lazy" decoding="async">\` : \`<span aria-hidden="true">\${parent.readTrackCover(b).symbol}</span>\`}</div><div class="bi"><small class="document-kind"><span class="document-type">\${b.kind==='article'?'Artigo':'Livro'}</span>\${b.category?' \xB7 '+esc(b.category):''}</small><b><button data-act="\${b.kind === 'article' ? 'opena' : 'open'}" data-id="\${esc(b.id)}" style="cursor:pointer">\${esc(b.title)}</button></b><div class="mu">\${esc(b.author)}</div><div class="bar" role="progressbar" aria-label="Progresso de leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\${pct(b)}"><i style="width:\${pct(b)}%"></i></div>
<div class="mu">\${pct(b)}% \xB7 \${full ? \`<input class="pg" type="number" min="0" max="\${b.totalPages||''}" value="\${b.currentPage}" data-id="\${esc(b.id)}">\` : b.currentPage} / \${b.totalPages||'\u2014'} p\xE1g.\${full ? ' \xB7 ' + ST[b.status] : ''}</div>
<div class="row"><button class="sm pri" data-act="go" data-id="\${esc(b.id)}">\${full ? 'Ler' : 'Continuar leitura'}</button>\${full ? \`<button class="sm" data-act="\${b.kind==='article'?'edita':'edit'}" data-id="\${esc(b.id)}">Editar</button><button class="sm" data-act="hist" data-id="\${esc(b.id)}">Hist\xF3rico</button><button class="sm" data-act="del" data-id="\${esc(b.id)}">Excluir</button>\` : ''}</div></div></div>\`;
      const tile = (k, l, detail = "") =>
        \`<div class="card tl"><span class="kpi-symbol" aria-hidden="true">\${/Tempo|hora/i.test(l)?navIcons.read:/P\xE1ginas/i.test(l)?navIcons.file:/Dias|sequ\xEAncia/i.test(l)?navIcons.hist:/Metas/i.test(l)?navIcons.goals:navIcons.book}</span><div class="mu">\${l}</div><div class="k">\${k}</div>\${detail ? \`<small>\${detail}</small>\` : ""}</div>\`;
      // Vis\xE3o geral
      function vDash(lastReading = "") {
        const doing = [...S.books, ...S.articles].filter((b) => b.status === 'doing');
        return \`<div class="overview-title"><button type="button" data-overview-customize aria-expanded="false" aria-controls="overview-editor">\${navIcons.set}<span>Personalizar</span></button></div><section id="overview-editor" class="card overview-editor" hidden aria-label="Personalizar vis\xE3o geral"></section>
<div class="overview-context"><section class="card date-widget" data-overview-block="date" aria-label="Data atual"></section><section class="card clock-widget" data-overview-block="clock" aria-label="Hor\xE1rio local"></section><section class="card time-widget" data-overview-block="time" aria-label="Tempo de leitura acumulado"></section></div>
<div class="overview-layout"><div class="overview-main"><div class="study-planning" data-overview-block="goals">\${goalSummary()}</div><section data-overview-block="week">\${weekMap()}</section></div><section class="card overview-calendar" data-overview-block="calendar" aria-label="Calend\xE1rio de leitura"></section></div>
<section class="card activity-widget" data-activity-widget aria-label="Mapa anual de leitura"></section><section data-overview-block="last">\${lastReading}</section><section data-overview-block="continue"><h3>Continuar lendo</h3>\${doing.length ? \`<div class="bgrid">\${doing.map((b) => bcard(b, false)).join('')}</div>\` : '<div class="card mu">Nada em andamento. Cadastre um livro ou artigo na biblioteca.</div>'}</section>\`;
      }
      // Biblioteca: livros e artigos juntos, separados por abas (v\xEDdeos podem entrar aqui no futuro)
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
      const categoryField = (value="Outros") => \`<label>Categoria<select name="cat" required><option value="" disabled\${!value?' selected':''}>Escolha uma categoria</option>\${value&&!parent.readTrackCategories.includes(value)?\`<option value="" selected disabled>\${esc(value)} \xB7 escolha uma categoria</option>\`:''}\${parent.readTrackCategories.map(category=>\`<option value="\${esc(category)}"\${category===value?' selected':''}>\${esc(category)}</option>\`).join('')}</select></label>\`;
      const shelfBook = b => \`<button type="button" class="shelf-book" data-act="\${b.kind==='article'?'opena':'open'}" data-id="\${esc(b.id)}" aria-label="Abrir \${esc(b.title)}\${b.author?' \xB7 '+esc(b.author):''}" data-tip-heading="\${esc(b.title)}" data-tip="\${esc(b.author||'')}\${b.author?' \xB7 ':''}\${pct(b)}% lido"><span class="cov\${b.cover?'':' generated-cover'}" style="--cover-hue:\${parent.readTrackCover(b).hue}">\${b.cover?\`<img src="\${esc(parent.safeReadTrackCover(b.cover))}" alt="" loading="lazy" decoding="async">\`:\`<span aria-hidden="true">\${parent.readTrackCover(b).symbol}</span>\`}</span></button>\`;
      const libraryCards = () => {
        const items=sortL([...(lt==='art'?[]:fl()),...(lt==='book'?[]:fa().map(article=>({...article,kind:'article'})))]);
        if(!items.length)return '<p class="card mu">Nenhuma leitura encontrada. Adicione um livro ou artigo ou ajuste os filtros.</p>';
        if(document.documentElement.dataset.libraryView==='cards')return \`<div class="bgrid">\${items.map(item=>bcard(item,true)).join('')}</div>\`;
        const groups=[['doing','Lendo agora'],['todo','Pr\xF3ximas leituras'],['done','Conclu\xEDdos'],['paused','Em pausa'],['dropped','Interrompidos']];
        return \`<div class="shelf-room">\${groups.map(([status,label])=>{
          const books=items.filter(b=>b.status===status);
          return books.length?\`<section class="book-shelf" aria-label="\${label}"><div class="shelf-heading"><h3>\${label}</h3>\${!fs?\`<button class="shelf-more" data-act="shelf-status" data-id="\${status}" aria-label="Ver estante \${label.toLowerCase()}">Ver estante \${navIcons.right}</button>\`:\`<span>\${books.length} leituras</span>\`}</div><div class="shelf-track">\${books.map(shelfBook).join('')}</div></section>\`:'';
        }).join('')}</div>\`;
      };
      const shareMenu = () => \`<details class="reading-share-menu"><summary aria-label="Op\xE7\xF5es de compartilhamento">\${navIcons.more}</summary><div><button type="button" data-reading-recap>\${navIcons.share} Compartilhar suas leituras</button></div></details>\`;
      function vLib() {
        const o = (a, v) =>
          a
            .map(([k, t]) => \`<option value="\${k}"\${v === k ? ' selected' : ''}>\${t}</option>\`)
            .join('');
        const nB = S.books.length,
          nA = S.articles.length,
          cnt = { all: nB + nA, book: nB, art: nA },
          showB = lt !== 'art',
          showA = lt !== 'book',
          tabs = KINDS.map(
            ([k, t]) =>
              \`<button class="tb\${lt === k ? ' on' : ''}" data-act="lt" data-id="\${k}">\${t}<span>\${cnt[k]}</span></button>\`,
          ).join('');
        return \`<div class="section-title library-title"><h2>Biblioteca</h2><button type="button" class="library-share" data-reading-recap>\${navIcons.share} Compartilhar suas leituras</button></div><div class="library-toolbar"><div class="library-view-switch" role="group" aria-label="Visual da biblioteca"><button type="button" data-library-view-choice="shelves" aria-pressed="\${document.documentElement.dataset.libraryView!=='cards'}">Estantes</button><button type="button" data-library-view-choice="cards" aria-pressed="\${document.documentElement.dataset.libraryView==='cards'}">Todos os livros</button></div><label class="library-search"><span class="sr-only">Buscar na biblioteca</span>\${navIcons.search}<input id="q" placeholder="Buscar na biblioteca" value="\${esc(q)}"></label>\${showB?'<button class="library-add" data-act="add">+ Livro</button>':''}\${showA?'<button class="library-add" data-act="adda">+ Artigo</button>':''}</div><output class="library-persistence" data-library-persistence role="status"></output><div class="library-filters"><div class="tabs">\${tabs}</div><label class="sr-only" for="fs">Filtrar por status</label><select id="fs"><option value="">Todos os status</option>\${o(Object.entries(ST),fs)}</select><label class="sr-only" for="so">Ordenar biblioteca</label><select id="so">\${o([['rec','Mais recentes'],['title','T\xEDtulo'],['prog','Progresso']],so)}</select></div><div id="library-items">\${libraryCards()}</div>\`;
      }
      const registrationHeader = title => \`<header class="registration-header"><h2 id="form-title">\${title}</h2><button type="button" data-act="close" aria-label="Fechar cadastro">\${navIcons.close}</button></header>\`;
      const registrationFooter = () => \`<footer class="registration-footer"><p id="registration-status" role="alert"></p><button type="button" data-act="close">Cancelar</button><button type="submit" class="pri">Salvar</button></footer>\`;
      const registrationProgress = b => \`<details class="registration-progress"><summary>Progresso e datas</summary><fieldset class="registration-section"><legend class="sr-only">Leitura</legend><div class="registration-grid"><label>Total de p\xE1ginas (opcional)<input name="total" type="number" min="1" value="\${b.totalPages||''}"></label><label>P\xE1gina atual<input name="cur" type="number" min="0" max="\${b.totalPages||''}" value="\${b.currentPage}"></label></div><label>Status<select name="st">\${Object.entries(ST).map(([k,v])=>\`<option value="\${k}"\${b.status===k?' selected':''}>\${v}</option>\`).join('')}</select></label><details class="registration-dates"\${b.startDate||b.finishDate?' open':''}><summary>Datas de leitura</summary><div class="registration-grid"><label>In\xEDcio<input name="sd" type="date" value="\${b.startDate||''}"></label><label>Conclus\xE3o<input name="fd" type="date" value="\${b.finishDate||''}"></label></div></details></fieldset></details>\`;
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
        return \`<div id="modal"><form id="bf" class="registration-form">\${registrationHeader(editing?'Editar livro':'Novo livro')}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o livro</legend><label class="registration-upload"><span>\${navIcons.folder} Adicionar PDF <small>Opcional</small></span><input name="pdf" type="file" accept="application/pdf,.pdf"></label><small id="pdf-info" role="status">\${esc(b.pdfName||'')}</small><label>T\xEDtulo<input name="title" required value="\${esc(b.title)}" placeholder="Nome do livro"></label><label>Autor<input name="author" value="\${esc(b.author)}" placeholder="Nome do autor"></label>\${categoryField(b.category||'Outros')}</fieldset><section class="online-covers" data-online-covers aria-label="Capas online"><div class="online-cover-heading"><label><input type="checkbox" data-cover-auto aria-label="Buscar capas automaticamente">Busca autom\xE1tica</label><button type="button" data-cover-search aria-label="Buscar capas online">\${navIcons.search} Buscar</button></div><small>Open Library: apenas t\xEDtulo e autor s\xE3o consultados online. Escolha a sua edi\xE7\xE3o.</small><p data-cover-status role="status"></p><div class="online-cover-results" data-cover-results></div></section><details class="registration-cover"><summary>Outras op\xE7\xF5es de capa</summary><fieldset class="cover-options"><legend class="sr-only">Capa do livro</legend><label for="cover-mode">Estilo<select id="cover-mode" name="coverMode">\${b.cover ? '<option value="current">Manter capa atual</option>' : ''}<option value="online"\${!b.cover&&(!b.coverMode||b.coverMode==='online')?' selected':''}>Buscar capa online</option><option value="generated"\${b.coverMode==='generated'?' selected':''}>Capa simples do ReadTrack</option><option value="custom"\${b.coverMode==='custom'?' selected':''}>Escolher uma imagem</option><option value="pdf"\${b.coverMode==='pdf'?' selected':''}>Usar primeira p\xE1gina do PDF</option></select></label><label id="cover-upload"\${b.coverMode==='custom'?'':' hidden'}>Imagem da capa<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"></label><p id="cover-feedback" role="status"></p></fieldset></details>
<details class="registration-bibliography"><summary>Dados bibliogr\xE1ficos</summary><fieldset class="registration-section"><legend class="sr-only">Cita\xE7\xE3o acad\xEAmica</legend><label>Editora<input name="publisher" value="\${esc(b.publisher||'')}"></label><div class="registration-grid"><label>Ano<input name="publicationYear" inputmode="numeric" pattern="[1-9][0-9]{3}" maxlength="4" value="\${esc(b.publicationYear||'')}"></label><label>Edi\xE7\xE3o<input name="edition" value="\${esc(b.edition||'')}"></label></div><label>ISBN<input name="isbn" value="\${esc(b.isbn||'')}"></label></fieldset></details>\${registrationProgress(b)}</div>\${registrationFooter()}</form></div>\`;
      }
      // Sess\xF5es de leitura e Pomodoro (telas)
      function tview() {
        const b = findItem(T.bookId),
          L = { work: 'Foco', short: 'Pausa curta', long: 'Pausa longa' };
        return \`<div class="card c\${focus ? ' fc' : ''}"><div class="mu">\${b ? esc(b.title) + ' \u2014 ' + esc(b.author) : 'Pomodoro livre (nada \xE9 salvo)'}</div>\${b ? \`<div class="bar" style="max-width:320px;margin:8px auto"><i style="width:\${pct(b)}%"></i></div><div class="mu">P\xE1g. \${b.currentPage}/\${b.totalPages||'\u2014'} \xB7 in\xEDcio da sess\xE3o: \${T.startPage}</div>\` : ''}
<div class="ringw"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="var(--bd)" stroke-width="8"/><circle id="ring" cx="100" cy="100" r="90" fill="none" stroke="var(--ac)" stroke-width="8" stroke-linecap="round" stroke-dasharray="565.5" transform="rotate(-90 100 100)"/></svg><div class="ringi"><div id="tmr" class="big">--:--</div><div class="badge">\${T.done ? 'Sess\xE3o conclu\xEDda' : L[T.mode]}</div></div></div>
<div class="mu">Leitura efetiva: <b id="rd"></b> \xB7 Ciclos: <b>\${T.cycles}/\${T.cycleTarget||S.set.cycles}</b></div><div class="row">\${T.done ? '' : \`<button class="pri" data-act="tog">\${T.running ? 'Pausar' : T.readMs || T.cycles || T.rem < dur(T.mode) ? 'Continuar' : 'Iniciar'}</button><button data-act="rst">Reiniciar</button><button data-act="skp"\${T.mode === 'work' && !T.readMs && !T.running ? ' disabled' : ''} data-tip="\${T.mode === 'work' ? 'Encerra o foco agora e come\xE7a o descanso.\\nO tempo lido at\xE9 aqui \xE9 contado.' : 'Encerra o descanso e volta para o foco.'}">\${T.mode === 'work' ? 'Ir para o descanso' : 'Pular descanso'}</button>\`}<button class="\${T.done ? 'pri' : ''}" data-act="fin">Finalizar sess\xE3o</button></div>
\${fin && b ? \`<div class="row"><label>Em que p\xE1gina voc\xEA parou?<input id="ep" type="number" min="0" max="\${b.totalPages||''}" value="\${b.currentPage}"></label><button class="pri" data-act="fok">Salvar sess\xE3o</button><button data-act="fno">Cancelar</button></div>\` : ''}</div>\`+(b && window.pdfReader?readingActions(b,true):'');
      }
      function startCard() {
        const op = [...S.books, ...S.articles].filter(
          (b) => b.status !== 'done' && b.status !== 'dropped',
        );
        if (!op.some(book=>book.id===sel)) sel=op[0]?.id || '';
        return \`<div class="card session-picker">\${op.length ? \`<fieldset><legend>Escolha sua leitura</legend><div class="session-books">\${op.map(book=>\`<button type="button" data-act="choose-reading" data-id="\${esc(book.id)}" aria-pressed="\${sel===book.id}"><strong>\${esc(book.title)}</strong>\${book.author ? \`<span>\${esc(book.author)}</span>\` : ''}<small>\${esc(book.category||'Sem categoria')}</small><small>P\xE1gina \${book.currentPage} \xB7 \${pct(book)}%</small></button>\`).join('')}</div></fieldset><div class="row"><button class="pri" data-act="start">Come\xE7ar sess\xE3o</button><button data-act="free">Pomodoro livre</button></div>\` : '<p class="mu">Cadastre um livro na biblioteca para iniciar uma sess\xE3o.</p>'}</div>\`;

      }
      function pset() {
        const f = (k, label, unit) => \`<div class="duration-card"><label for="duration-\${k}">\${label}</label><div class="duration-stepper"><input id="duration-\${k}" type="number" min="1" max="\${k==='cycles'?24:240}" data-set="\${k}" value="\${S.set[k]}" aria-label="\${label}"><div><button type="button" data-step="1" data-target="\${k}"\${+S.set[k]>=(k==='cycles'?24:240)?' disabled':''} aria-label="Aumentar \${label.toLowerCase()}">\${navIcons.up}</button><button type="button" data-step="-1" data-target="\${k}"\${+S.set[k]<=1?' disabled':''} aria-label="Diminuir \${label.toLowerCase()}">\${navIcons.down}</button></div></div><small>\${unit}</small></div>\`;
        return \`<div class="row"><h3>Pomodoro</h3><button type="button" data-act="foc" aria-pressed="\${focus}">Entrar no modo foco</button></div><div class="row duration-presets">\${[25,45,50,60].map(n=>\`<button class="sm" aria-pressed="\${S.set.work==n}" data-act="pre" data-id="\${n}">\${n} min</button>\`).join('')}</div><div class="duration-grid">\${f('work','Foco','minutos')}\${f('short','Pausa curta','minutos')}\${f('long','Pausa longa','minutos')}\${f('cycles','Ciclos','por sess\xE3o')}</div>\${T&&!T.done&&(T.wStart!==null||T.readMs||T.cycles)?'<p class="mu">A etapa atual mant\xE9m seu tempo. Novas dura\xE7\xF5es valem nas pr\xF3ximas etapas; ciclos, na pr\xF3xima sess\xE3o.</p>':''}\`;
      }
      const vFocus = () => (T ? tview() : startCard());
      function vRead() {
        return \`<section class="session-layout"><h2>Sess\xF5es</h2>\${vFocus()}\${pset()}</section>\`;
      }
      // Estat\xEDsticas
      function chart(keys, vals, u) {
        const mx = Math.max(...vals, 1),
          w = 600 / keys.length;
        let b = '';
        vals.forEach((v, i) => {
          const h = (v / mx) * 120;
          b += \`<rect x="\${i * w + 1}" y="\${140 - h}" width="\${Math.max(w - 2, 1)}" height="\${h}" rx="2" fill="var(--ac)" tabindex="0" role="img" aria-label="\${esc(keys[i])}: \${v}\${u}" data-tip-heading="\${esc(keys[i])}" data-tip="\${v}\${u}"></rect>\`;
        });
        return \`<svg viewBox="0 0 600 170" width="100%" role="group" aria-label="Hist\xF3rico de leitura"><text x="0" y="12" font-size="11" fill="var(--mu)">m\xE1x \${mx}\${u}</text>\${b}<text x="0" y="162" font-size="11" fill="var(--mu)">\${keys[0]}</text><text x="600" y="162" font-size="11" text-anchor="end" fill="var(--mu)">\${keys[keys.length - 1]}</text></svg>\`;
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
        return \`<div class="section-title"><h2>Minha evolu\xE7\xE3o</h2>\${shareMenu()}</div><div class="row"><label class="sr-only" for="rg">Per\xEDodo</label><select id="rg">\${Object.entries(RG)
          .map(([k, v]) => \`<option value="\${k}"\${range == k ? ' selected' : ''}>\${v}</option>\`)
          .join('')}</select>
\${cdate()}<label class="sr-only" for="gp">Per\xEDodo da meta</label><select id="gp">\${[
          ['day', 'Por dia'],
          ['week', 'Por semana'],
          ['month', 'Por m\xEAs'],
        ]
          .map(([k, v]) => \`<option value="\${k}"\${grp === k ? ' selected' : ''}>\${v}</option>\`)
          .join('')}</select></div>
<div class="grid" style="margin-top:12px">\${tile(a.p, 'P\xE1ginas no per\xEDodo')}\${tile(
          S.sessions.reduce((x, s) => x + nonnegative(s.pagesRead), 0),
          'P\xE1ginas acumuladas',
        )}\${tile(fmtT(a.ms), 'Tempo no per\xEDodo')}\${tile(a.n ? fmtT(a.ms / a.n) : '\u2013', 'Tempo m\xE9dio por sess\xE3o')}
\${tile(a.ms ? (a.p / (a.ms / 36e5)).toFixed(1) : '\u2013', 'P\xE1ginas por hora')}\${tile(a.n ? (a.p / a.n).toFixed(1) : '\u2013', 'P\xE1ginas por sess\xE3o')}\${tile((a.p / span).toFixed(1), 'P\xE1ginas por dia')}\${tile(streak(), 'Dias consecutivos')}\${tile(best ? best[1] : '\u2013', 'Melhor dia', best ? 'p\xE1ginas \xB7 '+best[0].split('-').reverse().join('/') : '')}\${tile(a.c, 'Ciclos Pomodoro')}\${tile(bestStreak(), 'Maior sequ\xEAncia')}\${tile(S.goals.filter((g) => g.manual || gval(g) >= g.target).length, 'Metas conclu\xEDdas')}</div>
<h3>P\xE1ginas lidas</h3><div class="card">\${chart(
          ks,
          ks.map((k) => pg[k] || 0),
          ' p\xE1g.',
        )}</div><h3>Minutos de leitura</h3><div class="card">\${chart(
          ks,
          ks.map((k) => Math.round(mn[k] || 0)),
          ' min',
        )}</div>
<h3>Tempo por livro</h3><div class="card">\${bdist(all)}</div><h3>Livros conclu\xEDdos por m\xEAs</h3><div class="card">\${bmonth()}</div><h3>Metas \xD7 resultados</h3><div class="card">\${gcmp()}</div>\`;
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
              return \`<div class="mu">\${esc(b ? b.title : '(removido)')} \xB7 \${fmtT(v)}</div><div class="bar"><i style="width:\${(v / mx) * 100}%"></i></div>\`;
            })
            .join('') || '<span class="mu">Sem sess\xF5es no per\xEDodo.</span>'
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
          : '<span class="mu">Nenhum livro conclu\xEDdo com data registrada.</span>';
      };
      // Injected from the shared scale module when the dashboard is assembled.
      const activityLevel = /*ACTIVITY_LEVEL*/null;
      const activityLabels = /*ACTIVITY_LABELS*/[];
      const activityLegend = () => \`<div class="calendar-legend" aria-label="Tempo de leitura por dia">\${activityLabels.map((label,level)=>\`<span><i class="calendar-key level-\${level}" aria-hidden="true"></i>\${label}</span>\`).join('')}</div>\`;
      // Hist\xF3rico e calend\xE1rio
      function vHist() {
        const rs = rstart(range),
          h = S.sessions
            .filter((x) => x.startTime >= rs && x.startTime <= rend() && (!hb || x.bookId === hb))
            .sort((x, y) => y.startTime - x.startTime);
        return \`<h2>Hist\xF3rico</h2>\${vGoals()}<details id="session-history"><summary>Hist\xF3rico de sess\xF5es</summary><div class="row"><label class="sr-only" for="rg">Per\xEDodo</label><select id="rg">\${Object.entries(RG)
          .map(([k, v]) => \`<option value="\${k}"\${range == k ? ' selected' : ''}>\${v}</option>\`)
          .join(
            '',
          )}</select>\${cdate()}</div><label class="sr-only" for="hb">Filtrar hist\xF3rico por livro</label><select id="hb"><option value="">Todos os livros e artigos</option>\${[...S.books, ...S.articles].map((b) => \`<option value="\${esc(b.id)}"\${hb === b.id ? ' selected' : ''}>\${esc(b.title)}</option>\`).join('')}</select>
<div class="card" style="margin-top:8px">\${
          h
            .map((s) => {
              const b = findItem(s.bookId);
              return \`<div class="hi"><span><b>\${esc(b ? b.title : '(livro removido)')}</b><br><span class="mu">\${sessionDateLabel(s)} \xB7 \${s.source==='manual'?'Registro manual':\`p\xE1gs. \${s.startPage}\u2192\${s.endPage}\`}</span></span><span class="mu">\${fmtT(s.duration)} \xB7 \${s.pagesRead} p\xE1g. \xB7 \${s.source==='manual'?'Manual':(s.pomodoroCycles || 0)+' ciclos'}\${s.completed === false ? ' \xB7 interrompida' : ''} \${s.source==='manual'?sessionEditButton(s):\`<button class="sm" data-act="dels" data-id="\${esc(s.id)}">\xD7</button>\`}</span></div>\`;
            })
            .join('') || '<span class="mu">Nenhuma sess\xE3o registrada neste per\xEDodo.</span>'
        }</div></details><h3>Livros e metas</h3><div class="card">\${btl()}</div>\`;
      }
      const cdate = () =>
        range === 'c'
          ? \`<input type="date" id="rf" value="\${rf}"><input type="date" id="rt" value="\${rt}">\`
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
              return \`<div class="mu">\${esc(g.name || GT[g.type])}: \${v} de \${g.target} (\${p}%)</div><div class="bar"><i style="width:\${p}%"></i></div>\`;
            })
            .join('') || '<span class="mu">Defina metas para compar\xE1-las com os resultados.</span>'
        );
      }
      function btl() {
        const rs = dk(rstart(range)),
          re = range === 'c' && rt ? rt : '9999',
          ev = [];
        S.books.forEach((b) => {
          if (hb && b.id !== hb) return;
          if (b.startDate && b.status !== 'todo')
            ev.push({ d: b.startDate, t: 'In\xEDcio da leitura', n: b.title });
          if (b.status === 'done' && b.finishDate)
            ev.push({ d: b.finishDate, t: 'Livro conclu\xEDdo', n: b.title });
        });
        if (!hb)
          S.goals.forEach((g) => {
            if (g.doneAt) ev.push({ d: g.doneAt, t: 'Meta alcan\xE7ada', n: g.name || GT[g.type] });
          });
        return (
          ev
            .filter((e) => e.d >= rs && e.d <= re)
            .sort((a, b) => b.d.localeCompare(a.d))
            .map(
              (e) =>
                \`<div class="hi"><span><b>\${esc(e.n)}</b></span><span class="mu">\${e.t} \xB7 \${e.d.split('-').reverse().join('/')}</span></div>\`,
            )
            .join('') || '<span class="mu">Nenhum evento no per\xEDodo.</span>'
        );
      }
      // Detalhe do livro
      // Anota\xE7\xF5es e lista de sess\xF5es (usadas na p\xE1gina do livro e na do artigo)
      function bTail(book) {
        const items = book.pdfKey ? parent.readTrackHighlights(book.pdfKey) : [];
        const rows = items.slice().sort((a,b)=>a.page-b.page || a.rects[0][1]-b.rects[0][1]).map(note =>
          \`<tr><td>P\xE1gina \${esc(String(note.page))}</td><td><blockquote>\${esc(note.text)}</blockquote></td><td>\${esc(note.comment || "\u2014")}</td></tr>\`);
        return \`<section class="book-highlights"><h3>Destaques e coment\xE1rios</h3>\${rows.length ? '<table><thead><tr><th scope="col">Refer\xEAncia</th><th scope="col">Destaque</th><th scope="col">Coment\xE1rio</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>' : '<p class="mu">Nenhum destaque neste documento.</p>'}</section>\`;
      }
      const manualReadingButton = book => \`<div class="manual-reading-entry"><button type="button" data-manual-reading data-book-id="\${esc(book.id)}">\${navIcons.plus} Registrar leitura</button></div>\`;
      const sessionDateLabel = session => new Date(session.startTime).toLocaleString('pt-BR',session.source==='manual'?{dateStyle:'short'}:{dateStyle:'short',timeStyle:'short'});
      const sessionEditButton = session => session.source==='manual'?\`<button type="button" class="sm" data-manual-edit="\${esc(session.id)}">Editar registro</button>\`:'';
      function vBookHistory() {
        const book = findItem(ob);
        if (!book) return vLib();
        const sessions = S.sessions.filter(session=>session.bookId===book.id)
          .sort((a,b)=>b.startTime-a.startTime);
        return \`<div class="row"><button data-act="\${book.kind==='article'?'opena':'open'}" data-id="\${esc(book.id)}">Voltar ao documento</button></div>
          <h2>\${esc(book.title)}</h2>\${manualReadingButton(book)}\${bTail(book)}
          <details id="session-history"><summary>Sess\xF5es deste documento</summary>
          \${sessions.map(session=>\`<div class="card"><time>\${sessionDateLabel(session)}</time><p>\${session.source==='manual'?\`\${session.pagesRead} p\xE1ginas \xB7 Registro manual\`:\`P\xE1ginas \${session.startPage}\u2013\${session.endPage}\`} \xB7 \${fmtT(session.duration)}</p>\${sessionEditButton(session)}</div>\`).join('') || '<p class="mu">Nenhuma sess\xE3o registrada para este documento.</p>'}</details>\`;
      }
      function vBook() {
        const b = findItem(ob);
        if (!b) return vLib();
        const ss = S.sessions
            .filter((x) => x.bookId === b.id)
            .sort((x, y) => y.startTime - x.startTime),
          a = agg(ss);
        return \`<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">\u2039 Biblioteca</button></div>\${bcard(b, true)}\${manualReadingButton(b)}<div class="bst">\${tile(a.p, 'P\xE1ginas em sess\xF5es')}\${tile(fmtT(a.ms), 'Tempo de leitura')}\${tile(a.n, 'Sess\xF5es')}\${tile(esc(b.category || '\u2013'), 'Categoria')}</div>\${bTail(b)}\`;
      }

      // Artigos (textos criados a partir de livros): cart\xE3o, formul\xE1rio e p\xE1gina de leitura (a lista fica na Biblioteca)
      const srcChips = (a) =>
        [
          ...(a.sources || []).map((i) => (S.books.find((b) => b.id === i) || {}).title),
          ...(a.otherSources || '').split(',').map((x) => x.trim()),
        ]
          .filter(Boolean)
          .map((t) => \`<span class="chip">\${esc(t)}</span>\`)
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
        return \`<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">\u2039 Biblioteca</button></div>
\${bcard({...a,kind:'article'},true)}\${manualReadingButton(a)}
<article class="article-reading">
\${srcChips(a) ? \`<div class="art-src">Baseado em \${srcChips(a)}</div>\` : ''}
\${a.summary ? \`<p class="art-sum">\${esc(a.summary)}</p>\` : ''}</article>
<div class="bst">\${tile(g.p, 'P\xE1ginas em sess\xF5es')}\${tile(fmtT(g.ms), 'Tempo de leitura')}\${tile(g.n, 'Sess\xF5es')}\${tile(esc(a.category || '\u2013'), 'Categoria')}</div>
\${bTail(a)}\`;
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
        return \`<div id="modal"><form id="bf" class="registration-form" data-k="art">\${registrationHeader(editing?'Editar artigo':'Novo artigo')}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o artigo</legend><label>T\xEDtulo<input name="title" required value="\${esc(b.title)}" placeholder="Nome do artigo"></label>\${categoryField(b.category||'Outros')}<label>Resumo<textarea name="sum" rows="4" placeholder="Ideias principais do artigo">\${esc(b.summary||'')}</textarea></label></fieldset><details class="registration-sources"\${(b.sources||[]).length||b.otherSources?' open':''}><summary>Fontes e livros de origem <small>Opcional</small></summary><fieldset class="srcs"><legend class="sr-only">Livros de origem</legend>\${S.books.length?S.books.map(x=>\`<label class="ck"><input type="checkbox" name="src" value="\${esc(x.id)}"\${(b.sources||[]).includes(x.id)?' checked':''}>\${esc(x.title)}</label>\`).join(''):'<p class="mu">Nenhum livro cadastrado.</p>'}</fieldset><label>Outras fontes<input name="osrc" value="\${esc(b.otherSources||'')}" placeholder="Separe as fontes por v\xEDrgula"></label></details>\${registrationProgress(b)}</div>\${registrationFooter()}</form></div>\`;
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
        const periods = {pagesDay:'Hoje', minDay:'Hoje', hoursWeek:'Esta semana', booksMonth:'Este m\xEAs', booksYear:'Este ano'};
        const units = {pagesDay:'p\xE1g.', minDay:'min', hoursWeek:'h', booksMonth:'livros', booksYear:'livros'};
        const goals = S.goals.map(goal => {
          return {goal,...goalProgress(goal)};
        }).sort((a,b) => Number(a.percent >= 100) - Number(b.percent >= 100));
        return \`<section class="card goal-summary" aria-labelledby="goal-summary-title"><div class="goal-summary-heading"><div><h2 id="goal-summary-title">Suas metas</h2><p>Progresso do per\xEDodo atual</p></div><div class="goal-summary-controls"><button type="button" class="goal-summary-add" data-goal-calendar aria-label="Calend\xE1rio das metas" title="Calend\xE1rio das metas">\${navIcons.hist}</button>\${goals.length ? '<button type="button" class="sm" data-act="manage-goals">Ver todas</button>' : ''}<button type="button" class="goal-summary-add" data-quick-goal aria-label="Criar meta" title="Criar meta">\${navIcons.plus}\${goals.length ? '' : '<span>Criar meta</span>'}</button></div></div>\${goals.length ? \`<div class="goal-summary-items">\${goals.slice(0,3).map(({goal,value,percent}) => {
          const name = goal.name || GT[goal.type];
          const state = goal.manual ? 'Conclu\xEDda manualmente' : percent >= 100 ? 'Conclu\xEDda' : goal.deadline && goal.deadline < dk(Date.now()) ? 'Prazo encerrado' : periods[goal.type];
          return \`<div class="goal-summary-item"><div class="goal-summary-label"><strong>\${esc(name)}</strong><span>\${percent}%</span></div><div class="goal-summary-bar" role="progressbar" aria-label="\${esc(name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\${percent}" aria-valuetext="\${value} de \${goal.target} \${units[goal.type]}. \${state}"><i style="width:\${percent}%"></i></div><div class="goal-summary-detail"><span>\${value} de \${goal.target} \${units[goal.type]}</span><span>\${state}</span></div></div>\`;
        }).join('')}</div>\${goals.length > 3 ? \`<p class="goal-summary-more">Mostrando 3 de \${goals.length} metas</p>\` : ''}\` : '<p class="goal-summary-empty">Defina uma meta simples para acompanhar seu ritmo de leitura.</p>'}</section>\`;
      }
      function vGoals() {
        return \`<section class="goals" id="goals"><h2 tabindex="-1">Metas</h2><div class="row"><label class="sr-only" for="gt">Tipo de meta</label><select id="gt">\${Object.entries(GT)
          .map(
            ([k, v]) => \`<option value="\${k}"\${EG().type === k ? ' selected' : ''}>\${v}</option>\`,
          )
          .join(
            '',
          )}</select><label class="sr-only" for="gname">Nome da meta</label><input id="gname" placeholder="Nome da meta" value="\${esc(EG().name || '')}"><label class="sr-only" for="gdl">Prazo</label><input id="gdl" type="date" title="Prazo" value="\${EG().deadline || ''}"><label class="sr-only" for="gn">Valor da meta</label><input id="gn" type="number" min="1" placeholder="Valor" style="width:90px" value="\${EG().target || ''}"><button class="pri" data-act="addg">\${eg ? 'Salvar meta' : 'Adicionar'}</button>\${eg ? '<button data-act="ceg">Cancelar</button>' : ''}</div>
<div style="margin-top:14px;display:grid;gap:10px">\${
          S.goals
            .map((g) => {
              const {value:v,percent:p} = goalProgress(g);
              if (p >= 100 && !g.doneAt) {
                g.doneAt = dk(Date.now());
                save();
              }
              return \`<div class="card"><b>\${esc(g.name || GT[g.type])}</b> <span class="mu">\${GT[g.type]}\${g.deadline ? ' \xB7 prazo ' + g.deadline.split('-').reverse().join('/') : ''} \xB7 \${p >= 100 ? 'Conclu\xEDda' : g.deadline && g.deadline < dk(Date.now()) ? 'Vencida' : 'Em andamento'}</span><div class="row"><svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--bd)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ac)" stroke-width="6" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="\${163.4 * (1 - p / 100)}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="13" fill="var(--tx)">\${p}%</text></svg><div class="mu">\${v} / \${g.target}<div class="row" style="margin-top:4px"><button class="sm" data-act="edg" data-id="\${esc(g.id)}">Editar</button>\${p >= 100 ? '' : \`<button class="sm" data-act="cmp" data-id="\${esc(g.id)}">Concluir</button>\`}<button class="sm" data-act="delg" data-id="\${esc(g.id)}">Remover</button></div></div></div></div>\`;
            })
            .join('') || '<div class="card mu">Nenhuma meta definida.</div>'
        }</div></section>\`;
      }
      // Configura\xE7\xF5es (apar\xEAncia, modo foco e dados)
      function vSet() {
        const modes=[['lado','Lateral'],['mini','Lateral compacta'],['topo','Topo'],['topo-mini','Topo compacto']];
        const accents=[['default','Do tema'],['blue','Azul'],['green','Verde'],['violet','Violeta'],['amber','\xC2mbar'],['rose','Rosa']];
        return \`<div class="settings-page">
          <section class="settings-section"><div class="settings-heading"><h2>Apar\xEAncia</h2><p>Seu espa\xE7o de leitura.</p></div><div class="settings-card">
            <label class="setting-row"><span>Tema</span><select class="theme-select" aria-label="Tema da interface"></select></label>
            <fieldset class="accent-options"><legend>Cor dos bot\xF5es</legend>\${accents.map(([id,label])=>\`<button type="button" data-accent="\${id}" aria-pressed="false">\${label}</button>\`).join('')}</fieldset>
            <fieldset class="navigation-options"><legend>Posi\xE7\xE3o do menu</legend><div class="row">\${modes.map(([id,label])=>\`<button type="button" data-act="nv" data-id="\${id}" aria-pressed="\${S.set.nav===id}">\${label}</button>\`).join('')}</div></fieldset>
          </div></section>
          <section class="settings-section" id="workspace-settings"></section><section class="settings-section"><div class="settings-heading"><h2>Leitura</h2><p>Ajuste o conforto do texto e do PDF.</p></div><div class="settings-card">
            <label class="setting-row"><span>Fonte dos artigos</span><select data-experience="font"><option value="sans">Moderna</option><option value="serif">Editorial</option></select></label>
            <label class="setting-range"><span>Tamanho do texto <output></output> px</span><input data-experience="size" type="range" min="16" max="28" step="1"></label>
            <label class="setting-range"><span>Entrelinhas <output></output></span><input data-experience="line" type="range" min="1.65" max="1.8" step=".05"></label>
            <label class="setting-switch" for="keep-reader"><span>Manter atalho do leitor ap\xF3s a primeira leitura</span><input id="keep-reader" type="checkbox" \${parent.records.getItem("reader.keepActive")==="true"?"checked":""}></label>
            <div class="settings-links"><button data-tools="PDF">Configurar leitor de PDF \${navIcons.right}</button><a href="demo.html" target="_blank" rel="noopener">Experimentar leitura de demonstra\xE7\xE3o</a></div>
          </div></section>
          <section class="settings-section"><div class="settings-heading"><h2>Foco e movimento</h2><p>Encontre seu ritmo.</p></div><div class="settings-card">
            <label class="setting-switch"><span>Anima\xE7\xF5es suaves</span><input type="checkbox" data-experience="motion"></label>
            <div class="setting-row"><span>Modo foco em tela cheia</span><button data-act="foc">Entrar no modo foco</button></div>
          </div></section>
          <section class="settings-section transfer"><div class="settings-heading"><h2>Seus dados</h2><p>Guarde uma c\xF3pia da sua biblioteca.</p></div><div class="settings-card">
            <div class="settings-links"><button data-tools="Exporta\xE7\xF5es">Exporta\xE7\xF5es e backup \${navIcons.right}</button></div>
            <details id="settings-json"><summary>Importar ou exportar JSON do ReadTrack</summary><div class="transfer-grid"><div><h3>Exportar</h3><button data-act="exp">Gerar JSON</button></div><div><label for="jf">Importar arquivo</label><input id="jf" type="file" accept=".json,application/json"></div></div>
            <label for="js">Dados JSON</label><textarea id="js" rows="5"></textarea><button data-act="imp">Importar texto</button></details>
            <output id="transfer-status" role="status"></output>
            <details class="settings-danger"><summary>Apagar dados</summary><p>Remove os dados salvos neste navegador.</p><button class="button-destructive" data-act="clr">Apagar tudo</button></details>
          </div></section>
          <section class="settings-section settings-information"><div class="settings-heading"><h2>Sobre o ReadTrack</h2><p>Informa\xE7\xF5es do projeto e de uso dos seus dados.</p></div><div><div class="settings-links"><button type="button" data-onboarding>Conhecer o ReadTrack novamente</button></div><nav class="settings-information-links" aria-label="Informa\xE7\xF5es do projeto"><a href="sobre.html" target="_blank" rel="noopener noreferrer">Sobre e acessibilidade</a><a href="privacidade.html" target="_blank" rel="noopener noreferrer">Privacidade</a><a href="termos.html" target="_blank" rel="noopener noreferrer">Termos de uso</a><a href="contato.html" target="_blank" rel="noopener noreferrer">Contato e suporte</a></nav><p class="settings-information-note">Os links abrem em uma nova aba.</p></div></section></div>\`;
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
      // Tema, cabe\xE7alho e renderiza\xE7\xE3o principal
      function applyTheme() {
        window.refreshReadTrackTheme?.();
      }
      const hdr = () =>
        \`<div><h1 class="ht">\${focus ? 'Modo foco' : PT[cur]}</h1></div><div class="row" style="margin:0;justify-content:flex-end">\${focus ? '<button class="sm" data-act="foc">Sair do foco</button>' : ''}</div>\`;
      const navIcons=/*NAV_ICONS*/{};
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
              \`<a href="#\${k}" data-nav="\${k}" title="\${l}" aria-label="\${l}" class="\${cur === k || (cur === 'pomo' && k === 'read') || (['book','bookhist'].includes(cur) && k === 'lib') || (cur === 'artd' && k === 'lib') ? 'on' : ''}">\${navIcons[k]}<span class="lb">\${l}</span></a>\`,
          ).join('');
        $('#hd').innerHTML = hdr();
        window.refreshReadTrackTheme?.();
        $('#nv .on')?.setAttribute('aria-current','page');
        const p = $('#pg');
        const expandedHistory=!!p.querySelector("#session-history[open]");
        p.innerHTML = focus ? vFocus() : V[cur]();
        window.refreshReadTrackTheme?.();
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
              ? '\u2013'
              : m >= 60
                ? Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0')
                : m + 'm',
          N = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'S\xE1b', 'Dom'];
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
        const ref = wo === 0 ? 'nas \xFAltimas semanas' : 'nas 4 semanas anteriores',
          fk = new Date(fd.getFullYear(), fd.getMonth(), fd.getDate() - ((fd.getDay() + 6) % 7)).getTime(),
          canPrev = S.sessions.length > 0 && M0 > fk,
          fm = (d) => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''),
          rng = fm(at(0)) + ' \u2013 ' + fm(at(6)),
          lbl = wo === 0 ? 'Esta semana' : wo === -1 ? 'Semana passada' : rng;
        let v;
        if (tmin < 1 && tp < 1)
          v = {
            c: 'none',
            t: 'Nenhuma leitura nesta semana',
            s: wo === 0 ? 'Uma sess\xE3o curta hoje j\xE1 come\xE7a o seu mapa.' : 'Nenhuma sess\xE3o registrada nessa semana.',
          };
        else if (base > 0) {
          const r = avg / base;
          v =
            r >= 1.15
              ? {
                  c: 'strong',
                  t: 'Semana forte',
                  s: \`M\xE9dia de \${Math.round(avg)} min por dia, \${Math.round(avg-base)} min acima da m\xE9dia \${ref}.\`,
                }
              : r >= 0.85
                ? {
                    c: 'normal',
                    t: 'Semana no seu ritmo',
                    s: \`Sua m\xE9dia di\xE1ria \${wo === 0 ? 'est\xE1' : 'foi'} parecida com a \${wo === 0 ? 'das \xFAltimas semanas' : 'das 4 semanas anteriores'}.\`,
                  }
                : {
                    c: r >= 0.5 ? 'low' : 'weak',
                    t: r >= 0.5 ? 'Semana abaixo do seu ritmo' : 'Semana fraca',
                    s: \`M\xE9dia de \${Math.round(avg)} min por dia, \${Math.round(base-avg)} min abaixo da m\xE9dia \${ref}.\`,
                  };
        } else
          v =
            avg >= 30
              ? {
                  c: 'strong',
                  t: 'Semana forte',
                  s: \`M\xE9dia de \${Math.round(avg)} min por dia. Ainda n\xE3o h\xE1 semanas anteriores para comparar.\`,
                }
              : avg >= 10
                ? {
                    c: 'normal',
                    t: 'Semana moderada',
                    s: \`M\xE9dia de \${Math.round(avg)} min por dia. Ainda n\xE3o h\xE1 semanas anteriores para comparar.\`,
                  }
                : {
                    c: 'low',
                    t: 'Semana leve',
                    s: \`M\xE9dia de \${Math.round(avg)} min por dia. Ainda n\xE3o h\xE1 semanas anteriores para comparar.\`,
                  };
        const difference=tms-lw;
        const comparison=lw>0?(Math.abs(difference)<30000?"Mesmo tempo":(difference>0?"+":"\u2212")+fmtT(Math.abs(difference))):"Sem base anterior";
        const mx = Math.max(45,...days.map(day=>day.m),Math.round(base*1.5));
        const col = x => \`<button class="wd l\${x.f ? 0 : activityLevel(x.ms,x.p)}\${x.t ? ' today' : ''}" data-act="wkd" data-id="\${x.k}"\${x.f ? ' disabled' : ''} data-tip="\${x.p} p\xE1ginas \xB7 \${x.m} min \xB7 \${S.sessions.filter(s=>dk(s.startTime)===x.k&&s.source!=='manual').length} sess\xF5es de Pomodoro" aria-label="\${x.n} \${x.d}: \${x.m} minutos, \${x.p} p\xE1ginas"><span class="wv">\${x.f ? '' : cm(x.m)}</span><span class="wt"><i style="height:\${x.f || !x.ms ? 0 : Math.max(4,Math.min(100,x.m/mx*100))}%"></i>\${base>0 ? \`<em style="bottom:\${Math.min(100,base/mx*100)}%" aria-hidden="true"></em>\` : ''}</span><span>\${x.n}</span><span class="mu">\${x.d}</span></button>\`;
        return \`<div class="card wk"><div class="wkn"><button class="sm" data-act="wp"\${canPrev ? '' : ' disabled'} aria-label="Semana anterior">\u2039</button><b>\${lbl}</b>\${wo >= -1 ? \`<span class="mu">\${rng}</span>\` : ''}<button class="sm" data-act="wn"\${wo < 0 ? '' : ' disabled'} aria-label="Pr\xF3xima semana">\u203A</button>\${wo < 0 ? '<button class="sm" data-act="w0">Esta semana</button>' : ''}</div><div class="wkh"><div><div class="wkt" data-tip="\${base > 0 ? \`A linha pontilhada nas barras marca o seu dia normal (\${Math.round(base)} min).\\n\` : ''}Compara a sua m\xE9dia por dia nesta semana com a das \xFAltimas 4 semanas."><span class="dot \${v.c}"></span>\${v.t}</div><div class="mu">\${v.s}</div></div><span class="badge">Leu em \${rd} de \${el} \${el > 1 ? 'dias' : 'dia'}</span></div>
<div class="wkg">\${days.map(col).join('')}</div><details class="calendar-guide"><summary>Como ler o calend\xE1rio \${navIcons.down}</summary><div>\${activityLegend()}\${base > 0 ? \`<p class="calendar-guide-note">A linha pontilhada marca o seu dia normal nas \xFAltimas semanas (\${Math.round(base)} min).</p>\` : ''}</div></details>
<div class="ws"><div><b>\${fmtT(tms)}</b><span class="mu">lidos na semana</span></div><div><b>\${tp}</b><span class="mu">p\xE1ginas</span></div><div><b>\${fmtT(tms / el)}</b><span class="mu">\${wo === 0 ? 'por dia, at\xE9 hoje' : 'por dia'}</span></div><div class="week-comparison" data-tip-heading="Compara\xE7\xE3o semanal" data-tip="\${wo===0?'Segunda-feira at\xE9 hoje nas duas semanas':'Duas semanas completas'} \xB7 Per\xEDodo selecionado: \${fmtT(tms)} \xB7 Per\xEDodo anterior: \${fmtT(lw)}"><b>\${comparison}</b><span class="mu">vs. semana anterior\${wo===0?' \xB7 mesmos dias':''}</span></div></div>

</div>\`;
      }
      /* ---- Events ---- */
      document.addEventListener('click', (e) => {
        const group=e.target.closest('[data-tools]');if(group){parent.dispatchEvent(new CustomEvent('study-settings',{detail:group.dataset.tools}));return}
        const n = e.target.closest('[data-nav]');
        if(n) e.preventDefault();
        if (n) return n.dataset.nav==="reader"?parent.document.getElementById("back").click():go(n.dataset.nav);
        const t = e.target.closest('[data-act]');
        if (!t) return;
        const a = t.dataset.act,
          id = t.dataset.id;
        if(a==='shelf-status'){fs=id;render();document.querySelector('#fs')?.focus();return;}
        if (a === 'manage-goals') {
          go('hist');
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
          const x = $('#js');
          x.value = JSON.stringify({
            books: S.books,
            articles: S.articles,
            sessions: S.sessions,
            goals: S.goals,
            set: S.set,
          });
          x.select();
          $("#transfer-status").textContent="JSON pronto para copiar.";
          return;
        } else if (a === 'imp') return impJ($('#js').value);
        render();
      });
      async function impJ(txt) {
        try {
          const d = parent.validateReadTrack(JSON.parse(txt));
          if (!confirm("Substituir os dados do ReadTrack pelos dados importados?")) return;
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
          $('#transfer-status').textContent='N\xE3o foi poss\xEDvel importar. Confira o arquivo e o espa\xE7o dispon\xEDvel.';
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
        if(t.name==='cat')t.setCustomValidity('');
        if(t.name==='coverMode'){$('#cover-upload').hidden=t.value!=='custom';$('#cover-feedback').textContent='';return;}
        if(t.name==='pdf'){
          const file=t.files[0];if(!file)return;
          const form=t.form,info=form.querySelector('#pdf-info');
          const initialTitle=form.elements.title.value,initialAuthor=form.elements.author?.value;
          info.textContent='Lendo informa\xE7\xF5es do PDF\u2026';
          const submit=form.querySelector('[type=submit]');submit.disabled=true;
          try{
            const meta=await pdfReader.inspect(file);
            if(t.files[0]===file && form.isConnected){
              form.elements.total.value=meta.totalPages;
              form.elements.cur.max=meta.totalPages;
              const title=form.elements.title,author=form.elements.author;
              if(!initialTitle.trim() && title.value===initialTitle)title.value=meta.suggestedTitle||file.name.replace(/\\.pdf$/i,'').replace(/[_-]+/g,' ');
              if(author && !initialAuthor?.trim() && author.value===initialAuthor)author.value=meta.suggestedAuthor||'';
              info.textContent=meta.totalPages+' p\xE1ginas \xB7 '+(meta.suggestedAuthor?'autor encontrado':'confira os dados do livro');
              form.dataset.pdfInspected='true';
              if(!parent.readTrackOnlineCover(form)&&(title.value!==initialTitle||author?.value!==initialAuthor))title.dispatchEvent(new Event('input',{bubbles:true}));
            }
          }
          catch{if(t.files[0]===file){info.textContent='PDF inv\xE1lido ou protegido. Escolha outro arquivo.'}}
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
              r(c.toDataURL('image/jpeg', 0.75));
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
          f.elements.title.setCustomValidity('Informe um t\xEDtulo.');f.elements.title.reportValidity();return;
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
        f.dataset.saving='1';saveButton.disabled=true;saveButton.textContent='Salvando\u2026';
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
            if(!cv && (f.elements.cover.files.length || !S.books.find(b=>b.id===editing)?.cover)){$('#cover-feedback').textContent='Escolha uma imagem v\xE1lida para a capa.';delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;}
          }else if(coverMode==='pdf'){
            const existing=S.books.find(b=>b.id===editing);
            const source=attached||(existing?.pdfData?new File([Uint8Array.from(atob(existing.pdfData),c=>c.charCodeAt(0))],existing.pdfName||'livro.pdf',{type:'application/pdf'}):null);
            if(!source){$('#cover-feedback').textContent='Vincule um PDF para usar sua primeira p\xE1gina.';delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;}
            try{cv=await pdfReader.cover(source);}catch{$('#cover-feedback').textContent='N\xE3o foi poss\xEDvel gerar a capa desse PDF.';delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;}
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
          feedback.textContent='N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel no navegador.';
          delete f.dataset.saving;saveButton.disabled=false;saveButton.textContent='Salvar';return;
        }
        modal = false;render();
        if(attached&&!findPdf(pdfFields.pdfKey)?.pdfData){
          const msg=document.createElement('p');msg.setAttribute('role','status');msg.className='card';
          msg.textContent='Livro salvo. O PDF excede o espa\xE7o local dispon\xEDvel. Ao reabrir o aplicativo, selecione novamente o arquivo.';
          $('#pg').prepend(msg);
        }
      });
      render();
    <\/script>
  </body>
</html>
`;var Yt=Le(jt());$();$();var me=e=>JSON.stringify(String(e??"")),ge=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/([\\`*_\[\]#!|~])/g,"\\$1");function aa(e,d){let a=String(e||"documento.pdf").split("/").map(encodeURIComponent).join("/").replace(/[!'()*]/g,i=>"%"+i.charCodeAt(0).toString(16));return`[P\xE1gina ${d}](<${a}#page=${d}>)`}function Rt({name:e,items:d=[],metadata:a={}}){let i=a.title||e,t=a.pdfName||e,n=Array.isArray(a.tags)?a.tags:a.category?[a.category]:[],o=["---","title: "+me(i),"author: "+me(a.author),"year: "+me(a.publicationYear),"pdf: "+me(t),"tags: "+JSON.stringify(n.map(String)),"---","","# "+ge(i),""],u;for(let s of[...d].sort((p,c)=>p.page-c.page||(p.rects?.[0]?.[1]||0)-(c.rects?.[0]?.[1]||0)||(p.rects?.[0]?.[0]||0)-(c.rects?.[0]?.[0]||0)))s.page!==u&&(u=s.page,o.push("## "+aa(t,u),"")),o.push(...ge(s.text).split(/\r?\n/).map(p=>"> "+p),"","**Cor:** "+ge(s.color),""),s.comment&&o.push("**Coment\xE1rio**","",...ge(s.comment).split(/\r?\n/).map(p=>"> "+p),"");return o.join(`
`)}var ra=e=>String(e??"").replace(/[\\{}%&#_$^~]/g,d=>({"\\":"\\textbackslash{}","~":"\\textasciitilde{}","^":"\\textasciicircum{}"})[d]||"\\"+d).replace(/[\r\n]+/g," ");function Nt(e){return e.map(({name:d,metadata:a={}},i)=>{let t={title:a.title||d,author:a.author?.split(/;\s*/).join(" and "),year:a.publicationYear,publisher:a.publisher,edition:a.edition,isbn:a.isbn,pages:a.totalPages,file:a.pdfName||d};return"@book{readtrack"+(i+1)+`,
`+Object.entries(t).filter(([,n])=>n!==void 0&&n!=="").map(([n,o])=>"  "+n+" = {"+ra(o)+"}").join(`,
`)+`
}`}).join(`

`)+`
`}function Ft(e){for(let d of e)W(d.name.replace(/\.pdf$/i,"")+" \u2014 destaques.md",Rt(d),"text/markdown;charset=utf-8")}function Bt(e){W("ReadTrack \u2014 refer\xEAncias.bib",Nt(e),"application/x-bibtex;charset=utf-8")}var R=e=>document.querySelector(e);window.readTrackHighlights=Z;window.readTrackNumbers={clock:Xe,ring:Ze,percent:et,minutes:tt,goal:at};window.readTrackOnlineCover=st;window.readTrackManualTransition=Re;window.validateReadTrack=Fe;window.readTrackBibliography=je;window.validateReadTrackTimer=Oe;window.safeReadTrackCover=Ne;window.readTrackCover=gt;window.readTrackCategories=mt;Ae(document);ke(document);Se(document);var L=R("#rt-frame");bt(L);var Ot=new Promise(e=>{L.addEventListener("load",()=>{xt(R("#tracker"),R("#startup")),ke(L.contentDocument),Se(L.contentDocument),Mt(L.contentDocument),Ae(L.contentDocument),vt(L.contentDocument),yt(L.contentDocument),wt(L.contentDocument,L.contentWindow.pdfReader),Et(L.contentDocument,L.contentWindow.pdfReader),ct(L.contentDocument,L.contentWindow.pdfReader),dt(L.contentDocument,window.records),zt(L.contentDocument,window.records,L.contentWindow.pdfReader),Ge(L.contentDocument),ut(L.contentDocument,L.contentWindow.pdfReader),kt(L.contentDocument,L.contentWindow.pdfReader),Ct(L.contentDocument,L.contentWindow.pdfReader),document.documentElement.dataset.demo&&import("./demo-QFFGP5B5.js").then(d=>d.showDemoRecap(L.contentDocument,L.contentWindow.pdfReader)),e()},{once:!0}),L.srcdoc=Lt.replace("/*ACTIVITY_LEVEL*/null",()=>pe.toString()).replace("/*ACTIVITY_LABELS*/[]",()=>JSON.stringify(V)).replace('<script src="src/theme.js"><\/script>',()=>"<script>"+Vt.default+"<\/script>").replace("</head>",()=>"<style>"+ze.split("/* Dashboard components */")[1].split("/* Shared components */")[0]+It+ze.split("/* Shared components */")[1]+qt+lt+"</style></head>").replace("/*NAV_ICONS*/{}",()=>JSON.stringify(z)).replace("</body>",()=>"<script>"+Yt.default+"<\/script></body>")});function _(){return L.contentWindow.pdfReader}function go(e,d){let a=R("#more-wrap"),i=R("#options"),t=R("#more");function n(c){i.hidden=!c,t.setAttribute("aria-expanded",c)}let o=!1;function u(){o=!1,n(!1)}t.onclick=()=>{o=!o,n(o)},a.onpointerenter=c=>{c.pointerType==="mouse"&&n(!0)},a.onpointerleave=()=>{!o&&!a.contains(document.activeElement)&&u()},a.addEventListener("focusout",c=>{a.contains(c.relatedTarget)||u()}),document.addEventListener("pointerdown",c=>{a.contains(c.target)||u()}),document.addEventListener("keydown",c=>{c.key==="Escape"&&!i.hidden&&(u(),t.focus())});for(let c of["#layout","#fit"]){let l=R(c),r="knowledge-os.view."+l.id;try{let m=window.records.getItem(r);Array.from(l.options).some(g=>g.value===m)&&(l.value=m)}catch{}l.onchange=()=>{try{window.records.setItem(r,l.value)}catch{}d(),u()}}R("#full").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{e().notice("Tela cheia indispon\xEDvel neste navegador.")}u()},document.addEventListener("fullscreenchange",()=>R("#full").textContent=document.fullscreenElement?"Sair da tela cheia":"Tela cheia");function s(c){let l=e();try{let r=c?Qe():[{name:l.name,items:l.items,metadata:oe(l.id,l.name,window.records)}];r.some(m=>m.items.length)?Ft(r):l.notice("Nenhum destaque para exportar.")}catch{l.notice("Falha ao exportar os destaques.")}u()}R("#export").onclick=()=>s(!1),R("#export-all").onclick=()=>s(!0),R("#export-bibtex").onclick=()=>{try{let c=JSON.parse(window.records.getItem("readtrack_v1")||"{}"),l=[...c.books||[],...c.articles||[]].map(r=>({name:r.pdfName||r.title,metadata:r}));l.length?Bt(l):e().notice("Cadastre uma leitura para exportar refer\xEAncias.")}catch{e().notice("N\xE3o foi poss\xEDvel exportar as refer\xEAncias.")}};function p(){let c=e(),l=_();if(!c.id||!l)return;let r=l.status(c.id),m=R("#elapsed");m.hidden=!r.same,m.disabled=r.done,m.dataset.tip=r.same?(r.running?"Pausar":"Continuar")+" \xB7 Tempo lido: "+r.elapsed:"";let g=r.same?(r.running?"\u25CF ":"\u2161 ")+r.phase+" \xB7 "+r.remaining:"";m.textContent!==g&&(m.textContent=g),R("#session").disabled=r.done;let x=r.same?r.running?"Pausar sess\xE3o":"Continuar sess\xE3o":"Iniciar sess\xE3o de leitura";R("#session").textContent!==x&&(R("#session").textContent=x),R("#end-session").hidden=!r.same}R("#session").onclick=async()=>{await Ot;let c=e(),l=_(),r=l.status(c.id);if(r.busy&&!r.same){c.notice("Finalize a sess\xE3o atual no ReadTrack antes de iniciar outra.");return}l.visit(c.id,c.name,c.total,c.page),r.running?l.pause():l.start(c.id),p(),u()},R("#elapsed").onclick=()=>R("#session").click(),R("#end-session").onclick=()=>{_().finish(e().page),p(),u()},R("#dashboard").onclick=async()=>{u(),await Ot,_().dashboard(),R("#tracker").showModal()},R("#back").onclick=()=>{if(!document.querySelector("#reader .paper")){_()?.resumeReader();return}R("#tracker").close(),_()?.focusActive()&&!document.body.classList.contains("reader-focus")&&R("#reader-focus").click()},setInterval(p,500)}export{X as a,W as b,sa as c,da as d,Je as e,Z as f,ma as g,ga as h,fa as i,Ot as j,_ as k,go as l};
