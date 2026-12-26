const DAY = 86400000;
// Calendar-day indices avoid DST rounding when comparing local dates.
export function localDay(time) {
  const d = new Date(time);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
}
export function habitStats(library, now = Date.now()) {
  const today = localDay(now);
  const days = new Map();
  const settings = library.set || {};
  const target = Math.max(1, Number(settings.habitTarget) || 1);
  const unit = settings.habitUnit || 'activity';
  const chapter = Math.max(1, Number(settings.habitChapter) || 10);
  let pairedPages = 0, pairedMinutes = 0;
  function entry(day) {
    if (!days.has(day)) days.set(day, {pages:0, minutes:0, finished:0});
    return days.get(day);
  }
  for (const s of library.sessions) {
    const day = localDay(s.startTime);
    if (day > today) continue;
    const value = entry(day);
    value.pages += s.pagesRead || 0;
    value.minutes += (s.duration || 0) / 60000;
    if (day >= today-27 && s.pagesRead > 0 && s.duration > 0) {
      pairedPages += s.pagesRead;
      pairedMinutes += s.duration / 60000;
    }
  }
  for (const book of library.books) if (book.status==='done' && book.finishDate)
    entry(localDay(book.finishDate+'T12:00:00')).finished++;
  const rate = pairedMinutes ? pairedPages/pairedMinutes : 0;
  const qualified = new Set();
  for (const [day,d] of days) {
    const pages = Math.max(d.pages, d.minutes*rate);
    const values = {pages,minutes:Math.max(d.minutes, rate ? d.pages/rate : 0),chapters:pages/chapter,finished:d.finished};
    if (unit==='activity' ? d.pages || d.minutes || d.finished : values[unit]>=target) qualified.add(day);
  }
  const freq = settings.habitFrequency || 'daily';
  const weekly = Math.max(1,Math.min(7,Number(settings.habitTimes)||3));
  const anchor = Number(settings.habitAnchor) || today;
  let weighted = 0;
  for(let week=0;week<4;week++){
    let met=0, due=0;
    for(let i=0;i<7;i++){
      const day=today-week*7-i;
      if(freq==='alternate' && (day-anchor)%2!==0)continue;
      due++;
      if(qualified.has(day))met++;
    }
    weighted += (4-week)*Math.min(1,met/(freq==='weekly'?weekly:due));
  }
  const past=[...qualified].filter(day=>day<today).sort((a,b)=>b-a);
  return {strength:Math.round(weighted*10), pause:qualified.has(today)&&past.length ? today-past[0]-1 : 0, rate};
}
export function finishEstimate(book,sessions,now=Date.now()){
  const today=localDay(now), remaining=book.totalPages-book.currentPage;
  const recent=sessions.filter(s=>s.bookId===book.id && localDay(s.startTime)>today-14 && localDay(s.startTime)<=today && s.pagesRead>0);
  if(!(remaining>0) || !recent.length)return null;
  const first=recent.reduce((min,s)=>Math.min(min,localDay(s.startTime)),today);
  const rate=recent.reduce((sum,s)=>sum+s.pagesRead,0)/(today-first+1);
  const date=new Date(now);date.setDate(date.getDate()+Math.ceil(remaining/rate));
  return {date,rate};
}
export function sessionCSV(library){
  const titles=new Map([...library.books,...library.articles].map(b=>[b.id,b.title]));
  const quote=value=>{
    let s=String(value??'');
    if (/^[\s]*[=+@-]/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  const rows=[['Data local','Leitura','Páginas','Minutos','Ciclos Pomodoro']];
  for(const s of library.sessions)rows.push([new Date(s.startTime).toLocaleDateString('pt-BR'),titles.get(s.bookId),s.pagesRead,Math.round(s.duration/60000),s.pomodoroCycles||0]);
  return '\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\r\n');
}
export function calendarReminder(time,now=new Date()){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Escolha um horário válido.');
  const date=new Date(now),[h,m]=time.split(':').map(Number);
  date.setHours(h,m,0,0);if(date<=now)date.setDate(date.getDate()+1);
  const pad=n=>String(n).padStart(2,'0');
  const start=date.getFullYear()+pad(date.getMonth()+1)+pad(date.getDate())+'T'+pad(h)+pad(m)+'00';
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ReadTrack//Leitura//PT','BEGIN:VEVENT','UID:rotina-diaria@readtrack.com.br','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+start,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Hora de ler','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Hora de ler','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
