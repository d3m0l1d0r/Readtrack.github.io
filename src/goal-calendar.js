import {paintReferenceLines} from './reference-contrast.js';
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const parseDate = key => new Date(key+'T12:00');
export function setupGoalCalendar(doc,api) {
  const win=doc.defaultView,dialog=doc.createElement('dialog');
  dialog.className='goal-calendar-dialog';dialog.setAttribute('aria-labelledby','goal-calendar-title');
  dialog.innerHTML=`<header class="goal-calendar-heading"><h2 id="goal-calendar-title">Calendário das metas</h2><button type="button" data-calendar="close" aria-label="Fechar calendário">${APP_ICONS.close}</button></header><div class="goal-calendar-month"><button type="button" data-calendar="previous" aria-label="Mês anterior">${APP_ICONS.left}</button><strong aria-live="polite"></strong><button type="button" data-calendar="next" aria-label="Próximo mês">${APP_ICONS.right}</button></div><div class="goal-calendar-grid"></div><section class="goal-calendar-detail" aria-live="polite"></section>`;
  doc.body.append(dialog);
  let month,selected,trigger;
  const empty={p:0,ms:0,n:0,level:0};
  function position() {
    if(!dialog.open)return;
    const button=doc.querySelector('[data-goal-calendar]'),rect=button?.getBoundingClientRect();
    if(win.innerWidth<=600){dialog.style.left='1rem';dialog.style.top='';return;}
    const width=dialog.offsetWidth,height=dialog.offsetHeight;
    dialog.style.left=Math.max(16,Math.min((rect?.right || win.innerWidth-16)-width,win.innerWidth-width-16))+'px';
    dialog.style.top=Math.max(16,Math.min((rect?.bottom || 16)+8,win.innerHeight-height-16))+'px';
  }
  function paint() {
    const state=api.goalCalendarSnapshot();
    dialog.querySelector('.goal-calendar-month strong').textContent=month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
    const grid=dialog.querySelector('.goal-calendar-grid');grid.replaceChildren();
    for(const label of ['S','T','Q','Q','S','S','D']){const span=doc.createElement('span');span.textContent=label;span.setAttribute('aria-hidden','true');grid.append(span);}
    const offset=(new Date(month.getFullYear(),month.getMonth(),1).getDay()+6)%7;
    for(let i=0;i<offset;i++)grid.append(doc.createElement('span'));
    const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
    for(let day=1;day<=days;day++) {
      const date=new Date(month.getFullYear(),month.getMonth(),day),key=dateKey(date),data=state.days[key]||empty;
      const button=doc.createElement('button');button.type='button';button.className='goal-calendar-day l'+data.level;button.dataset.date=key;button.textContent=day;
      button.setAttribute('aria-label',date.toLocaleDateString('pt-BR')+`, ${data.p} páginas, ${Math.floor(data.ms/60000)} minutos`);
      button.setAttribute('aria-pressed',String(selected===key));if(key===state.today)button.setAttribute('aria-current','date');
      button.dataset.tipHeading=date.toLocaleDateString('pt-BR');button.dataset.tip=`${data.p} páginas · ${Math.floor(data.ms/60000)} min · ${data.pomodoroSessions||0} sessões de Pomodoro`;
      grid.append(button);
    }
    const detail=dialog.querySelector('.goal-calendar-detail'),day=state.days[selected]||empty;
    detail.replaceChildren();const title=doc.createElement('h3');title.textContent=parseDate(selected).toLocaleDateString('pt-BR',{day:'numeric',month:'long'});detail.append(title);
    const stats=doc.createElement('p');stats.className='goal-calendar-stats';stats.textContent=`${day.p} páginas · ${Math.floor(day.ms/60000)} min · ${day.n} sessões`;detail.append(stats);
    if(state.goal) {
      const pageMode=state.goal.type==='pagesDay',quantity=value=>pageMode?value.p:value.ms/60000,unit=pageMode?'pág.':'min';
      let total=0;const date=parseDate(selected);
      for(let i=1;i<=7;i++)total+=quantity(state.days[dateKey(new Date(date.getFullYear(),date.getMonth(),date.getDate()-i))]||empty);
      const average=total/7,value=quantity(day),max=Math.max(1,value,state.goal.target,average)*1.15;
      const format=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
      const row=doc.createElement('div');row.className='goal-calendar-comparison';
      row.innerHTML=`<div class="goal-calendar-plot" role="img" aria-label="${format(value)} de ${format(state.goal.target)} ${unit}. Média anterior: ${format(average)} ${unit}."><i style="height:${value/max*100}%"></i><em class="daily-average-line" style="bottom:${average/max*100}%" aria-hidden="true"></em><em class="daily-goal-line" style="bottom:${state.goal.target/max*100}%" aria-hidden="true"></em></div><div class="goal-calendar-references"><strong>${format(value)} de ${format(state.goal.target)} ${unit}</strong><span><i class="daily-goal-line" aria-hidden="true"></i>Meta atual: ${format(state.goal.target)} ${unit}/dia</span><span><i class="daily-average-line" aria-hidden="true"></i>Média anterior: ${format(average)} ${unit}/dia</span><small>Média dos 7 dias anteriores à data selecionada.</small></div>`;
      detail.append(row);
    } else {
      const note=doc.createElement('p');note.className='goal-calendar-empty';note.textContent='Crie uma meta diária de páginas ou minutos para acompanhar a comparação.';
      const button=doc.createElement('button');button.type='button';button.dataset.calendar='create';button.textContent='Criar meta';detail.append(note,button);
    }
    position();paintReferenceLines(dialog);
  }
  doc.addEventListener('click',event=>{
    const source=event.target.closest('[data-goal-calendar]');if(!source)return;
    if(doc.querySelector('dialog[open]'))return;
    trigger=source;selected=api.goalCalendarSnapshot().today;month=parseDate(selected);dialog.showModal();paint();dialog.querySelector('[data-date="'+selected+'"]').focus({preventScroll:true});
  });
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.date){selected=button.dataset.date;paint();dialog.querySelector('[data-date="'+selected+'"]').focus({preventScroll:true});}
    const action=button.dataset.calendar;
    if(action==='previous'||action==='next'){month=new Date(month.getFullYear(),month.getMonth()+(action==='next'?1:-1),1);selected=dateKey(month);paint();dialog.querySelector('[data-calendar="'+action+'"]').focus({preventScroll:true});}
    if(action==='close')dialog.close();
    if(action==='create'){dialog.close();doc.querySelector('[data-quick-goal]').click();}
  });
  dialog.addEventListener('close',()=>{(trigger?.isConnected?trigger:doc.querySelector('[data-goal-calendar]'))?.focus({preventScroll:true});});
  dialog.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const buttons=[...dialog.querySelectorAll('button')],first=buttons[0],last=buttons.at(-1);
    if(event.shiftKey&&doc.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&doc.activeElement===last){event.preventDefault();first.focus();}
  });
  win.addEventListener('resize',position);
}
