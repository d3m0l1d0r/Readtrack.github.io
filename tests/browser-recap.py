from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
from PIL import Image
import os,shutil,json
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,12,15,12,tzinfo=timezone.utc));errors=[];posts=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:posts.append(r.url) if r.method=='POST' else None);t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
 t.evaluate('''async()=>{const titles=['Dom Casmurro','Orgulho e Preconceito','Memórias Póstumas de Brás Cubas','A Arte da Guerra','1984'];const authors=['Machado de Assis','Jane Austen','Machado de Assis','Sun Tzu','George Orwell'];const books=titles.map((title,i)=>{const c=document.createElement('canvas');c.width=300;c.height=420;const x=c.getContext('2d');x.fillStyle=['#244e48','#c2b1a2','#2b3854','#654b47','#345647'][i];x.fillRect(0,0,300,420);x.strokeStyle='#e5dfc2';x.lineWidth=2;x.strokeRect(20,20,260,380);x.fillStyle='#f6efdf';x.font='25px Georgia';let y=150;for(const word of title.split(' ')){x.fillText(word,35,y);y+=32}x.font='13px Arial';x.fillText(authors[i],35,365);return{id:'b'+i,pdfData:btoa('PRIVATE_PDF_DATA'),summary:'PRIVATE_SUMMARY',title,author:authors[i],category:i===3?'Estratégia':'Literatura',totalPages:300,currentPage:140,status:i<2?'done':'doing',finishDate:i<2?'2026-11-20':'',cover:c.toDataURL('image/png')}});const sessions=books.map((book,i)=>({id:'s'+i,bookId:book.id,startTime:new Date(2026,10,i+1,10).getTime(),pagesRead:300-i*45,duration:(150-i*20)*60000,startPage:0,endPage:300-i*45,pomodoroCycles:2}));await records.setItemAsync('readtrack_v1',JSON.stringify({books,articles:[],sessions,goals:[],set:{}}))}''')
 t.reload();t.wait_for_function("window.records&&document.querySelector('#rt-frame')?.contentWindow?.pdfReader");snapshot=t.evaluate('records.getItem("readtrack_v1")');assert 'pdfData' not in t.evaluate('JSON.stringify(document.querySelector("#rt-frame").contentWindow.pdfReader.monthlyShareSnapshot())');assert 'PRIVATE_SUMMARY' not in t.evaluate('JSON.stringify(document.querySelector("#rt-frame").contentWindow.pdfReader.monthlyShareSnapshot())');f.locator('#nv [data-nav=lib]').first.evaluate('e=>e.click()');f.locator('.reading-share-menu summary').click();f.locator('[data-reading-recap]').first.click();d=f.locator('.recap-dialog');expect(d).to_be_visible();f.locator('#recap-month').fill('2026-11');f.locator('#recap-month').dispatch_event('change');expect(f.locator('#recap-download')).to_be_enabled();expect(f.locator('#recap-feedback')).to_contain_text('pronta');expect(f.locator('canvas[role=img]')).to_have_attribute('aria-label',__import__('re').compile('1.050 páginas'))
 t.screenshot(path='../qa/recap-dialog-desktop.png')
 with t.expect_download() as info:f.locator('#recap-download').click()
 info.value.save_as('../qa/recap-story.png');assert Image.open('../qa/recap-story.png').size==(1080,1920)
 f.locator('#recap-format').select_option('feed');f.locator('#recap-look').select_option('paper');expect(f.locator('#recap-download')).to_be_enabled()
 with t.expect_download() as info:f.locator('#recap-download').click()
 info.value.save_as('../qa/recap-feed.png');assert Image.open('../qa/recap-feed.png').size==(1080,1350)
 # Web Share receives a prepared file, and cancellation is a normal outcome.
 t.evaluate('''()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.shared={name:data.files[0].name,type:data.files[0].type,size:data.files[0].size}}})}''')
 f.locator('#recap-share').click();assert t.evaluate('window.shared.name')=='readtrack-2026-11-feed.png';assert t.evaluate('window.shared.type')=='image/png'
 t.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Canceled','AbortError')}})");f.locator('#recap-share').click();expect(f.locator('#recap-feedback')).to_contain_text('cancelado')
 t.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}})");f.locator('#recap-caption').click();expect(f.locator('#recap-caption-fallback')).to_be_visible();assert 'Dom Casmurro' in f.locator('#recap-caption-fallback textarea').input_value()
 # A future month is never exported.
 f.locator('#recap-month').fill('2027-01');f.locator('#recap-month').dispatch_event('change');expect(f.locator('#recap-download')).to_be_disabled();expect(f.locator('#recap-feedback')).to_contain_text('anterior')
 f.locator('#recap-month').fill('2026-10');f.locator('#recap-month').dispatch_event('change');expect(f.locator('#recap-download')).to_be_enabled();expect(f.locator('#recap-feedback')).to_contain_text('não tem atividade')
 f.locator('#recap-format').select_option('story');f.locator('#recap-look').select_option('night');f.locator('#recap-month').fill('2026-11');f.locator('#recap-month').dispatch_event('change');expect(f.locator('#recap-download')).to_be_enabled()
 for width in [320,390,768,1280]:
  t.set_viewport_size({'width':width,'height':900});assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),width;assert d.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),width
  if width==390:t.screenshot(path='../qa/recap-dialog-mobile.png')
 for _ in range(30):t.keyboard.press('Tab');assert d.evaluate('e=>e.contains(document.activeElement)')
 t.keyboard.press('Escape');expect(d).not_to_be_visible();assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 f.locator('#nv [data-nav=stats]').first.evaluate('e=>e.click()');f.locator('.reading-share-menu summary').click();f.locator('[data-reading-recap]').click();expect(f.locator('#recap-format')).to_have_value('story');expect(f.locator('#recap-look')).to_have_value('night');assert not errors,errors;assert not posts,posts
 print('PASS recap: monthly data, Story/feed PNG, Web Share and cancellation, caption fallback, empty/future months, keyboard, 4 widths, preferences, immutable library, no POST')
 b.close()
