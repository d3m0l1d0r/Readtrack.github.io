const dayKey = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');

export function dailyReading(sessions, goal, date = new Date(), freeze = false) {
  const days = new Map();
  for (const session of sessions) {
    const day = dayKey(new Date(session.startTime));
    const total = days.get(day) || {pages:0, minutes:0, books:new Set()};
    total.pages += Math.max(0,Number(session.pagesRead)||0);
    total.minutes += Math.max(0,Number(session.duration)||0)/60000;
    total.books.add(session.bookId);
    days.set(day,total);
  }
  const cursor = new Date(date);
  const key = dayKey(cursor);
  const today = days.get(key) || {pages:0,minutes:0,books:new Set()};
  const qualifies = day => {
    const total = days.get(day);
    if (!total || !(total.minutes || total.pages)) return false;
    return !goal || (goal.type==='minDay'?total.minutes:total.pages)>=goal.target;
  };
  if (!qualifies(key)) cursor.setDate(cursor.getDate()-1);
  const used=new Set();
  let streak = 0;
  while (true) {
    if(!qualifies(dayKey(cursor))){
      const monday=new Date(cursor);
      monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
      const previous=new Date(cursor);previous.setDate(previous.getDate()-1);
      const week=dayKey(monday);
      if(!freeze || used.has(week) || !qualifies(dayKey(previous)))break;
      used.add(week);
    }
    streak++;
    cursor.setDate(cursor.getDate()-1);
  }
  cursor.setTime(date.getTime());
  let minutes = 0;
  for(let i=0;i<7;i++){
    minutes += days.get(dayKey(cursor))?.minutes || 0;
    cursor.setDate(cursor.getDate()-1);
  }
  return {...today, status:qualifies(key)?"Concluído":streak?"Pendente":"Sem sequência", streak, average:Math.round(minutes/7), key};
}

export function dailyStory(library, goal, date) {
  const data = dailyReading(library.sessions,goal,date,library.set?.habitFreeze);
  const canvas=document.createElement('canvas');
  canvas.width=1080; canvas.height=1920;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#142620';ctx.fillRect(0,0,1080,1920);
  function line(label,y,size,color='#f6f4e8'){
    ctx.fillStyle=color;ctx.font='500 '+size+'px system-ui';ctx.fillText(label,84,y,912);
  }
  line('ReadTrack',160,42);
  line(date.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),370,48);
  line('Meu dia de leitura',480,78);
  line(data.pages+' páginas',740,116);
  line(Math.round(data.minutes)+' minutos de leitura',850,56);
  const books=[...library.books,...library.articles].filter(book=>data.books.has(book.id));
  books.slice(0,3).forEach((book,i)=>{
    line(book.title,1050+i*145,52);
    line(book.author||'',1110+i*145,36,'#afd1bd');
  });
  line(data.streak+' dias em sequência',1620,65,'#ffd18b');
  line('Média dos últimos 7 dias · '+data.average+' min/dia',1730,36);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Falha ao gerar a imagem.')),'image/png'));
}
