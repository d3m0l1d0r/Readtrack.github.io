"""Two independent browsers with the real Supabase SDK and a deterministic Auth/REST/Realtime test double.
Real database authorization/CAS checks are in supabase/tests/readtrack_rls.sql (rollback-only).
"""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlparse,parse_qs
import json,time,base64,shutil,os,subprocess,uuid
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
API='https://vsxwgpnackyvldijdyit.supabase.co'
A='11111111-1111-4111-8111-111111111111';B='22222222-2222-4222-8222-222222222222'
fixture=Path('../qa/sync-fixture.pdf');fixture.parent.mkdir(exist_ok=True)
subprocess.run(['node','--input-type=module','-e',"import {PDFDocument,StandardFonts} from 'pdf-lib';import fs from 'node:fs/promises';const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<3;i++)d.addPage().drawText('Private reading fixture '+i,{x:40,y:740,font:f,size:18});await fs.writeFile(process.argv[1],await d.save());",str(fixture)],check=True)
encoded=base64.b64encode(fixture.read_bytes()).decode();rows={};rpc_payloads=[];peers=[];offline=set();errors=[]
def token(user):
 def enc(v):return base64.urlsafe_b64encode(json.dumps(v).encode()).decode().rstrip('=')
 return enc({'alg':'HS256','typ':'JWT'})+'.'+enc({'sub':user,'role':'authenticated','exp':int(time.time())+3600})+'.test-only-signature'
def owner(value):
 try:return json.loads(base64.urlsafe_b64decode(value.split('.')[1]+'==='))['sub']
 except:return None
def user(uid,email=None):return {'id':uid,'aud':'authenticated','role':'authenticated','email':email or ('a@example.invalid' if uid==A else 'b@example.invalid'),'app_metadata':{'provider':'email','providers':['email']},'user_metadata':{},'created_at':'2026-01-01T00:00:00Z'}
def session(uid):return {'access_token':token(uid),'refresh_token':'rt_mock_'+uid,'token_type':'bearer','expires_in':3600,'expires_at':int(time.time())+3600,'user':user(uid)}
def install(context,name):
 def route(r):
  req=r.request;path=urlparse(req.url).path;params=parse_qs(urlparse(req.url).query);body=req.post_data_json if req.post_data else {};uid=owner(req.headers.get('authorization','').removeprefix('Bearer '))
  def send(data,status=200):r.fulfill(status=status,json=data)
  if path=='/auth/v1/token':
   if body.get('password')=='wrong':return send({'code':'invalid_credentials','msg':'Invalid login credentials'},400)
   who=A if body.get('email','').startswith('a@') or str(body.get('refresh_token','')).endswith(A) else B
   return send(session(who))
  if path=='/auth/v1/user':return send(user(uid))
  if path=='/auth/v1/signup':return send(user(A,body.get('email')))
  if path=='/auth/v1/recover':return send({})
  if path=='/auth/v1/logout':r.fulfill(status=204,body='');return
  if path=='/rest/v1/readtrack_records':
   if not uid:return send({'message':'No session'},401)
   result=sorted([v for (u,k),v in rows.items() if u==uid],key=lambda v:v['key'])
   after=params.get('key',[''])[0]
   if after.startswith('gt.'):result=[v for v in result if v['key']>after[3:]]
   return send(result[:int(params.get('limit',['200'])[0])])
  if path=='/rest/v1/rpc/readtrack_write_record':
   assert uid==body['p_owner'],'Account-bound RPC must reject token/account mismatch'
   payload=body['p_payload'];rpc_payloads.append(payload);assert 'pdfData' not in json.dumps(payload) and encoded not in json.dumps(payload)
   key=body['p_key'];previous=rows.get((uid,key));version=previous['version'] if previous else 0
   if previous and previous['mutation_id']==body['p_mutation']:return send([{**previous,'applied':True}])
   if version!=body['p_base_version']:return send([{**previous,'applied':False}])
   row={'user_id':uid,'key':key,'payload':payload,'deleted':body['p_deleted'],'version':version+1,'mutation_id':body['p_mutation']};rows[(uid,key)]=row
   for peer in peers:
    if peer['name'] not in offline and peer.get('uid')==uid and peer.get('topic'):
     packet={'ids':[1],'data':{'schema':'public','table':'readtrack_records','type':'UPDATE' if previous else 'INSERT','record':row,'old_record':{},'columns':[{'name':'user_id','type':'uuid'},{'name':'key','type':'text'},{'name':'payload','type':'jsonb'},{'name':'deleted','type':'bool'},{'name':'version','type':'int8'},{'name':'mutation_id','type':'uuid'}],'commit_timestamp':'2026-12-21T00:00:00Z'}}
     peer['send']('postgres_changes',packet)
   return send([{**row,'applied':True}])
  raise AssertionError('Unexpected Supabase request '+path)
 context.route(API+'/**',route)
 def websocket(ws):
  peer={'name':name};peers.append(peer)
  def receive(message):
   value=json.loads(message)
   if isinstance(value,list):join_ref,ref,topic,event,payload=value
   else:join_ref,ref,topic,event,payload=value.get('join_ref'),value.get('ref'),value['topic'],value['event'],value.get('payload',{})
   def emit(event,data):
    msg=[join_ref,None,topic,event,data] if isinstance(value,list) else {'topic':topic,'event':event,'payload':data,'ref':None,'join_ref':join_ref}
    try:ws.send(json.dumps(msg))
    except:pass
   if event=='phx_join':
    peer['send']=emit
    peer.update({'topic':topic,'uid':owner(payload.get('access_token',''))});bindings=[{**b,'id':1} for b in payload.get('config',{}).get('postgres_changes',[])]
    data={'status':'ok','response':{'postgres_changes':bindings}}
   elif event=='heartbeat':data={'status':'ok','response':{}}
   elif event=='phx_leave':peer['topic']=None;return
   else:return
   reply=[join_ref,ref,topic,'phx_reply',data] if isinstance(value,list) else {'topic':topic,'event':'phx_reply','payload':data,'ref':ref,'join_ref':join_ref}
   ws.send(json.dumps(reply))
  ws.on_message(receive)
 context.route_web_socket('wss://vsxwgpnackyvldijdyit.supabase.co/realtime/v1/**',websocket)
def frame(page):return page.frame_locator('#rt-frame')
def library(page):return json.loads(page.evaluate("records.getItem('readtrack_v1')||'{\"books\":[]}'"))
def edit(page,**values):page.evaluate('(fields)=>{const s=JSON.parse(records.getItem("readtrack_v1"));Object.assign(s.books[0],fields);return records.setItemAsync("readtrack_v1",JSON.stringify(s))}',values)
def login(page,email='a@example.invalid'):
 f=frame(page);expect(f.locator('[data-account-access]')).to_be_visible();f.locator('[data-account-access]').click();f.locator('.account-form [name=email]').fill(email);f.locator('.account-form [name=password]').fill('Study-password-123');f.locator('.account-form [type=submit]').click();expected=A if email.startswith('a@') else B
 page.wait_for_function('(id)=>window.studyDB?.name==="readtrack-account-"+id&&document.querySelector("#rt-frame")?.contentDocument?.querySelector("[data-account-access]")',arg=expected)
def settings(page):frame(page).locator('body').evaluate('()=>pdfReader.navigate("set")')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);c1=browser.new_context();c2=browser.new_context();install(c1,'one');install(c2,'two');one=c1.new_page();two=c2.new_page()
 for page in [one,two]:page.on('pageerror',lambda e:errors.append(str(e)));page.goto(BASE);frame(page).locator('[data-tour=skip]').click();expect(frame(page).locator('[data-account-access]')).to_be_visible()
 # Signup, recovery and invalid-password paths do not require real messages in this fixture.
 f=frame(one);f.locator('[data-account-access]').click();f.locator('.account-form [name=email]').fill('a@example.invalid');f.locator('.account-form [name=password]').fill('wrong');f.locator('.account-form [type=submit]').click();expect(f.locator('#account-feedback')).to_have_text('E-mail ou senha incorretos.');f.locator('.account-links').get_by_role('button',name='Criar conta',exact=True).click();f.locator('.account-form [name=email]').fill('a@example.invalid');f.locator('.account-form [name=password]').fill('Study-password-123');f.locator('.account-form [type=submit]').click();expect(f.locator('#account-feedback')).to_contain_text('Confira seu e-mail');f.locator('.account-links').get_by_role('button',name='Já tenho conta',exact=True).click();f.locator('.account-links').get_by_role('button',name='Esqueci minha senha',exact=True).click();f.locator('.account-form [name=email]').fill('a@example.invalid');f.locator('.account-form [type=submit]').click();expect(f.locator('#account-feedback')).to_contain_text('Se houver uma conta');f.locator('.account-dialog header button').click()
 # A guest's PDF stays intact in the guest DB; importing only transmits allowlisted metadata.
 one.evaluate('''async data=>{const file=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'local.pdf',{type:'application/pdf'});const meta=await document.querySelector('#rt-frame').contentWindow.pdfReader.inspect(file);await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'b',...meta,title:'Study',author:'Author',status:'doing',currentPage:1,pdfData:data}],articles:[],sessions:[],goals:[{id:'g',type:'pagesDay',target:20}],set:{}}));await records.setItemAsync('knowledge-os.highlights.v1.'+meta.pdfKey,JSON.stringify([{id:'n',page:1,text:'Quote',comment:'Study comment',color:'Azul',rects:[[.1,.1,.4,.03]]}]));}''',encoded)
 one.evaluate('localStorage.setItem("readtrack_v1",JSON.stringify({books:[{id:"legacy-private",title:"Legacy guest only"}]}))')
 login(one);assert not library(one).get('books',[]);settings(one);frame(one).get_by_role('button',name='Trazer dados deste dispositivo',exact=True).click();frame(one).locator('.app-dialog button').last.click();one.wait_for_function('!!window.records&&JSON.parse(records.getItem("readtrack_v1")||"{}").books?.length===1');expect(frame(one).locator('[data-account-access]')).to_be_visible();one.wait_for_function('window.readTrackSync?.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000)
 login(two);two.wait_for_function('!!window.records&&JSON.parse(records.getItem("readtrack_v1")||"{}").books?.length===1',timeout=20000);assert library(one)['books'][0]['pdfData']==encoded;assert 'pdfData' not in library(two)['books'][0];assert two.evaluate("records.keys().some(k=>k.startsWith('knowledge-os.highlights.v1.'))")
 print('PASS initial import, two devices, PDF isolation',flush=True)
 # Open-app updates arrive over Realtime, without a manual sync click.
 edit(one,title='Realtime title')
 try:two.wait_for_function('JSON.parse(records.getItem("readtrack_v1")).books[0].title==="Realtime title"',timeout=20000)
 except Exception:
  print('REALTIME DEBUG',[(peer.get('name'),peer.get('uid'),peer.get('topic')) for peer in peers],errors,one.evaluate('readTrackSync.status'),two.evaluate('readTrackSync.status'),[(k,v['version'],v.get('payload',{}).get('data',{}).get('title')) for (u,k),v in rows.items() if v.get('payload')],flush=True);raise
 print('PASS realtime update',flush=True)
 # Durable offline edits survive a full reload, then merge disjoint fields on reconnection.
 one.evaluate('navigator.serviceWorker.ready');one.wait_for_function('!!navigator.serviceWorker.controller');offline.add('one');c1.set_offline(True);edit(one,author='Offline author',currentPage=2);one.reload();expect(frame(one).locator('[data-account-access]')).to_be_visible();assert library(one)['books'][0]['author']=='Offline author';edit(two,title='Remote title');two.wait_for_function('readTrackSync.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000);offline.remove('one');c1.set_offline(False);one.wait_for_function('JSON.parse(records.getItem("readtrack_v1")).books[0].title==="Remote title"',timeout=20000);two.wait_for_function('JSON.parse(records.getItem("readtrack_v1")).books[0].author==="Offline author"',timeout=20000)
 print('PASS durable offline edits and disjoint merge',flush=True)
 # Overlapping edits keep both variants until the user selects one.
 offline.add('one');c1.set_offline(True);edit(one,title='Local alternative');edit(two,title='Cloud alternative');two.wait_for_function('readTrackSync.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000);offline.remove('one');c1.set_offline(False);one.wait_for_function('readTrackSync.status.conflicts>0',timeout=20000);settings(one);frame(one).get_by_role('button',name='Revisar 1 conflitos').click();expect(frame(one).locator('.account-conflict')).to_be_visible();frame(one).get_by_role('button',name='Usar deste aparelho',exact=True).click();two.wait_for_function('JSON.parse(records.getItem("readtrack_v1")).books[0].title==="Local alternative"',timeout=20000);frame(one).get_by_role('button',name='Fechar',exact=True).click()
 one.wait_for_function('readTrackSync.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000)
 # Metadata removal never uploads or destroys the device's only PDF copy. It can be rebound locally.
 restored=library(two)['books'][0]
 two.evaluate('()=>{const s=JSON.parse(records.getItem("readtrack_v1"));s.books=[];return records.setItemAsync("readtrack_v1",JSON.stringify(s))}');one.wait_for_function('JSON.parse(records.getItem("readtrack_v1")).books.length===0',timeout=20000)
 assert one.evaluate('async()=>{const d=studyDB.transaction("documents").objectStore("documents");return await new Promise(ok=>{const r=d.getAllKeys();r.onsuccess=()=>ok(r.result.some(k=>String(k).startsWith("local:")))});}')
 two.evaluate('(b)=>{const s=JSON.parse(records.getItem("readtrack_v1"));s.books=[b];return records.setItemAsync("readtrack_v1",JSON.stringify(s))}',restored);one.wait_for_function('(bytes)=>JSON.parse(records.getItem("readtrack_v1")).books[0]?.pdfData===bytes',arg=encoded,timeout=20000)
 # Explicit erasure removes synchronized study data and local private copies, while the original guest DB is untouched.
 one.wait_for_function('readTrackSync.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000);settings(one);frame(one).locator('.settings-danger summary').click();frame(one).locator('[data-act=clr]').click();frame(one).locator('[data-act=clr]').click();two.wait_for_function('JSON.parse(records.getItem("readtrack_v1")).books.length===0',timeout=20000);one.wait_for_function('readTrackSync.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000)
 assert not one.evaluate('records.keys().some(k=>k.startsWith("knowledge-os.highlights.v1."))')
 assert one.evaluate('async()=>{const r=studyDB.transaction("documents").objectStore("documents").count();return await new Promise(ok=>r.onsuccess=()=>ok(r.result===0))}')
 one.evaluate('()=>{const s=JSON.parse(records.getItem("readtrack_v1"));s.books=[{id:"account-only",title:"Account A only",author:"Author",totalPages:100,currentPage:1}];return records.setItemAsync("readtrack_v1",JSON.stringify(s))}');one.wait_for_function('readTrackSync.status.phase==="synced"&&readTrackSync.status.pending===0',timeout=20000)
 print('PASS synchronized erasure and private PDF archival/rebind',flush=True)
 # A different account gets a distinct DB, never the previous account's documents or queued changes.
 settings(one);frame(one).get_by_role('button',name='Sair da conta',exact=True).click();one.wait_for_function('window.studyDB?.name==="knowledge-os"&&!!window.records');expect(frame(one).locator('[data-account-access]')).to_be_visible();assert library(one)['books'][0]['pdfData']==encoded
 login(one,'b@example.invalid');one.wait_for_function('!!window.readTrackSync');assert library(one).get('books',[])==[];assert not [r for (u,k),r in rows.items() if u==B and r['payload'] and r['payload']['type']=='book'];assert 'rt_mock' not in one.evaluate('JSON.stringify(records.snapshot())')
 assert not errors,errors;assert rpc_payloads and all('pdfData' not in json.dumps(p) for p in rpc_payloads)
 print('PASS sync: actual SDK, email/password UI, two independent devices, realtime, offline/reload/outbox, disjoint merge, conflict resolution, per-account DB isolation, preserved local PDF and zero PDF uploads',flush=True);browser.close()
