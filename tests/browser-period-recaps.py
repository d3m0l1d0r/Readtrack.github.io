from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
from PIL import Image
import os,shutil,re
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
def at(y,m,d,h=12,minute=0):return datetime(y,m,d,h,minute,tzinfo=timezone.utc)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(timezone_id='UTC',viewport={'width':1280,'height':1000});t.clock.install(time=at(2026,11,29,23,59));errors=[];posts=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:posts.append(r.url) if r.method=='POST' else None);t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click();assert f.locator('.recap-invitation').count()==0
 t.evaluate('''async()=>{const s=(id,y,m,d,p,min)=>({id,bookId:'a',startTime:new Date(y,m-1,d,10).getTime(),pagesRead:p,duration:min*60000});await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'a',title:'Livro do ano',author:'Autora',status:'done',finishDate:'2026-11-20'}],articles:[],sessions:[s('old',2025,12,15,99,15),s('jan',2026,1,10,300,120),s('oct',2026,10,10,100,60),s('nov',2026,11,15,50,30),s('dec',2026,12,30,10,10)],goals:[],set:{}}))}''');t.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();snapshot=t.evaluate('records.getItem("readtrack_v1")');assert f.locator('.overview-metrics').count()==0;assert f.locator('[data-workspace=showMetrics]').count()==0;assert f.locator('.recap-invitation').count()==0
 # Invitation appears when an open app crosses local month-end, without a modal.
 t.clock.fast_forward(61000);expect(f.locator('.recap-invitation')).to_be_visible();expect(f.locator('.recap-invitation')).to_contain_text('do mês de novembro de 2026');assert f.locator('.recap-dialog').count()==0
 f.locator('[data-recap-invitation=open]').click();expect(f.locator('#recap-period')).to_have_value('month');expect(f.locator('#recap-month')).to_have_value('2026-11');expect(f.locator('#recap-download')).to_be_enabled();expect(f.locator('canvas[role=img]')).to_have_attribute('aria-label',re.compile('50 páginas'))
 # Annual and monthly scopes remain separate and exclude future sessions.
 f.locator('#recap-period').select_option('year');expect(f.locator('#recap-year-label')).to_be_visible();expect(f.locator('#recap-month-label')).not_to_be_visible();expect(f.locator('#recap-title')).to_have_text('Meu ano em leituras');expect(f.locator('#recap-download')).to_be_enabled();expect(f.locator('canvas[role=img]')).to_have_attribute('aria-label',re.compile('450 páginas'))
 for fmt,size in [('story',(1080,1920)),('feed',(1080,1350))]:
  f.locator('#recap-format').select_option(fmt);expect(f.locator('#recap-download')).to_be_enabled()
  with t.expect_download() as info:f.locator('#recap-download').click()
  assert info.value.suggested_filename=='readtrack-2026-'+fmt+'.png';path='../qa/annual-'+fmt+'.png';info.value.save_as(path);assert Image.open(path).size==size
 f.locator('#recap-year').select_option('2025');expect(f.locator('#recap-download')).to_be_enabled();expect(f.locator('canvas[role=img]')).to_have_attribute('aria-label',re.compile('99 páginas'))
 f.locator('#recap-year').select_option('2024');expect(f.locator('#recap-feedback')).to_contain_text('não tem atividade');t.keyboard.press('Escape');t.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();assert f.locator('.recap-invitation').count()==0
 # A manual action is directly visible at the Library's upper right.
 f.locator('#nv [data-nav=lib]').first.evaluate('e=>e.click()');expect(f.locator('#hd .library-share')).to_be_visible();assert f.locator('.reading-share-menu').count()==0;f.locator('.library-share').click();expect(f.locator('#recap-period')).to_have_value('year');expect(f.locator('#recap-download')).to_be_enabled();t.keyboard.press('Escape');expect(f.locator('.library-share')).to_be_focused()
 # History no longer contains a calendar. Weekly day links still open filtered sessions.
 f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');f.locator('[data-act=wkd]').first.click();expect(f.locator('#session-history')).to_have_attribute('open','');assert f.locator('.cal,.overview-calendar').count()==0;assert f.locator('.goal-calendar-grid:visible').count()==0;expect(f.locator('#rg')).to_have_value('c')
 # Optional invitations can be disabled without affecting manually generated recaps.
 t.clock.set_system_time(at(2026,12,31));f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');f.locator('.settings-advanced').evaluate('e=>e.open=true');f.locator('[data-workspace=recapInvitations]').uncheck();expect(f.locator('#workspace-feedback')).to_contain_text('salva');f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');expect(f.locator('.recap-invitation')).not_to_be_visible()
 f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');f.locator('.settings-advanced').evaluate('e=>e.open=true');f.locator('[data-workspace=recapInvitations]').check();expect(f.locator('#workspace-feedback')).to_contain_text('salva');f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');expect(f.locator('.recap-invitation')).to_contain_text('do ano de 2026')
 # Failed dismissal preserves the reminder and library, with a retry.
 t.evaluate('''()=>{const original=studyDB.transaction.bind(studyDB);studyDB.transaction=(...args)=>{const tx=original(...args);if(Array.isArray(args[0])&&args[0].includes('books')&&args[1]==='readwrite'){studyDB.transaction=original;queueMicrotask(()=>tx.abort())}return tx}}''');f.locator('[data-recap-invitation=dismiss]').click();expect(f.locator('.recap-invitation output')).to_contain_text('Não foi possível salvar');expect(f.locator('[data-recap-invitation=open]')).to_be_enabled();assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 f.locator('[data-recap-invitation=open]').click();expect(f.locator('#recap-period')).to_have_value('year');expect(f.locator('#recap-year')).to_have_value('2026');expect(f.locator('#recap-download')).to_be_enabled();expect(f.locator('canvas[role=img]')).to_have_attribute('aria-label',re.compile('460 páginas'))
 for width in [320,390,768,1280]:
  t.set_viewport_size({'width':width,'height':900});assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth');assert f.locator('.recap-dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  if width==390:t.screenshot(path='../qa/year-recap-mobile.png')
 t.keyboard.press('Escape');t.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();assert f.locator('.recap-invitation').count()==0;t.clock.set_system_time(at(2027,1,1));f.locator('#nv [data-nav=lib]').first.evaluate('e=>e.click()');assert f.locator('.recap-invitation').count()==0;assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 assert not errors,errors;assert not posts,posts
 print('PASS periods: local month/year boundaries, in-app invitations, dismissal/retry/opt-out/persistence, year aggregation, actual PNGs for Story/feed, no overview metrics or History calendar, visible Library sharing, filtered history links, four widths, immutable library and no POST')
 b.close()
