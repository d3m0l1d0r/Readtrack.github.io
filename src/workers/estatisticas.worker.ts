import {activityYear} from '../reading-activity-model.mjs';
type Session = { id: string; startTime: number; pagesRead: number; duration: number; pomodoroCycles: number };
type Request = { id:number; year:number; today:number; sessions:Session[] };
self.onmessage = ({data}:MessageEvent<Request>) => {
  try { self.postMessage({id:data.id,ok:true,dados:activityYear(data.sessions,data.year,new Date(data.today))}); }
  catch { self.postMessage({id:data.id,ok:false,erro:'REGRA_INVALIDA'}); }
};
