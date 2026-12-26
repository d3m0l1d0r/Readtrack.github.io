import {initializeAccount} from "./account.js";
import {messageDialog} from "./dialogs.js";
interface RecordCache {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
  removeItem(key:string):void;
  setItemAsync(key:string,value:string):Promise<void>;
  keys():string[];
  snapshot():Record<string,string>;
  restoreAsync(data:Record<string,string>):Promise<void>;
  applyRepositorySnapshot(data:Record<string,string>):void;
  eraseStudiesAsync():Promise<void>;
}
declare global {interface Window {studyDB:IDBDatabase;records:RecordCache;refreshReadTrackTheme?:()=>void}}
export {};
async function boot() {
  const account=document.documentElement.dataset.demo?null:await initializeAccount();
  Object.assign(window,{readTrackAccount:account});
  if(document.documentElement.dataset.demo){const banner=document.createElement('a');banner.className='demo-banner';banner.href='./';banner.textContent='Demonstração · dados fictícios · abrir minha biblioteca';document.body.prepend(banner);}
  navigator.storage?.persisted?.().then(granted=>granted || navigator.storage.persist()).catch(()=>{});
  const db = await new Promise<IDBDatabase>((ok, no) => {
    let blocked=false;
    const r = indexedDB.open(document.documentElement.dataset.demo?"readtrack-demo":account?.databaseName||"knowledge-os", 2);
    r.onupgradeneeded = () => {
      for(const name of ['records','settings','books','sessions','highlights','covers','documents'])
        if(!r.result.objectStoreNames.contains(name))r.result.createObjectStore(name);
    };
    r.onblocked=()=>{blocked=true;no(Error("Feche as outras abas do ReadTrack e abra novamente para atualizar o armazenamento."));};
    r.onsuccess = () => {if(blocked)r.result.close();else ok(r.result);};
    r.onerror = () => no(r.error);
  });
  db.onversionchange=()=>db.close();
  const {createRepository}=await import('./entity-storage.js');
  const repository=await createRepository(db,{syncEnabled:!!account?.user});
  const updates=typeof BroadcastChannel!=="undefined"?new BroadcastChannel("readtrack-data:"+db.name):null;
  const cache:Record<string,string> = repository.snapshot();
  const confirmed:Record<string,string> = Object.assign(Object.create(null),cache);
  const revisions:Record<string,number> = Object.create(null);
  function persist(k:string, v:string|null):Promise<void> {
    const revision = (revisions[k] || 0) + 1;
    revisions[k] = revision;
    if(v===null)delete cache[k];else cache[k]=v;
    return repository.write(k,v).then((next:Record<string,string>)=>{
      applySnapshot(next);
      if(revisions[k]===revision){if(next[k]===undefined)delete cache[k];else cache[k]=next[k];}
      if(next[k]===undefined)delete confirmed[k];else confirmed[k]=next[k];
      dispatchEvent(new Event('studychange'));dispatchEvent(new Event('readtrack-local-write'));updates?.postMessage('changed');
    }).catch((error:Error)=>{
      if(revisions[k]===revision){if(confirmed[k]===undefined)delete cache[k];else cache[k]=confirmed[k];}
      throw error;
    });
  }

  function applySnapshot(next:Record<string,string>) {
    let changed=false;
    for(const key of new Set([...Object.keys(confirmed),...Object.keys(next)])){
      if(cache[key]===confirmed[key]&&cache[key]!==next[key]){changed=true;if(next[key]===undefined)delete cache[key];else cache[key]=next[key];}
      if(next[key]===undefined)delete confirmed[key];else confirmed[key]=next[key];
    }
    if(changed){window.refreshReadTrackTheme?.();dispatchEvent(new Event('readtrack-sync-applied'));}
  }
  updates?.addEventListener('message',async()=>applySnapshot(await repository.reload()));
  function write(k:string,v:string|null) {
    persist(k,v).catch(()=>messageDialog("Não foi possível salvar. Verifique o espaço disponível e exporte um backup."));
  }
  window.studyDB = db;
  window.records = Object.assign(Object.create(null), {
    getItem: (k:string) => cache[k] ?? null,
    setItem: write,
    setItemAsync: persist,
    removeItem: (k:string) => write(k, null),
    keys: () => Object.keys(cache),
    snapshot: () => ({ ...confirmed }),
    restoreAsync: async(data:Record<string,string>) => {applySnapshot(await repository.restore(data));dispatchEvent(new Event('readtrack-local-write'));updates?.postMessage('changed');},
    eraseStudiesAsync: async()=>{applySnapshot(await repository.eraseStudies());dispatchEvent(new Event('readtrack-local-write'));updates?.postMessage('changed');},
    applyRepositorySnapshot: (data:Record<string,string>) => {applySnapshot(data);updates?.postMessage('changed');},
  });
  if (!cache["schema"]&&!account?.user) {
    for (const k of Object.keys(localStorage))
      if (/^(knowledge-os\.|readtrack_)/.test(k))
        write(k, localStorage.getItem(k));
    write("schema", "1");
  }
  if(!document.documentElement.dataset.demo&&!account?.user)for(const key of Object.keys(localStorage))if(/^readtrack\.(theme|accent\.)/.test(key)&&!window.records.getItem(key))await window.records.setItemAsync(key,localStorage.getItem(key)!);
  window.refreshReadTrackTheme?.();
  if(account?.user&&!window.records.getItem('readtrack.onboarding.v1'))await window.records.setItemAsync('readtrack.onboarding.v1','done');
  if(document.documentElement.dataset.demo){const {seedDemo}=await import('./demo.js');await seedDemo(window.records);}
  const {initWorkspace}=await import("./workspace.js");
  const {initCompactBackup}=await import('./api/backup.js');
  initCompactBackup();
  await initWorkspace();
  await import("./dashboard-entry.js");
  if(account){
    const {tracker}=await import('./options.js');
    addEventListener('readtrack-sync-applied',()=>tracker()?.refreshFromRecords());
    const {setupAccountUI}=await import('./account-ui.js');
    const ui=setupAccountUI(document.querySelector<HTMLIFrameElement>('#rt-frame')!.contentDocument!,account,repository,window.records);
    if(account.user){
      const {createSyncEngine}=await import('./sync-engine.js');
      const engine=createSyncEngine({client:await account.client(),repository,userId:account.user.id,onSnapshot:window.records.applyRepositorySnapshot,onStatus:ui.update});
      ui.setEngine(engine);Object.assign(window,{readTrackSync:engine});engine.start();
      addEventListener('readtrack-local-write',()=>engine.schedule());addEventListener('online',()=>engine.sync());addEventListener('offline',()=>engine.sync());
      document.addEventListener('visibilitychange',()=>{engine.sync(!document.hidden);});
      addEventListener('pagehide',()=>engine.stop());
    }
  }
  const {registerPwa}=await import("./pwa.js");if(!document.documentElement.dataset.demo)registerPwa();
}
boot().catch(
  (e) => {document.querySelector("#startup")?.remove();
    (document.querySelector("#reader")!.textContent =
      "Não foi possível iniciar o armazenamento local: " + e.message);},
);
