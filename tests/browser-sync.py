import base64,subprocess,os,uuid,shutil
from playwright.sync_api import sync_playwright,expect
base=os.environ.get('SYNC_TEST_URL','http://127.0.0.1:3400/')
user=uuid.uuid4().hex
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 def login(first):
  t=b.new_page(viewport={'width':1280 if first else 390,'height':850},has_touch=not first,is_mobile=not first)
  t.on('pageerror',lambda e:print('error',e))
  t.goto(base)
  f=t.frame_locator('#rt-frame')
  f.locator('[data-tour=skip]').click(timeout=6000)
  f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()')
  f.locator('#sync input[name=login]').fill(user,timeout=5000)
  f.locator('#sync input[type=password]').fill(user+'x')
  with t.expect_navigation(timeout=8000):
   f.locator('#sync button').nth(0 if not first else 1).click()
  f.locator('[data-tour=skip]').click(timeout=6000)
  t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
  return t
 a=login(True);c=login(False)
 def goal(t,n):
  f=t.frame_locator('#rt-frame')
  f.locator('[data-quick-goal]').first.click(timeout=5000)
  f.locator('#quick-goal-target').fill(str(n))
  f.locator('.quick-goal-dialog [type=submit]').click()
 def check(t,n):
  t.wait_for_function('(n)=>window.records&&JSON.parse(records.getItem("readtrack_v1")||"{}").goals?.length===n',arg=n,timeout=8500)
 goal(a,25);check(c,1)
 c.context.set_offline(True);goal(c,20);check(c,2);c.reload();check(c,2)
 goal(a,30);check(a,2);a.wait_for_timeout(1300)
 c.context.set_offline(False);check(c,3);check(a,3)
 print('OK: accounts, live, offline reload, merge')
 pdf=base64.b64encode(subprocess.check_output(['node','-e',"require('pdf-lib').PDFDocument.create().then(async d=>{d.addPage();process.stdout.write(await d.save())})"])).decode()
 a.evaluate("""async pdf=>{const db=JSON.parse(records.getItem('readtrack_v1'));db.books.push({id:'test',title:'PDF',pdfData:pdf});await records.setItemAsync('readtrack_v1',JSON.stringify(db))}""",pdf)
 c.wait_for_function("""pdf=>JSON.parse(records.getItem('readtrack_v1')).books[0]?.pdfData===pdf""",arg=pdf,timeout=8000)
 path=base+'api/'+a.evaluate("JSON.parse(localStorage.getItem('rt.account')).id")
 headers={'Origin':base.rstrip('/')}
 assert a.request.put(path+'/data',data={'rev':0,'data':{}},headers=headers).status==409
 assert a.request.put(path+'/data',data={'rev':0,'data':{}},headers={'Origin':'https://example.org'}).status==403
 other=p.request.new_context()
 assert other.get(path+'/data').status==401
 assert other.post(base+'api/register',headers=headers,data={'login':uuid.uuid4().hex,'password':uuid.uuid4().hex}).ok
 assert other.get(path+'/data').status==401
 assert a.request.post(path+'/logout',headers=headers,data={}).ok
 assert a.request.get(path+'/data').status==401
 print('OK: attachment payload, revision, origin, account isolation, logout')
 b.close()
