from playwright.sync_api import sync_playwright,expect
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page();errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/'));f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
 t.evaluate("""async()=>{const lib={books:[{id:'b',title:'Livro de teste',totalPages:100,currentPage:50,status:'doing'}],articles:[],sessions:Array.from({length:365},(_,i)=>({id:'sess'+i,bookId:'b',startTime:Date.now()-i*86400000,pagesRead:4,duration:240000})),set:{},goals:[]};await records.setItemAsync('readtrack_v1',JSON.stringify(lib))}""")
 t.reload();expect(f.locator('#daily-date')).to_be_visible()
 for width in [360,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for v in ['dash','lib','read','stats','hist','set']:
   f.locator('body').evaluate('(e,v)=>pdfReader.navigate(v)',v);assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth+1'),(width,v)
 f.get_by_text('Rotina de leitura',exact=True).click();f.locator('[name=frequency]').select_option('alternate');f.get_by_text('Salvar rotina',exact=True).click();expect(f.locator('#habit-form output')).to_contain_text('salva')
 timings=t.evaluate("""async()=>{const start=performance.now();const {blob}=await compactBackup.createCopy();const saved=performance.now();const {records:restored,info}=await compactBackup.inspectCopy(blob);await compactBackup.restoreCopy(restored,false);return [blob.size,saved-start,performance.now()-saved,info.sessoes]}""");assert timings[3]==365,timings
 assert not errors,errors
 print('365 sessions: bytes, compression ms, validation+restore ms, count',timings)
 print('PASS overflow all six sections at 360,768,1280, habit settings, gzip roundtrip')
