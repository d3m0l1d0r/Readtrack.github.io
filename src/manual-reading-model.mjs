export const localReadingDate = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
export function manualDateTimestamp(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<'1970-01-01')throw Error('Escolha uma data válida.');
  const [y,m,d]=value.split('-').map(Number),date=new Date(y,m-1,d);
  if(localReadingDate(date)!==value||date.getTime()<0)throw Error('Escolha uma data válida.');
  return date.getTime();
}
function integer(value,min,max,label) {
  const n=typeof value==='number'||typeof value==='string'?Number(value):NaN;
  if(!Number.isInteger(n)||n<min||n>max)throw Error(label);
  return n;
}
export function normalizeManualReading(input,now = new Date()) {
  if(!input||typeof input!=='object')throw Error('Confira os dados da leitura.');
  const startTime=manualDateTimestamp(input.date);
  if(input.date>localReadingDate(now))throw Error('A leitura não pode estar no futuro.');
  const pagesRead=integer(input.pages,0,1000000,'Informe um número inteiro de páginas, de 0 a 1.000.000.');
  const minutes=integer(input.minutes,0,1440,'Informe o tempo em minutos, de 0 a 1.440.');
  if(!pagesRead&&!minutes)throw Error('Informe páginas lidas ou tempo de leitura.');
  const position=input.position===undefined||input.position===null||input.position===''?null:integer(input.position,0,1000000,'Confira a página atual do livro.');
  return {manualDate:input.date,startTime,pagesRead,duration:minutes*60000,position};
}
// Produce a new library first; the adapter commits it before replacing the live state.
export function manualReadingTransition(state,command,now = new Date(),activeBookId=null) {
  const previous=state.sessions.find(s=>s.id===command.id);
  if(command.type!=='create'&&(!previous||previous.source!=='manual'))throw Error('Registro manual não encontrado.');
  if(command.type==='remove')return {...state,sessions:state.sessions.filter(s=>s.id!==command.id)};
  if(!['create','edit'].includes(command.type))throw Error('Ação inválida.');
  if(command.type==='create'&&previous)throw Error('Este registro já existe.');
  const bookId=previous?.bookId||command.bookId;
  const book=[...state.books,...state.articles].find(b=>b.id===bookId);
  if(!book&&command.type==='create')throw Error('Livro não encontrado.');
  const value=normalizeManualReading(command.input,now);
  if(value.position!==null) {
    if(!book)throw Error('O livro deste registro não está mais na biblioteca.');
    if(activeBookId===bookId)throw Error('Finalize a sessão deste livro antes de alterar a página atual. Você pode salvar a leitura sem alterar essa página.');
    if(book.totalPages>0&&value.position>book.totalPages)throw Error('A página atual não pode ultrapassar o total do livro.');
  }
  const session={...previous,id:command.id,bookId,source:'manual',manualDate:value.manualDate,startTime:value.startTime,startPage:0,endPage:0,pagesRead:value.pagesRead,duration:value.duration,pomodoroCycles:0,completed:true,createdAt:previous?.createdAt||now.getTime(),updatedAt:now.getTime()};
  const next={...state,sessions:command.type==='create'?[...state.sessions,session]:state.sessions.map(s=>s.id===session.id?session:s)};
  if(value.position!==null) {
    const changed={...book,currentPage:value.position};
    if(book.pdfKey)changed.pdfPage=Math.max(1,value.position);
    if(book.totalPages>0&&value.position===book.totalPages){changed.status='done';changed.finishDate=changed.finishDate||value.manualDate;}
    else if(value.position>0){changed.status='doing';changed.startDate=changed.startDate||value.manualDate;}
    next.books=state.books.map(b=>b.id===bookId?changed:b);
    next.articles=state.articles.map(b=>b.id===bookId?changed:b);
  }
  return next;
}
