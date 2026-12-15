from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import json,os,shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,3,15,12,tzinfo=timezone.utc));errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/'));f=t.frame_locator('#rt-frame');expect(f.locator('.welcome-tour')).to_be_visible();f.locator('[data-tour=skip]').click();expect(f.locator('.welcome-tour')).not_to_be_visible()
 f.locator('[data-quick-goal]').click();expect(f.locator('.quick-goal-dialog')).to_be_visible();expect(f.locator('#quick-goal-type')).to_have_value('pagesDay');expect(f.locator('#quick-goal-target')).to_have_value('20');
 for _ in range(12):
  t.keyboard.press('Tab');assert f.locator('.quick-goal-dialog').evaluate('e=>e.contains(document.activeElement)')
 f.locator('[data-value="25"]').click();f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();expect(f.locator('#nv [data-nav=dash]')).to_have_attribute('aria-current','page');expect(f.locator('#weekly-goal-references')).to_contain_text('25 pág./dia');expect(f.locator('.goal-summary-detail')).to_contain_text('0 de 25 pág.');assert f.locator('.daily-goal-line').count()==8
 # Seed six prior days and today; the recent mean excludes today and includes one empty day.
 payload={'books':[{'id':'book','title':'Livro','totalPages':100,'currentPage':15,'status':'doing'}],'sessions':[],'articles':[],'goals':json.loads(t.evaluate('records.getItem("readtrack_v1")'))['goals'],'set':json.loads(t.evaluate('records.getItem("readtrack_v1")'))['set']}
 for i in range(7):payload['sessions'].append({'id':'s'+str(i),'bookId':'book','startTime':int(datetime(2026,3,9+i,10,tzinfo=timezone.utc).timestamp()*1000),'pagesRead':i+5 if i<6 else 15,'duration':(i+1)*600000,'startPage':0,'endPage':15,'pomodoroCycles':1})
 t.evaluate('(x)=>records.setItemAsync("readtrack_v1",JSON.stringify(x))',payload);t.reload();expect(f.locator('#weekly-goal-references')).to_contain_text('6,4 pág./dia');expect(f.locator('.goal-summary-detail')).to_contain_text('15 de 25 pág.');assert f.locator('.wkg .wv').all_text_contents()==['5p','6p','7p','8p','9p','10p','15p']
 # All page bars share one scale, with separate goal and average lines.
 values=f.locator('.wkg .wt').evaluate_all('''es=>es.map(e=>({bar:parseFloat(e.querySelector('i').style.height),goal:parseFloat(e.querySelector('.daily-goal-line').style.bottom),mean:parseFloat(e.querySelector('.daily-average-line').style.bottom)}))''')
 assert len({v['goal'] for v in values})==1 and len({v['mean'] for v in values})==1
 assert abs(values[0]['bar']/values[0]['goal']-5/25)<.001;assert abs(values[0]['mean']/values[0]['goal']-(45/7)/25)<.001
 t.wait_for_timeout(320);
 # Invalid, cancel and Escape never create records.
 count=lambda: t.evaluate('JSON.parse(records.getItem("readtrack_v1")).goals.length')
 original=count();f.locator('[data-quick-goal]').click();f.locator('#quick-goal-target').fill('0');f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).to_be_visible();assert count()==original;t.keyboard.press('Escape');assert count()==original
 f.locator('[data-quick-goal]').click();f.locator('.quick-goal-actions [data-dismiss]').click();assert count()==original
 # Failed durable write keeps the dialog and values and does not mutate the library.
 t.evaluate('()=>{window.originalWrite=records.setItemAsync;records.setItemAsync=()=>Promise.reject(Error("quota"));}');f.locator('[data-quick-goal]').click();f.locator('[data-value="20"]').click();f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-error')).to_contain_text('Não foi possível salvar');expect(f.locator('#quick-goal-target')).to_have_value('20');assert count()==original;t.evaluate('()=>{records.setItemAsync=originalWrite;}');f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();assert count()==original+1;expect(f.locator('#weekly-goal-references')).to_contain_text('20 pág./dia')
 # Minutes use a minutes target and minutes bars; old page goals are preserved.
 f.locator('[data-quick-goal]').click();f.locator('#quick-goal-type').select_option('minDay');expect(f.locator('.quick-goal-presets')).not_to_be_visible();f.locator('#quick-goal-target').fill('90');f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();expect(f.locator('#weekly-goal-references')).to_contain_text('90 min/dia');expect(f.locator('#weekly-goal-references')).to_contain_text('30 min/dia');assert f.locator('.wkg .wv').first.inner_text()=='10m';t.reload();expect(f.locator('#weekly-goal-references')).to_contain_text('90 min/dia')
 # Weekly/monthly/yearly goals do not replace a daily chart reference.
 for kind,value in [('hoursWeek','2.5'),('booksMonth','2'),('booksYear','12')]:
  f.locator('[data-quick-goal]').click();f.locator('#quick-goal-type').select_option(kind);f.locator('#quick-goal-target').fill(value);f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();expect(f.locator('#weekly-goal-references')).to_contain_text('90 min/dia')
 for width,height in [(320,568),(375,812),(768,900),(1280,900)]:
  t.set_viewport_size({'width':width,'height':height});f.locator('[data-quick-goal]').click();r=f.locator('.quick-goal-dialog').bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=width+1 and r['y']+r['height']<=height+1
  assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth')
  t.keyboard.press('Escape')
 f.locator('[data-act=manage-goals]').click();expect(f.locator('#goals')).to_be_visible()
 assert not errors,errors;print('PASS: quick creation, 20/25 presets, all five types, correct page/minute scales and seven-day average, persistent selected reference, keyboard, validation, cancellation, quota failure/retry and four mobile/desktop sizes. No JS errors.');b.close()
