import { activityDate, activityYear } from './reading-activity-model.mjs';
import { activityLabels } from './activity-scale.mjs';

// Read-only widgets. Position and visibility are stored by workspace.js.
export function setupOverviewWidgets(doc, api) {
  const win = doc.defaultView;
  let month = new Date(), selected = activityDate(month), lastDay = selected;
  const el = (tag, text, cls) => {
    const node = doc.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const formatTime = ms => {
    const minutes = Math.floor(ms / 60000);
    return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}min` : `${minutes} min`;
  };
  function time() {
    const now = new Date(), key = activityDate(now);
    const date = doc.querySelector('[data-overview-block=date]');
    if (date && date.dataset.date !== key) {
      date.dataset.date = key;
      date.replaceChildren(el('span', now.toLocaleDateString('pt-BR', {weekday:'long'}), 'widget-label'), el('strong', String(now.getDate()).padStart(2,'0'), 'widget-number'), el('span', now.toLocaleDateString('pt-BR', {month:'long',year:'numeric'}), 'widget-label'));
    }
    const clock = doc.querySelector('[data-overview-block=clock]');
    if (clock) {
      if (!clock.children.length) {
        const icon = el('span', undefined, 'widget-clock-icon'); icon.innerHTML = APP_ICONS.read;
        clock.append(el('span', 'Horário local', 'widget-label'), el('time', '', 'widget-number'), icon);
      }
      const label = now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
      const node = clock.querySelector('time');
      if (node.textContent !== label) node.textContent = label;
      node.dateTime = now.toISOString();
    }
    if (key !== lastDay) { lastDay = key; calendar(); }
  }
  function calendar(focusDate) {
    const root = doc.querySelector('[data-overview-block=calendar]');
    if (!root) return;
    const now = new Date(), year = month.getFullYear(), m = month.getMonth();
    // Browsing a future month is allowed, but never invent future activity.
    const data = year <= now.getFullYear() ? activityYear(api.monthlyShareSnapshot().sessions, year, now) : {days:[]};
    const byDate = new Map(data.days.map(day => [day.date, day]));
    const count = new Date(year, m + 1, 0).getDate(), offset = (new Date(year,m,1).getDay()+6)%7;
    root.replaceChildren();
    const heading = el('div', undefined, 'widget-calendar-heading');
    const title = el('h2', month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}));
    title.setAttribute('aria-live','polite');
    function move(delta) {
      month = new Date(year,m+delta,1);
      selected = activityDate(month);
      calendar(selected);
    }
    for (const [direction, label, delta] of [['left','Mês anterior',-1],['right','Próximo mês',1]]) {
      const button = el('button');button.type='button';button.innerHTML=APP_ICONS[direction];button.setAttribute('aria-label',label);button.dataset.widgetMonth=String(delta);button.onclick=()=>move(delta);
      if(delta<0)heading.append(button,title);else heading.append(button);
    }
    root.append(heading);
    const grid = el('div',undefined,'widget-month-grid');
    grid.setAttribute('role','group');grid.setAttribute('aria-label','Dias de '+title.textContent);
    for (const label of ['S','T','Q','Q','S','S','D']) { const day=el('span',label);day.setAttribute('aria-hidden','true');grid.append(day); }
    for(let i=0;i<offset;i++)grid.append(el('span'));
    if (!selected.startsWith(`${year}-${String(m+1).padStart(2,'0')}-`)) selected=activityDate(new Date(year,m,1));
    const detail = el('p',undefined,'widget-month-detail');detail.setAttribute('role','status');
    const buttons=[];
    function select(key, focus=false) {
      selected=key;
      const day=byDate.get(key)||{pages:0,duration:0,sessions:0};
      const date=new Date(key+'T12:00');
      detail.textContent=date.toLocaleDateString('pt-BR',{day:'numeric',month:'short'})+` · ${day.pages} páginas · ${Math.floor(day.duration/60000)} min · ${day.sessions} sessões`;
      for(const button of buttons){button.tabIndex=button.dataset.date===key?0:-1;button.setAttribute('aria-pressed',String(button.dataset.date===key));}
      if(focus)buttons.find(button=>button.dataset.date===key)?.focus({preventScroll:true});
    }
    for(let d=1;d<=count;d++) {
      const date=new Date(year,m,d),key=activityDate(date),day=byDate.get(key)||{pages:0,duration:0,sessions:0,level:0};
      const button=el('button',d,'widget-month-day l'+day.level);button.type='button';button.dataset.date=key;
      button.setAttribute('aria-label',date.toLocaleDateString('pt-BR')+`, ${day.pages} páginas, ${Math.floor(day.duration/60000)} minutos, ${day.sessions} sessões`);
      if(key===activityDate(now))button.setAttribute('aria-current','date');
      if(date>now)button.dataset.future='true';
      button.dataset.tipHeading=date.toLocaleDateString('pt-BR');button.dataset.tip=`${day.pages} páginas · ${Math.floor(day.duration/60000)} min · ${day.pomodoroSessions||0} sessões de Pomodoro`;
      button.onclick=()=>select(key);
      button.onkeydown=event=>{
        const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
        if(event.key==='PageUp'||event.key==='PageDown'){event.preventDefault();move(event.key==='PageUp'?-1:1);return;}
        let next=d;
        if(event.key in delta)next+=delta[event.key];
        else if(event.key==='Home')next=d-((d-1+offset)%7);
        else if(event.key==='End')next=d+6-((d-1+offset)%7);
        else return;
        event.preventDefault();
        const target=new Date(year,m,next);
        if(target.getMonth()!==m){month=new Date(target.getFullYear(),target.getMonth(),1);selected=activityDate(target);calendar(selected);}
        else select(activityDate(target),true);
      };
      buttons.push(button);grid.append(button);
    }
    root.append(grid);
    const footer=el('div',undefined,'widget-calendar-footer'),legend=el('div',undefined,'activity-legend');legend.setAttribute('aria-label','Escala de leitura');
    for(let level=0;level<activityLabels.length;level++) {const swatch=el('i',undefined,'level-'+level);swatch.dataset.tip=activityLabels[level];swatch.setAttribute('aria-label',activityLabels[level]);legend.append(swatch);}
    const today=el('button','Hoje');today.type='button';today.dataset.widgetToday='';today.onclick=()=>{month=new Date();selected=activityDate(month);calendar(selected);};
    footer.append(legend,today);root.append(footer,detail);select(selected,Boolean(focusDate));
  }
  function render() {
    const menu=doc.querySelector('.reading-share-menu,.library-share');
    if(menu) doc.querySelector('#hd')?.append(menu);
    time();calendar();
    const total=doc.querySelector('[data-overview-block=time]');
    if(total){const now=Date.now();const duration=api.monthlyShareSnapshot().sessions.reduce((sum,s)=>{const time=Number(s.startTime),ms=Number(s.duration);return sum+(Number.isFinite(time)&&time<=now&&Number.isFinite(ms)&&ms>0?ms:0);},0);total.replaceChildren(el('span','Tempo de leitura','widget-label'),el('strong',formatTime(duration),'widget-number'),el('span','Acumulado na biblioteca','widget-label'));}
  }
  doc.addEventListener('readtrack:render',render);
  doc.defaultView.addEventListener('readtrack-workspace',()=>{time();});
  doc.addEventListener('click',event=>{
    if(!event.target.closest('.reading-share-menu'))doc.querySelectorAll('.reading-share-menu[open]').forEach(menu=>menu.open=false);
  });
  doc.addEventListener('keydown',event=>{if(event.key==='Escape'){const menu=doc.querySelector('.reading-share-menu[open]');if(menu){menu.open=false;menu.querySelector('summary').focus();}}});
  // This updates only date/time text; it never rerenders the app or a study timer.
  win.setInterval(time,30000);
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)time();});
  render();
}
