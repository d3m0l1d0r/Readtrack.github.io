from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import os,shutil,json,re
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(timezone_id='UTC',viewport={'width':1440,'height':1100});t.clock.install(time=datetime(2026,12,15,12,34,tzinfo=timezone.utc));errors=[];posts=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:posts.append(r.url) if r.method=='POST' else None);t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
 t.evaluate('''async()=>{const sessions=[5,15,30,60,120].map((m,i)=>({id:'s'+i,bookId:'b',startTime:new Date(2026,11,7+i,10).getTime(),pagesRead:10+i,duration:m*60000}));await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'b',title:'Livro em leitura',author:'Autora',totalPages:300,currentPage:140,status:'doing',lastReadAt:new Date(2026,11,11,10).getTime()}],articles:[],sessions,goals:[],set:{}}))}''')
 t.reload();expect(f.locator('[data-overview-block=calendar]')).to_be_visible();snapshot=t.evaluate('records.getItem("readtrack_v1")');assert f.locator('[data-reading-recap]').count()==0
 expect(f.locator('[data-overview-block=date]')).not_to_be_visible();expect(f.locator('[data-overview-block=clock]')).not_to_be_visible()
 # The month and annual maps have identical, square, six-step cells.
 for level in range(6):
  monthly=f.locator('.widget-month-day.l'+str(level)).first;annual=f.locator('.activity-day.level-'+str(level)).first
  assert monthly.evaluate('e=>getComputedStyle(e).backgroundColor')==annual.evaluate('e=>getComputedStyle(e).backgroundColor')
  assert monthly.evaluate('e=>getComputedStyle(e).borderRadius')=='6px'
 f.locator('.widget-month-day[data-date="2026-12-11"]').click();expect(f.locator('.widget-month-detail')).to_contain_text('14 páginas · 120 min');t.keyboard.press('ArrowLeft');assert f.locator('.widget-month-day[data-date="2026-12-10"]').evaluate('e=>e===document.activeElement');t.keyboard.press('PageUp');expect(f.locator('.widget-calendar-heading h2')).to_contain_text('novembro');f.locator('[data-widget-today]').click();expect(f.locator('.widget-calendar-heading h2')).to_contain_text('dezembro')
 f.locator('[data-overview-customize]').click();panel=f.locator('#overview-editor');expect(panel).to_be_visible();expect(panel.locator('[data-workspace=calendarPosition]')).to_be_focused()
 for position in ['left','right','bottom']:
  panel.locator('[data-workspace=calendarPosition]').select_option(position);expect(panel.locator('.workspace-feedback')).to_contain_text('salva')
  main=f.locator('.overview-main').bounding_box();cal=f.locator('.overview-calendar').bounding_box()
  if position=='left':assert cal['x']+cal['width']<main['x']
  elif position=='right':assert main['x']+main['width']<cal['x']
  else:assert cal['y']>=main['y']+main['height']
 # Custom date/clock/reading time tiles use the local clock without changing study state.
 for key in ['showDate','showClock','showTime']:panel.locator('[data-workspace='+key+']').check()
 expect(f.locator('.clock-widget time')).to_have_text('12:34');expect(f.locator('.date-widget .widget-number')).to_have_text('15');expect(f.locator('.time-widget .widget-number')).to_have_text('3h 50min')
 panel.locator('[data-workspace=showClock]').focus();t.clock.fast_forward(60000);expect(f.locator('.clock-widget time')).to_have_text('12:35');expect(panel.locator('[data-workspace=showClock]')).to_be_focused();assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 # Monochrome is optional and shared by every calendar; the selected app theme remains intact.
 panel.locator('[data-workspace=calendarPalette]').select_option('mono');expect(panel.locator('.workspace-feedback')).to_contain_text('salva')
 t.wait_for_function(r'''()=>{const d=document.querySelector('#rt-frame').contentDocument,c=d.defaultView.getComputedStyle(d.querySelector('.widget-month-day.l1')).backgroundColor.match(/\d+/g).map(Number);return c[0]===c[1]&&c[1]===c[2]}''')
 for level in range(1,6):
  channels=f.locator('.widget-month-day.l'+str(level)).first.evaluate('e=>getComputedStyle(e).backgroundColor');nums=re.findall(r'\d+',channels);assert len(set(nums[:3]))==1,channels
 f.locator('[data-overview-close]').click();expect(f.locator('[data-overview-customize]')).to_be_focused();t.reload();expect(f.locator('.clock-widget time')).to_contain_text('12:35');expect(f.locator('html')).to_have_attribute('data-calendar-position','bottom');expect(f.locator('html')).to_have_attribute('data-activity-palette','mono')
 # Every optional block can be independently hidden, with the customizer always accessible.
 f.locator('[data-overview-customize]').click();panel=f.locator('#overview-editor');fields={'showCalendar':'calendar','showDate':'date','showClock':'clock','showTime':'time','showWeek':'week','showGoals':'goals','showLast':'last','showContinue':'continue'}
 for key,block in fields.items():
  panel.locator('[data-workspace='+key+']').uncheck();expect(f.locator('[data-overview-block='+block+']')).not_to_be_visible()
 panel.locator('[data-workspace=heatmap]').uncheck();expect(f.locator('.activity-widget')).not_to_be_visible();expect(f.locator('[data-overview-customize]')).to_be_visible();expect(panel.locator('.workspace-feedback')).to_contain_text('salva');t.reload();expect(f.locator('[data-overview-block=calendar]')).not_to_be_visible();f.locator('[data-overview-customize]').click();panel=f.locator('#overview-editor')
 for key in fields:panel.locator('[data-workspace='+key+']').check()
 panel.locator('[data-workspace=heatmap]').check();panel.locator('[data-workspace=calendarPosition]').select_option('right');expect(panel.locator('.workspace-feedback')).to_contain_text('salva');t.keyboard.press('Escape');expect(panel).not_to_be_visible()
 # Settings and overview controls share the same persisted preferences.
 f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');expect(f.locator('[data-workspace=showClock]')).to_be_checked();f.locator('.theme-select').first.select_option('all-white');f.locator('[data-workspace=surface]').select_option('solid');f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');t.clock.run_for(350);t.screenshot(path='../qa/overview-mono-desktop.png')
 for width in [320,390,768,1440]:
  t.set_viewport_size({'width':width,'height':1000});f.locator('[data-overview-customize]').click();panel=f.locator('#overview-editor')
  for position in ['left','right','bottom']:
   panel.locator('[data-workspace=calendarPosition]').select_option(position);assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,position)
  f.locator('[data-overview-close]').click()
  if width==390:t.clock.run_for(350);t.screenshot(path='../qa/overview-mono-mobile.png')
 # Library sharing is a visible top-right action; Statistics keeps its compact menu.
 t.set_viewport_size({'width':1440,'height':1100})
 for view in ['lib','stats']:
  f.locator('#nv [data-nav='+view+']').first.evaluate('e=>e.click()');share=f.locator('[data-reading-recap]')
  if view=='stats':f.locator('.reading-share-menu summary').click()
  else:expect(share).to_be_visible();assert f.locator('.reading-share-menu').count()==0
  share.click();expect(f.locator('.recap-dialog')).to_be_visible();expect(f.locator('#recap-download')).to_be_enabled();t.keyboard.press('Escape');expect(f.locator('.recap-dialog')).not_to_be_visible()
  expect(f.locator('.reading-share-menu summary') if view=='stats' else share).to_be_focused()
 f.locator('#nv [data-nav=hist]').first.evaluate('e=>e.click()');assert f.locator('.cal,.overview-calendar,[data-goal-calendar]').count()==0
 assert t.evaluate('records.getItem("readtrack_v1")')==snapshot;assert not errors,errors;assert not posts,posts
 print('PASS overview: 3 calendar positions, 9 persistent switches, date/clock/reading time, shared 6-level palettes, keyboard month navigation, monochrome, 4 widths, visible Library sharing and compact Statistics sharing, focus restoration, immutable library and no POST')
 b.close()
