from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import os,shutil,json,re
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 for engine in os.environ.get('READTRACK_TEST_ENGINES','chromium,firefox,webkit').split(','):
  args={'executable_path':shutil.which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else ({'executable_path':os.environ['WEBKIT_PATH']} if engine=='webkit' and os.environ.get('WEBKIT_PATH') else {})
  browser=getattr(p,engine).launch(**args);page=browser.new_page(viewport={'width':1280,'height':900},timezone_id='UTC');page.clock.install(time=datetime(2026,12,15,12,tzinfo=timezone.utc));errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(BASE);frame=page.frame_locator('#rt-frame');frame.locator('[data-tour=skip]').click();page.wait_for_function("records.getItem('readtrack.onboarding.v1')==='done'")
  page.evaluate("async()=>{const now=Date.now();await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'b',title:'Números estáveis',author:'Autora',totalPages:120,currentPage:60,status:'doing'}],articles:[],sessions:[{id:'s1',bookId:'b',startTime:now-7200000,duration:1799500,pagesRead:10,pomodoroCycles:1},{id:'s2',bookId:'b',startTime:now-3600000,duration:1800000,pagesRead:20,pomodoroCycles:1}],goals:[{id:'minutes',type:'minDay',target:60},{id:'hours',type:'hoursWeek',target:1},{id:'pages',type:'pagesDay',target:40}],set:{work:1,short:1,long:1,cycles:1}}));await records.setItemAsync('readtrack_timer',JSON.stringify({bookId:'b',mode:'work',running:true,done:false,startPage:60,startedAt:now,rem:60000,readMs:0,cycles:0,wStart:now,end:now+60000}))}")
  page.reload();expect(frame.locator('[data-overview-customize]')).to_be_visible();snapshot=page.evaluate("records.getItem('readtrack_v1')")
  expect(frame.locator('.goal-summary')).to_contain_text('59 de 60 min');expect(frame.locator('.goal-summary')).to_contain_text('0.9 de 1 h');assert frame.locator('.goal-summary [role=progressbar]').evaluate_all('es=>es.map(e=>+e.getAttribute("aria-valuenow"))')==[99,99,75]
  def nav(view):frame.locator('body').evaluate('(e,v)=>pdfReader.navigate(v)',view)
  # Re-rendering numeric data cancels a pending entrance; switching screens has one fade.
  animation=frame.locator('body').evaluate("()=>{pdfReader.navigate('stats');const animations=document.querySelector('#pg').getAnimations();return {count:animations.length,keyframes:animations[0]?.effect.getKeyframes()}}")
  assert animation['count']==1
  assert all('transform' not in keyframe for keyframe in animation['keyframes'])
  nav('stats');assert frame.locator('#pg').evaluate('e=>e.getAnimations().length')==0
  expect(frame.locator('.tl').filter(has_text='Tempo no período').locator('.k')).to_have_text('59 min')
  assert not re.search(r'NaN|Infinity|undefined',frame.locator('#pg').inner_text())
  # Book percentages, arrow focus and readout widths.
  nav('lib');frame.locator('.shelf-book').click();expect(frame.locator('.book [role=progressbar]')).to_have_attribute('aria-valuenow','50');control=frame.locator('.number-control').filter(has=frame.locator('input.pg'));control.locator('[data-direction="1"]').click();expect(frame.locator('input.pg')).to_have_value('61');expect(frame.locator('input.pg')).to_be_focused()
  frame.locator('input.pg').fill('120');frame.locator('input.pg').dispatch_event('change');expect(control.locator('[data-direction="1"]')).to_be_disabled();assert frame.locator('.book [role=progressbar]').get_attribute('aria-valuenow')=='100'
  frame.locator('input.pg').fill('0');frame.locator('input.pg').dispatch_event('change');expect(control.locator('[data-direction="-1"]')).to_be_disabled()
  # Long values stay legible without widening on ordinary single-step changes.
  frame.locator('body').evaluate("()=>{const input=document.createElement('input');input.type='number';input.id='long-number';input.value='1000000';input.max='1000000';document.querySelector('#pg').append(input)}");expect(frame.locator('#long-number').locator('..')).to_have_class('number-control')
  assert frame.locator('#long-number').evaluate("e=>{const s=getComputedStyle(e),c=document.createElement('canvas').getContext('2d');c.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;return e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)>=c.measureText(e.value).width}")
  # No text-node churn on every animation frame; the ring may still move smoothly.
  nav('read');expect(frame.locator('#tmr')).to_be_visible();frame.locator('body').evaluate("()=>{window.timerWrites=0;window.elapsedWrites=0;new MutationObserver(rs=>timerWrites+=rs.length).observe(document.querySelector('#tmr'),{childList:true});new MutationObserver(rs=>elapsedWrites+=rs.length).observe(document.querySelector('#rd'),{childList:true})}");page.clock.run_for(1200);writes=frame.locator('body').evaluate('()=>({timer:timerWrites,elapsed:elapsedWrites})');assert writes['timer']<=3 and writes['elapsed']<=3,writes
  # Changing future settings must not resize the current timer phase or cycle target.
  frame.locator('#duration-work').fill('240');frame.locator('#duration-work').dispatch_event('change');expect(frame.locator('[data-target=work][data-step="1"]')).to_be_disabled();frame.locator('#duration-cycles').fill('3.7');frame.locator('#duration-cycles').dispatch_event('change');expect(frame.locator('#duration-cycles')).to_have_value('4');frame.locator('#duration-cycles').fill('24');frame.locator('#duration-cycles').dispatch_event('change');page.reload();expect(frame.locator('[data-overview-customize]')).to_be_visible();nav('read');frame.locator('[data-act=tog]').click();saved=json.loads(page.evaluate("records.getItem('readtrack_timer')"));assert saved['phaseDuration']==60000 and saved['cycleTarget']==1
  # Motion-off cancels CSS movement as well as the timer's RAF scheduling.
  nav('set');frame.locator('[data-experience=motion]').uncheck();nav('read');page.clock.run_for(50)
  assert frame.locator('body').evaluate("()=>[...document.querySelectorAll('button,input,dialog')].filter(e=>e.getClientRects().length).every(e=>getComputedStyle(e).animationName==='none'&&getComputedStyle(e).transitionDuration.split(',').every(v=>parseFloat(v)===0))")
  frame.locator('body').evaluate("()=>{window.motionFrames=0;const original=requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>{motionFrames++;return original(callback)}}");frame.locator('[data-act=tog]').click();page.clock.run_for(1200);assert frame.locator('body').evaluate('()=>motionFrames')==0
  page.clock.fast_forward(61000);expect(frame.locator('#tmr')).to_have_text('00:00');assert abs(float(frame.locator('#ring').evaluate('e=>parseFloat(e.style.strokeDashoffset)'))-565.5)<.01
  # Re-enable then let the OS reduction preference suppress every animation.
  nav('set');frame.locator('[data-experience=motion]').check();page.emulate_media(reduced_motion='reduce');page.wait_for_function("document.querySelector('#rt-frame').contentWindow.matchMedia('(prefers-reduced-motion: reduce)').matches");nav('stats');assert frame.locator('#pg').evaluate('e=>e.getAnimations().length')==0
  for width in [375,768,1280]:
   page.set_viewport_size({'width':width,'height':900})
   for view in ['dash','lib','read','stats','hist','set']:
    nav(view);assert frame.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,view)
  assert not errors,errors;print('PASS',engine,'numeric goals/percentages, bounded steppers/focus, long values, stable timer text',writes,'phase/cycle stability, empty completion ring, motion-off/system reduction, six views at three widths',flush=True);browser.close()
