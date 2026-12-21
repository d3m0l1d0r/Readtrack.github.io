from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import os,shutil,json
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,12,15,12,tzinfo=timezone.utc));errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
 t.evaluate('''async()=>{const sessions=[];for(let i=0;i<90;i++){if(i%7===0)continue;sessions.push({id:'w'+i,bookId:'book1',startTime:new Date(2026,8,1+i,10).getTime(),pagesRead:i%40+2,duration:([5,25,40,80,140][i%5])*60000,pomodoroCycles:1})}await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'book1',title:'Leitura em curso',author:'Autora',totalPages:300,currentPage:140,status:'doing'}],articles:[],sessions,goals:[],set:{}}));await new Promise(ok=>{const tx=studyDB.transaction('settings','readwrite');tx.objectStore('settings').put({version:2,surface:'glass',background:'custom',image:'data:image/png;base64,aGVsbG8=',transparency:40,calendarPosition:'left',calendarPalette:'mono'},'readtrack.workspace.v1');tx.oncomplete=ok;});}''');t.reload();expect(f.locator('.activity-widget h2')).to_be_visible();snapshot=t.evaluate('records.getItem("readtrack_v1")');assert f.locator('.activity-day').count()==365
 for level in range(6):assert f.locator('.activity-day.level-'+str(level)).count()>0
 def assert_square_map():
  geometry=f.locator('.activity-grid').evaluate("grid=>({rows:getComputedStyle(grid).gridTemplateRows.split(' ').length,cells:[...grid.querySelectorAll('button')].map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return [b.width,b.height,s.borderRadius]})})")
  assert geometry['rows']==7
  assert all(w==h==14 and radius=='0px' for w,h,radius in geometry['cells']),geometry
  assert f.locator('.activity-widget .activity-legend i').evaluate_all("es=>es.every(e=>getComputedStyle(e).borderRadius==='0px'&&e.getBoundingClientRect().width===e.getBoundingClientRect().height)")
 assert_square_map()
 f.locator('[aria-label="Ano do mapa de leitura"]').select_option('2024');assert f.locator('.activity-day').count()==366;assert_square_map();f.locator('[aria-label="Ano do mapa de leitura"]').select_option('2026')
 expect(f.locator('html')).to_have_attribute('data-surface-style','solid');expect(f.locator('html')).to_have_attribute('data-wallpaper','off');expect(f.locator('html')).to_have_attribute('data-calendar-position','left')
 f.locator('[aria-label="Consultar dia no mapa de leitura"]').fill('2026-09-02');f.locator('[aria-label="Consultar dia no mapa de leitura"]').dispatch_event('change');expect(f.locator('.activity-detail')).to_contain_text('3 páginas');f.locator('.activity-day[data-date="2026-09-02"]').focus();t.keyboard.press('ArrowRight');assert f.locator('.activity-day[data-date="2026-09-09"]').evaluate('e=>e===document.activeElement')
 def settings():f.locator('body').evaluate('()=>pdfReader.navigate("set")');f.locator('.settings-advanced').evaluate('e=>e.open=true')
 settings();assert not f.locator('[data-workspace=surface],[data-workspace=opacity],[data-workspace-background]').count();expect(f.locator('[data-workspace=calendarPalette]')).to_have_value('mono')
 # Failed preference write rolls back the widget and preserves library data.
 t.evaluate('''()=>{const original=studyDB.transaction.bind(studyDB);studyDB.transaction=(...args)=>{const tx=original(...args);if((args[0]==='settings'||Array.isArray(args[0])&&args[0].includes('settings'))&&args[1]==='readwrite'){studyDB.transaction=original;queueMicrotask(()=>tx.abort())}return tx}}''');f.locator('[data-workspace=calendarPosition]').select_option('right');expect(f.locator('#workspace-feedback')).to_contain_text('preservada');expect(f.locator('[data-workspace=calendarPosition]')).to_have_value('left');assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 f.locator('[data-workspace=calendarPosition]').select_option('bottom');expect(f.locator('#workspace-feedback')).to_contain_text('salva');t.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();expect(f.locator('html')).to_have_attribute('data-calendar-position','bottom')
 for width in [320,390,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for view in ['dash','set']:
   f.locator('body').evaluate('(e,v)=>pdfReader.navigate(v)',view);assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,view)
   if view=='dash':assert_square_map()
 settings();f.locator('[data-workspace=heatmap]').uncheck();f.locator('body').evaluate('()=>pdfReader.navigate("dash")');expect(f.locator('.activity-widget')).not_to_be_visible();settings();f.locator('[data-workspace-reset]').click();expect(f.locator('#workspace-feedback')).to_contain_text('salva');assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 t.goto(BASE+'privacidade.html');expect(t.locator('html')).to_have_attribute('data-surface-style','solid');expect(t.locator('html')).to_have_attribute('data-wallpaper','off');assert not errors,errors
 print('PASS workspace: decorative preference migration, widget preservation, square sharp-cornered 365/366-day maps at four widths, six levels, keyboard, failed-write rollback, persistence, four widths, safe reset, public opaque surface');b.close()
