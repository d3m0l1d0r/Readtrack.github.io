from playwright.sync_api import sync_playwright,expect
import json,shutil,os
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page();t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click();t.wait_for_function("records.getItem('readtrack.onboarding.v1')==='done'")
 t.evaluate("async()=>{await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'b',title:'Livro preservado',totalPages:100,currentPage:8}],articles:[],sessions:[],goals:[],set:{}}));window.directory=await(await navigator.storage.getDirectory()).getDirectoryHandle('backup-tests',{create:true});window.showDirectoryPicker=async()=>directory;window.backup=await import('./src/backup.js');const {defaults,WORKSPACE_KEY}=await import('./src/workspace-model.mjs');await new Promise(ok=>{const tx=studyDB.transaction('settings','readwrite');tx.objectStore('settings').put({...defaults,surface:'solid'},WORKSPACE_KEY);tx.oncomplete=ok});await records.setItemAsync('readtrack.backupRetention','3');}")
 for n in range(5):
  t.evaluate("async n=>{await records.setItemAsync('test-version',String(n));await backup.chooseBackup(()=>{})}",n)
 names=t.evaluate("async()=>{const names=[];for await(const [name]of directory.entries())names.push(name);return names.sort()}");assert len(names)==3,names
 assert t.evaluate("async name=>{const data=JSON.parse(await(await(await directory.getFileHandle(name)).getFile()).text());return data['test-version']}",names[-1])=='4'
 # Invalid live input must not open/truncate a new file or delete a valid version.
 t.evaluate("async()=>{const original=records.snapshot;records.snapshot=()=>({schema:'1',readtrack_v1:'broken'});await backup.chooseBackup(()=>{});records.snapshot=original;}")
 assert t.evaluate("async()=>{let n=0;for await(const entry of directory.entries())n++;return n}")==3
 # Download fallback remains usable and includes serializable appearance settings.
 t.evaluate("window.showDirectoryPicker=undefined")
 with t.expect_download() as dl:t.evaluate('backup.chooseBackup(()=>{})')
 download=dl.value;payload=json.loads(open(download.path()).read());assert payload['readtrack.backupVersion']=='2';assert 'readtrack.workspace.v1' in payload
 for filename in ['knowledge-os.json','readtrack-backup.json']:
  f.locator('#nv [data-nav=set]').evaluate('e=>e.click()');f.locator('[data-tools="Exportações"]').click();expect(t.locator('#study-dialog')).to_be_visible();t.get_by_role('button',name='Restaurar backup',exact=True).click()
  payload['readtrack_v1']=json.dumps({'books':[{'id':'restored','title':filename,'totalPages':80,'currentPage':5}],'articles':[],'sessions':[],'goals':[],'set':{}})
  t.locator('#results input[type=file]').set_input_files({'name':filename,'mimeType':'application/json','buffer':json.dumps(payload).encode()});expect(t.locator('.app-dialog')).to_be_visible();t.locator('.app-dialog button').last.click();t.wait_for_function("!!window.records&&JSON.parse(records.getItem('readtrack_v1')||'null')?.books?.[0]?.id==='restored'");t.wait_for_function('!document.querySelector("#startup")');assert t.evaluate("JSON.parse(records.getItem('readtrack_v1')).books[0].title")==filename
 print('PASS actual directory writes in OPFS: rotation/retention/readback, invalid-state preservation, download fallback, workspace backup, both legacy/current filenames restored through UI. External directory permission dialog remains a manual check.')
 b.close()
