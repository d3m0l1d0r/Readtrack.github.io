import {activityYear} from '../reading-activity-model.mjs';
type Dados = ReturnType<typeof activityYear>;
type Session = { id:string;startTime:number;pagesRead:number;duration:number;pomodoroCycles:number };
type Result = { ok:true; dados:Dados } | { ok:false; erro:'REGRA_INVALIDA'|'LOCAL_INDISPONIVEL' };
let worker:Worker|undefined;
let sequence=0;
const pending=new Map<number,(r:Result)=>void>();
export function mapaAnual(sessions:Session[],year:number,today:Date):Promise<Result>{
  const start=new Date(year,0,1).getTime(),end=new Date(year+1,0,1).getTime();
  const period=sessions.filter(s=>s.startTime>=start && s.startTime<end);
  try{
    if(!worker){
      worker=new Worker(new URL('assets/statistics-worker.js',document.baseURI));
      worker.onmessage=({data})=>{pending.get(data.id)?.(data);pending.delete(data.id);};
      worker.onerror=()=>{
        for(const resolve of pending.values())resolve({ok:false,erro:'LOCAL_INDISPONIVEL'});
        pending.clear();worker?.terminate();worker=undefined;
      };
    }
    const id=++sequence;
    return new Promise(resolve=>{pending.set(id,resolve);worker!.postMessage({id,year,today:today.getTime(),sessions:period});});
  }catch{return Promise.resolve({ok:false,erro:'LOCAL_INDISPONIVEL'});}
}
