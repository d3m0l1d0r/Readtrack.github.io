from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import os,shutil,json
base=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,3,15,12,tzinfo=timezone.utc));errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(base);f=t.frame_locator('#rt-frame');expect(f.locator('.welcome-tour')).to_be_visible();f.locator('[data-tour=skip]').click()
 # Wait for the dashboard reveal before reading geometry.
 expect(f.locator('.wk')).to_be_visible()
 # Metrics and goals share the top composition, followed by the weekly summary.
 assert f.locator('.overview-metrics').bounding_box()['y']<f.locator('.study-planning').bounding_box()['y']<f.locator('.wk').bounding_box()['y']
 f.locator('[data-goal-calendar]').click();expect(f.locator('.goal-calendar-dialog')).to_be_visible();f.locator('[data-calendar=create]').click();expect(f.locator('.quick-goal-dialog')).to_be_visible();expect(f.locator('#quick-goal-target')).to_have_value('20');f.locator('[data-value="25"]').click();f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();expect(f.locator('.goal-summary-detail')).to_contain_text('0 de 25 pág.');assert not f.locator('.wkg .daily-goal-line').count()
 library=json.loads(t.evaluate('records.getItem("readtrack_v1")'))
 for i in range(7):library['sessions'].append({'id':'s'+str(i),'startTime':int(datetime(2026,3,9+i,10,tzinfo=timezone.utc).timestamp()*1000),'pagesRead':i+5 if i<6 else 15,'duration':(i+1)*600000,'startPage':0,'endPage':15})
 t.evaluate('(x)=>records.setItemAsync("readtrack_v1",JSON.stringify(x))',library);t.reload();expect(f.locator('.goal-summary-detail')).to_contain_text('15 de 25 pág.');assert f.locator('.wkg .wv').all_text_contents()==['10m','20m','30m','40m','50m','1h00','1h10']
 snapshot=t.evaluate('records.getItem("readtrack_v1")');f.locator('[data-goal-calendar]').click();expect(f.locator('.goal-calendar-references')).to_contain_text('15 de 25 pág.');expect(f.locator('.goal-calendar-references')).to_contain_text('6,4 pág./dia')
 for _ in range(45):
  t.keyboard.press('Tab');assert f.locator('.goal-calendar-dialog').evaluate('e=>e.contains(document.activeElement)')
 f.locator('.goal-calendar-day[data-date="2026-03-10"]').click();expect(f.locator('.goal-calendar-references')).to_contain_text('6 de 25 pág.');f.locator('[data-calendar=previous]').click();expect(f.locator('.goal-calendar-month strong')).to_contain_text('fevereiro');expect(f.locator('.goal-calendar-day[aria-pressed=true]')).to_have_text('1');f.locator('[data-calendar=next]').click();expect(f.locator('.goal-calendar-month strong')).to_contain_text('março');t.keyboard.press('Escape');assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 count=lambda:len(json.loads(t.evaluate('records.getItem("readtrack_v1")'))['goals'])
 original=count();f.locator('[data-quick-goal]').click();f.locator('#quick-goal-target').fill('0');f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).to_be_visible();t.keyboard.press('Escape');assert count()==original
 t.evaluate('()=>{window.originalWrite=records.setItemAsync;records.setItemAsync=()=>Promise.reject(Error("quota"));}');f.locator('[data-quick-goal]').click();f.locator('[data-value="20"]').click();f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-error')).to_contain_text('Não foi possível salvar');assert count()==original;t.evaluate('()=>{records.setItemAsync=originalWrite;}');f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();assert count()==original+1
 for kind,value in [('minDay','90'),('hoursWeek','2.5'),('booksMonth','2'),('booksYear','12')]:
  f.locator('[data-quick-goal]').click();f.locator('#quick-goal-type').select_option(kind);f.locator('#quick-goal-target').fill(value);f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible()
 t.reload();f.locator('[data-goal-calendar]').click();expect(f.locator('.goal-calendar-references')).to_contain_text('70 de 90 min');expect(f.locator('.goal-calendar-references')).to_contain_text('30 min/dia');t.keyboard.press('Escape')
 for width,height in [(320,568),(375,812),(768,900),(1280,1000)]:
  t.set_viewport_size({'width':width,'height':height});f.locator('[data-goal-calendar]').click();r=f.locator('.goal-calendar-dialog').bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=width+1 and r['y']+r['height']<=height+1;assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth');t.keyboard.press('Escape');f.locator('[data-quick-goal]').click();r=f.locator('.quick-goal-dialog').bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=width+1 and r['y']+r['height']<=height+1;t.keyboard.press('Escape')
 assert not errors,errors;print('PASS: minute overview, goals below metrics, quick creation, readonly monthly popup, navigation/selection, page/minute averages, persistence, keyboard, validation, failed save/retry and 4 viewport sizes. No JS errors.');b.close()
