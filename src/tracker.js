// This adapter runs in the attached ReadTrack document and uses its native state and timer.
const findPdf = (key) =>
  [...S.books, ...S.articles].find((book) => book.pdfKey === key);
let manualWriting = false;
async function commitManual(command) {
  if(manualWriting)throw Error('Aguarde a gravação do registro.');
  manualWriting=true;
  try {
    const next=parent.readTrackManualTransition(S,command,new Date(),T?.bookId);
    try {await parent.records.setItemAsync(KEY,JSON.stringify(next));}
    catch {throw Error("Não foi possível salvar. Verifique o espaço disponível e tente novamente.");}
    S=next;render();
  } finally {manualWriting=false;}
}
window.pdfReader = {
  manualReadingSnapshot(bookId,id) {
    const session=id?S.sessions.find(s=>s.id===id&&s.source==='manual'):null;
    if(id&&!session)throw Error('Registro manual não encontrado.');
    const book=findItem(session?.bookId||bookId);
    if(!book&&!session)throw Error('Livro não encontrado.');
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
    if (!Object.hasOwn(GT,type) || !Number.isFinite(target) || target <= 0 || target > 1000000 || (type==='hoursWeek' ? target % .5 !== 0 : !Number.isInteger(target))) throw Error('Meta inválida.');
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
        title: name.replace(/\.pdf$/i, ""),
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
          ? "Concluído"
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
        "Armazenamento local cheio. Não foi possível salvar o cadastro.",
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
    throw Error("PDF inválido ou protegido. Escolha outro arquivo.");
  }
  const existing = findPdf(meta.pdfKey);
  if (existing && existing.id !== bookId)
    throw Error(
      "Este PDF já está vinculado a " +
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
      ? "PDF vinculado por referência. Pode ser necessário localizá-lo novamente."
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
  return dashView(last?'<section class="last"><h3>Última leitura</h3>'+bcard(last,false)+'</section>':'');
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
    "PDF não encontrado. Selecione o arquivo para continuar.";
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
        "Este PDF não corresponde ao livro. Use Editar para trocar o vínculo.",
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
