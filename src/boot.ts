import {messageDialog} from "./dialogs.js";
interface RecordCache {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
  removeItem(key:string):void;
  setItemAsync(key:string,value:string):Promise<void>;
  keys():string[];
  snapshot():Record<string,string>;
  restoreAsync(data:Record<string,string>):Promise<void>;
}
declare global {interface Window {studyDB:IDBDatabase;records:RecordCache;refreshReadTrackTheme?:()=>void}}
export {};
async function boot() {
  if(document.documentElement.dataset.demo){const banner=document.createElement('a');banner.className='demo-banner';banner.href='./';banner.textContent='Demonstração · dados fictícios · abrir minha biblioteca';document.body.prepend(banner);}
  navigator.storage?.persist?.().catch(() => {});
  const db = await new Promise<IDBDatabase>((ok, no) => {
    let blocked=false;
    const r = indexedDB.open(document.documentElement.dataset.demo?"readtrack-demo":"knowledge-os", 2);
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
  const repository=await createRepository(db);
  const cache:Record<string,string> = repository.snapshot();
  const confirmed:Record<string,string> = Object.assign(Object.create(null),cache);
  const revisions:Record<string,number> = Object.create(null);
  function persist(k:string, v:string|null):Promise<void> {
    const revision = (revisions[k] || 0) + 1;
    revisions[k] = revision;
    if(v===null)delete cache[k];else cache[k]=v;
    return repository.write(k,v).then(()=>{
      if(v===null)delete confirmed[k];else confirmed[k]=v;
      dispatchEvent(new Event('studychange'));
    }).catch((error:Error)=>{
      if(revisions[k]===revision){if(confirmed[k]===undefined)delete cache[k];else cache[k]=confirmed[k];}
      throw error;
    });
  }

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
    restoreAsync: (data:Record<string,string>) => repository.restore(data),
  });
  if (!cache["schema"]) {
    for (const k of Object.keys(localStorage))
      if (/^(knowledge-os\.|readtrack_)/.test(k))
        write(k, localStorage.getItem(k));
    write("schema", "1");
  }
  if(!document.documentElement.dataset.demo)for(const key of Object.keys(localStorage))if(/^readtrack\.(theme|accent\.)/.test(key)&&!window.records.getItem(key))await window.records.setItemAsync(key,localStorage.getItem(key)!);
  window.refreshReadTrackTheme?.();
  if(document.documentElement.dataset.demo){const {seedDemo}=await import('./demo.js');await seedDemo(window.records);}
  const {initWorkspace}=await import("./workspace.js");
  await initWorkspace();
  await import("./dashboard-entry.js");
  const {registerPwa}=await import("./pwa.js");if(!document.documentElement.dataset.demo)registerPwa();
}
boot().catch(
  (e) => {document.querySelector("#startup")?.remove();
    (document.querySelector("#reader")!.textContent =
      "Não foi possível iniciar o armazenamento local: " + e.message);},
);
