import os,uuid,json,shutil
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3400/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 a=b.new_page(viewport={'width':1280,'height':1000});c=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 errors=[]
 for t in [a,c]:
  t.on('pageerror',lambda e:errors.append(str(e)));t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
 def settings(t):t.frame_locator('#rt-frame').locator('#nv [data-nav=set]').first.evaluate('e=>e.click()')
 def goal(t,n):
  f=t.frame_locator('#rt-frame');f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');f.locator('[data-quick-goal]').first.click();f.locator('#quick-goal-target').fill(str(n));f.locator('.quick-goal-dialog [type=submit]').click()
 def count(t,n):t.wait_for_function('(n)=>window.records&&JSON.parse(records.getItem("readtrack_v1")||"{}").goals?.length===n',arg=n,timeout=15000)
 goal(a,25);settings(a);f=a.frame_locator('#rt-frame');f.locator('[data-eco-consent]').check();f.get_by_role('button',name='Criar QR Code',exact=True).click();expect(f.locator('.eco-qr')).to_be_visible();invite=f.locator('[data-eco-invite]').input_value();f.locator('.eco-qr').screenshot(path='../qa/eco-qr.png');f.locator('.eco-close').click()
 settings(c);g=c.frame_locator('#rt-frame');g.get_by_role('button',name='Ler QR Code',exact=True).click();g.locator('input[aria-label="Imagem do QR Code"]').set_input_files('../qa/eco-qr.png');expect(g.locator('[data-eco-code]')).to_have_value(invite.split('echo=')[1]);g.locator('[data-eco-name]').fill('Celular QA');g.locator('[data-eco-consent]').check();g.get_by_role('button',name='Solicitar conexão',exact=True).click();expect(g.locator('#eco-settings output')).to_contain_text('aprovação',timeout=10000)
 # Pending devices cannot read or write group data.
 device=c.evaluate('new Promise(ok=>{const r=studyDB.transaction("settings").objectStore("settings").get("eco.readtrack.v1");r.onsuccess=()=>ok(r.result.device)})')
 headers={'Authorization':'Bearer '+device['token'],'Origin':BASE.rstrip('/')}
 assert c.request.get(BASE+'eco/api/changes',headers=headers).status==403
 row=f.locator('.eco-devices li').filter(has_text='Celular QA');expect(row).to_be_visible(timeout=10000);row.get_by_role('button',name='Aprovar',exact=True).click();count(c,1)
 goal(c,20);count(a,2)
 c.context.set_offline(True);goal(c,30);count(c,3);c.reload();count(c,3)
 goal(a,40);count(a,3);a.wait_for_timeout(1500);c.context.set_offline(False);count(c,4);count(a,4)
 print('PASS QR image decode, explicit approval, two-way goals, offline reload, concurrent edits and reconnect')
 # Book-specific annotations and page positions flow through their actual storage keys.
 a.evaluate('records.setItemAsync("bookmarks.testdoc",JSON.stringify([1,3]))')
 c.wait_for_function('records.getItem("bookmarks.testdoc")===JSON.stringify([1,3])',timeout=15000)
 a.evaluate('records.removeItem("bookmarks.testdoc")')
 c.wait_for_function('records.getItem("bookmarks.testdoc")===null',timeout=15000)
 # An interrupted IndexedDB receipt must not advance the cursor or lose the next retry.
 cursor=c.evaluate('new Promise(ok=>{const r=studyDB.transaction("settings").objectStore("settings").get("eco.readtrack.v1");r.onsuccess=()=>ok(r.result.cursor)})')
 c.evaluate("""()=>{const original=studyDB.transaction.bind(studyDB);studyDB.transaction=(...args)=>{const tx=original(...args);if(args[1]==='readwrite'&&Array.isArray(args[0])&&args[0].includes('records')&&args[0].includes('settings')){const objectStore=tx.objectStore.bind(tx);tx.objectStore=name=>{const store=objectStore(name);if(name==='records'){const put=store.put.bind(store);store.put=(v,k)=>{const result=put(v,k);if(k==='bookmarks.abort'){studyDB.transaction=original;queueMicrotask(()=>{tx.abort();window.receiptAborted=true})}return result}}return store}}return tx}}""")
 a.evaluate('records.setItemAsync("bookmarks.abort","[2]")')
 c.wait_for_function('window.receiptAborted===true',timeout=15000)
 assert c.evaluate('records.getItem("bookmarks.abort")') is None
 assert c.evaluate('new Promise(ok=>{const r=studyDB.transaction("settings").objectStore("settings").get("eco.readtrack.v1");r.onsuccess=()=>ok(r.result.cursor)})')==cursor
 c.wait_for_function('records.getItem("bookmarks.abort")==="[2]"',timeout=15000)
 print('PASS interrupted receipt rolls back data and cursor, then retries automatically')
 settings(a);settings(c);a.reload();settings(a);f=a.frame_locator('#rt-frame')
 row=f.locator('.eco-devices li').filter(has_text='Celular QA');row.get_by_role('button',name='Revogar',exact=True).click();expect(c.frame_locator('#rt-frame').locator('#eco-settings output')).to_contain_text('revogado',timeout=15000)
 assert c.request.get(BASE+'eco/api/changes',headers=headers).status==403
 count(c,4)
 for t in [a,c]:
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  f=t.frame_locator('#rt-frame');assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth')
  t.screenshot(path='../qa/eco-'+('desktop' if t==a else 'mobile')+'.png')
 assert not errors,errors
 print('PASS bookmark changes/deletions, retained identity, revocation, local data preservation, responsive settings')
 b.close()
