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
 # Advanced controls now live in Settings, not in an expanded overview panel.
 def nav(view):f.locator('#nv [data-nav='+view+']').first.evaluate('e=>e.click()')
 def settings():
  nav('dash');f.locator('[data-overview-customize]').click();expect(f.locator('#nv [data-nav=set]')).to_have_attribute('aria-current','page');f.locator('.settings-advanced summary').click()
  return f.locator('#workspace-settings')
 for position in ['left','right','bottom']:
  panel=settings();panel.locator('[data-workspace=calendarPosition]').select_option(position);expect(panel.locator('#workspace-feedback')).to_contain_text('salva');nav('dash')
  main=f.locator('.overview-main').bounding_box();cal=f.locator('.overview-calendar').bounding_box()
  if position=='left':assert cal['x']+cal['width']<main['x']
  elif position=='right':assert main['x']+main['width']<cal['x']
  else:assert cal['y']>=main['y']+main['height']
 panel=settings()
 for key in ['showDate','showClock','showTime']:panel.locator('[data-workspace='+key+']').check()
 panel.locator('[data-workspace=calendarPalette]').select_option('mono');expect(panel.locator('#workspace-feedback')).to_contain_text('salva');nav('dash')
 expect(f.locator('.clock-widget time')).to_have_text('12:34');expect(f.locator('.date-widget .widget-number')).to_have_text('15');expect(f.locator('.time-widget .widget-number')).to_have_text('3h 50min')
 t.clock.fast_forward(60000);expect(f.locator('.clock-widget time')).to_have_text('12:35')
 for level in range(1,6):
  channels=f.locator('.widget-month-day.l'+str(level)).first.evaluate('e=>getComputedStyle(e).backgroundColor');nums=re.findall(r'\d+',channels);assert len(set(nums[:3]))==1,channels
 fields={'showCalendar':'calendar','showDate':'date','showClock':'clock','showTime':'time','showWeek':'week','showGoals':'goals','showLast':'last','showContinue':'continue'}
 panel=settings()
 for key in fields:panel.locator('[data-workspace='+key+']').uncheck()
 panel.locator('[data-workspace=heatmap]').uncheck();expect(panel.locator('#workspace-feedback')).to_contain_text('salva');t.reload();expect(f.locator('.activity-widget')).not_to_be_visible()
 for block in fields.values():expect(f.locator('[data-overview-block='+block+']')).not_to_be_visible()
 panel=settings()
 for key in fields:panel.locator('[data-workspace='+key+']').check()
 panel.locator('[data-workspace=heatmap]').check();expect(panel.locator('#workspace-feedback')).to_contain_text('salva');nav('dash')
 for width in [320,390,768,1440]:
  t.set_viewport_size({'width':width,'height':1000})
  for position in ['left','right','bottom']:
   panel=settings();panel.locator('[data-workspace=calendarPosition]').select_option(position);expect(panel.locator('#workspace-feedback')).to_contain_text('salva');nav('dash');assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,position)
 # Library sharing is a visible top-right action; Statistics keeps its compact menu.
 t.set_viewport_size({'width':1440,'height':1100})
 for view in ['lib','stats']:
  f.locator('#nv [data-nav='+view+']').first.evaluate('e=>e.click()');share=f.locator('[data-reading-recap]')
  if view=='stats':f.locator('.reading-share-menu summary').click()
  else:expect(share).to_be_visible();assert f.locator('.reading-share-menu').count()==0
  share.click();expect(f.locator('.recap-dialog')).to_be_visible();t.clock.run_for(500);expect(f.locator('#recap-download')).to_be_enabled();t.keyboard.press('Escape');expect(f.locator('.recap-dialog')).not_to_be_visible()
  expect(f.locator('.reading-share-menu summary') if view=='stats' else share).to_be_focused()
 f.locator('#nv [data-nav=hist]').first.evaluate('e=>e.click()');expect(f.locator('[data-activity-widget]')).to_be_visible();expect(f.locator('#goal-window')).not_to_have_attribute('open','');assert f.locator('.overview-calendar').count()==0
 assert t.evaluate('records.getItem("readtrack_v1")')==snapshot;assert not errors,errors;assert not posts,posts
 print('PASS overview: 3 calendar positions, 9 persistent switches, date/clock/reading time, shared 6-level palettes, keyboard month navigation, monochrome, 4 widths, visible Library sharing and compact Statistics sharing, focus restoration, immutable library and no POST')
 b.close()
