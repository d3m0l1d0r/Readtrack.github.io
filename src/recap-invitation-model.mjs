import {monthlyRecap, yearlyRecap, currentMonth} from './reading-recap-model.mjs';
export const INVITATION_KEY='readtrack.recap-invitations.v1';
export function normalizeDismissed(value) {
  return Array.isArray(value) ? [...new Set(value.filter(key=>typeof key==='string'&&/^(?:month:\d{4}-(?:0[1-9]|1[0-2])|year:\d{4})$/.test(key)))].slice(-72) : [];
}
export function dueRecap(state, dismissed=[], now=new Date()) {
  const day=now.getDate(), month=now.getMonth(), year=now.getFullYear();
  const lastDay=day===new Date(year,month+1,0).getDate(), candidates=[];
  if(month===11&&lastDay)candidates.push({period:'year',key:String(year)});
  if(month===0&&day<=7)candidates.push({period:'year',key:String(year-1)});
  if(lastDay)candidates.push({period:'month',key:currentMonth(now)});
  if(day<=7)candidates.push({period:'month',key:currentMonth(new Date(year,month-1,1))});
  for(const item of candidates) {
    item.id=item.period+':'+item.key;
    if(normalizeDismissed(dismissed).includes(item.id))continue;
    const recap=item.period==='year'?yearlyRecap(state,item.key,now):monthlyRecap(state,item.key,now);
    if(recap.sessions||recap.completedCount)return {...item,label:item.period==='year'?item.key:recap.label+' de '+recap.year};
  }
  return null;
}
export function dismissRecap(dismissed,item) {
  // One year-end invitation covers December too, avoiding two consecutive prompts.
  return normalizeDismissed([...normalizeDismissed(dismissed),item.id,...(item.period==='year'?[`month:${item.key}-12`]:[])]);
}
