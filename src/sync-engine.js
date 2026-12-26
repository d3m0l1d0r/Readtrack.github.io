import {assertOutbound} from './sync-model.mjs';
export function createSyncEngine({client,repository,userId,onSnapshot=snapshot=>{},onStatus=status=>{},online=()=>navigator.onLine}){
 let failures=0;
 let stopped=false,running=null,scheduled,channel,lastSuccess=0,needPull=true;
 const friendly=error=>{const message=error.message||'';if(/session|refresh.?token|jwt|expired|Account mismatch|Entre novamente/i.test(message))return 'Entre novamente nesta conta para sincronizar.';if(/payload_size|excede 1 MB/i.test(message))return 'Um registro é grande demais. Reduza a capa ou o texto para sincronizar.';if(/QuotaExceeded|espaço|storage/i.test(message))return 'Não foi possível gravar no aparelho. Confira o espaço disponível e exporte um backup.';return 'Não foi possível sincronizar agora. As alterações continuam salvas neste aparelho.';};
 const status={phase:'idle',pending:0,conflicts:0,lastSync:0,error:''};
 async function announce(phase,error=''){
  const state=await repository.syncState();Object.assign(status,{phase,error,pending:Object.keys(state.outbox).length,conflicts:Object.keys(state.conflicts).length,lastSync:lastSuccess||state.lastSync||0});onStatus({...status});
 }
 async function authenticated(){const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session?.user.id!==userId)throw Error('Entre novamente nesta conta para sincronizar.');return data.session;}
 let watermark='',fullAt=0;
 async function pull(){
  const incremental=watermark && Date.now()-fullAt<3600000;
  let latest=watermark;
  let cursor='',count=0;
  do{
   let q=client.from('readtrack_records').select('key,payload,deleted,version,mutation_id,updated_at').eq('user_id',userId).order('key').limit(200);
   if(incremental)q=q.gte('updated_at',new Date(Date.parse(watermark)-60000).toISOString());
   if(cursor)q=q.gt('key',cursor);
   const {data,error}=await q;if(error)throw error;if(stopped)return;
   if(data?.length){for(const row of data)if(row.updated_at && Date.parse(row.updated_at)>(Date.parse(latest)||0))latest=row.updated_at;const snapshot=await repository.reconcile(data);onSnapshot(snapshot);cursor=data.at(-1).key;}
   count=data?.length||0;
  }while(count===200&&!stopped);
  watermark=latest;if(!incremental)fullAt=Date.now();
 }
 async function work(){
  if(stopped)return;if(!online())return announce('offline');
  await announce('syncing');
  try{
   const session=await authenticated();await connect(session);if(needPull){needPull=false;await pull();}
   for(let batch=0;batch<10&&!stopped;batch++){
    const state=await repository.syncState(),jobs=Object.values(state.outbox).slice(0,100);if(!jobs.length)break;
    const pending=jobs.map(job=>{
      assertOutbound(job.payload);
      return {...job,base:state.shadow[job.key]?.version||0};
    });
    await repository.markBatchSent(jobs);
    const {data,error,status:code}=await client.rpc('readtrack_write_batch',{p_owner:userId,p_jobs:pending});
    if(error)throw Object.assign(error,{httpStatus:code});
    if(stopped)return;
    if(data?.length!==jobs.length)throw Error('Resposta incompleta.');
    onSnapshot(await repository.finishBatch(jobs,data));

   }
   if(stopped)return;failures=0;lastSuccess=Date.now();await repository.synced(lastSuccess);await announce('synced');
   if(status.pending)schedule(1000);
  }catch(error){if(!stopped){needPull=true;await announce(online()?'error':'offline',friendly(error));if(!(error.httpStatus>=400 && error.httpStatus<500 && ![408,429].includes(error.httpStatus)))schedule(Math.min(300000,2000*2**Math.min(8,failures++))*(0.75+Math.random()/2));}}
 }
 function schedule(delay=2500){if(stopped)return;clearTimeout(scheduled);scheduled=setTimeout(()=>sync(false),delay);}
 function sync(forcePull=true){if(forcePull)needPull=true;if(stopped)return Promise.resolve();if(running)return running;const operation=()=>work();running=(globalThis.navigator?.locks?navigator.locks.request('readtrack-sync:'+userId,operation):operation()).finally(()=>{running=null;if(needPull&&!['error','offline'].includes(status.phase))schedule(0);});return running;}
 async function connect(session){
  if(channel||stopped)return;
  await client.realtime.setAuth(session.access_token);if(stopped)return;
  channel=client.channel('readtrack:'+userId).on('postgres_changes',{event:'*',schema:'public',table:'readtrack_records',filter:'user_id=eq.'+userId},event=>{const row=event.new;if(row?.user_id!==userId||stopped)return;repository.reconcile([row]).then(snapshot=>{if(!stopped){onSnapshot(snapshot);schedule();}}).catch(error=>announce('error',friendly(error)));}).subscribe(value=>{if(value==='SUBSCRIBED'){needPull=true;schedule(0);}});
 }
 function start(){schedule(0);}
 function stop(){stopped=true;clearTimeout(scheduled);if(channel)client.removeChannel(channel);}
 return {start,stop,sync,schedule,status};
}
