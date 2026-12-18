import {validateBackup} from './validation.js';
export function download(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
let handle,
  timer,
  running = false,
  dirty = false;
let started=false;
export function startBackup(notice) {
  if(started)return;started=true;
  const r = studyDB
    .transaction("settings")
    .objectStore("settings")
    .get("backup");
  r.onsuccess = () => (handle = r.result);
  if(Date.now()-Number(records.getItem('readtrack.lastBackup')||0)>7*86400000)setTimeout(()=>notice('Guarde uma cópia dos seus estudos: exporte um backup nas Configurações.'),8000);
  addEventListener("studychange", () => {
    if(Date.now()-Number(records.getItem('readtrack.lastBackup')||0)<2000)return;
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(() => save(notice), 1500);
  });
}
async function save(notice) {
  if (!handle || running || !dirty) return;
  running = true;
  dirty = false;
  try {
    if ((await handle.queryPermission({ mode: "readwrite" })) !== "granted")
      throw Error();
    const data=validateBackup(records.snapshot());
    const text=JSON.stringify(data);
    if(handle.kind==='directory'){
      const name='readtrack-backup-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
      const file=await handle.getFileHandle(name,{create:true});
      const stream=await file.createWritable();await stream.write(text);await stream.close();
      validateBackup(JSON.parse(await (await file.getFile()).text()));
      const entries=[];for await(const [name,entry] of handle.entries())if(entry.kind==='file'&&/^readtrack-backup-.*\.json$/.test(name))entries.push(name);
      const keep=Math.min(30,Math.max(1,Number(JSON.parse(records.getItem('readtrack.backupRetention')||'5'))||5));
      for(const old of entries.sort().reverse().slice(keep))await handle.removeEntry(old);
    }else{
      // Previously connected single-file backups remain supported.
      const stream=await handle.createWritable();await stream.write(text);await stream.close();
    }
    await records.setItemAsync('readtrack.lastBackup',String(Date.now()));
  } catch {
    handle = null;
    notice("Reconecte o arquivo de backup ou exporte uma cópia.");
  } finally {
    running = false;
    if (dirty) save(notice);
  }
}
export async function chooseBackup(notice) {
  if (!window.showDirectoryPicker) { manual(); notice("Backup baixado. Este navegador não permite backup automático em uma pasta."); return; }
  try{handle = await window.showDirectoryPicker({mode:'readwrite'})}catch(e){if(e.name==='AbortError')return;return manual()}
  studyDB
    .transaction("settings", "readwrite")
    .objectStore("settings")
    .put(handle, "backup");
  dirty = true;
  await save(notice);
  if (handle) notice("Arquivo de backup conectado.");
}
export function manual() {
  const data=validateBackup(records.snapshot());
  download(
    "readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,'-')+".json",
    JSON.stringify(data),
    "application/json",
  );
}
