"""Cross-engine integration: real PDF, isolated demo, lazy loading, offline shell.
Native operating-system selection handles and physical Android remain manual checks.
"""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,shutil,json,subprocess
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
PDF=Path('../qa/foundation.pdf')
PDF.parent.mkdir(exist_ok=True)
subprocess.run(['node','--input-type=module','-e',"import {PDFDocument,StandardFonts} from 'pdf-lib';import fs from 'node:fs/promises';const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<3;i++)d.addPage([595,842]).drawText('Reading can be stylish. Page '+(i+1),{x:50,y:750,font:f,size:18});await fs.writeFile(process.argv[1],await d.save());",str(PDF)],check=True)
with sync_playwright() as p:
 for engine in ['chromium','firefox','webkit']:
  kwargs={'executable_path':shutil.which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else ({'executable_path':os.environ['WEBKIT_PATH']} if engine=='webkit' and os.environ.get('WEBKIT_PATH') else {})
  b=getattr(p,engine).launch(**kwargs);c=b.new_context(viewport={'width':375,'height':812},**({'has_touch':True} if engine!='firefox' else {}));t=c.new_page();errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click();t.wait_for_function("records.getItem('readtrack.onboarding.v1')==='done'");expect(f.locator('#nv [data-nav=dash]')).to_have_attribute('aria-current','page')
  assert not t.evaluate('performance.getEntriesByType("resource").some(r=>/app-[A-Z0-9]+\\.js$/.test(r.name))'),'Reader must remain lazy'
  f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');expect(f.locator('[data-storage-status]')).not_to_contain_text('Verificando')
  expect(f.locator('.settings-advanced')).not_to_have_attribute('open','');assert not f.locator('.settings-advanced').evaluate('e=>e.open')
  # Long-press help is available without a hover pointer and does not click through.
  control=f.locator('[data-install]');control.evaluate("e=>{e.disabled=false;e.dataset.tip='Instalação opcional';e.dataset.clicks='0';e.addEventListener('click',()=>e.dataset.clicks=String(+e.dataset.clicks+1));e.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',clientX:100,clientY:200,bubbles:true}))}")
  t.wait_for_timeout(700);expect(f.locator('#readtrack-info-tip')).to_be_visible();expect(f.locator('#readtrack-info-tip')).to_contain_text('Instalação opcional');control.evaluate("e=>{e.dispatchEvent(new PointerEvent('pointerup',{pointerType:'touch',bubbles:true}));e.click()}");assert control.get_attribute('data-clicks')=='0'
  # File import loads the reader only now. Real PDF text is selected with DOM Range;
  # the explicit touch action must not consume selection handles on pointer release.
  t.locator('#file').set_input_files(str(PDF));expect(t.locator('#position')).to_contain_text('Página 1 de 3',timeout=30000);expect(t.locator('.paper .textLayer span').first).to_be_visible()
  t.locator('.paper .textLayer span').first.evaluate("e=>{e.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true}));const r=document.createRange();r.selectNodeContents(e);getSelection().removeAllRanges();getSelection().addRange(r);document.dispatchEvent(new Event('selectionchange'))}")
  expect(t.locator('.touch-highlight')).to_be_visible();t.locator('.touch-highlight').click();expect(t.locator('.marks b').first).to_be_visible()
  key=t.evaluate("records.keys().find(k=>k.startsWith('knowledge-os.highlights.v1.'))");note=t.evaluate('(k)=>JSON.parse(records.getItem(k))[0]',key);assert note['text'].startswith('Reading')
  # Use the annotation action panel, not the persistent list, for comments.
  mark=t.locator('.marks b').first;box=mark.bounding_box();t.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
  expect(t.locator('#quick-actions')).to_be_visible();t.locator('#quick-comment').click();t.locator('#quick-actions textarea').fill('Comentário persistente');t.locator('#quick-actions [type=submit]').click()
  t.wait_for_function('(k)=>JSON.parse(records.getItem(k))[0].comment==="Comentário persistente"',arg=key)
  t.locator('#more').click();t.locator('#reader-focus').click();expect(t.locator('body')).to_have_class(__import__('re').compile('reader-focus'));assert t.locator('html').evaluate('e=>e.scrollWidth<=innerWidth');expect(t.locator('#focus-handle')).to_be_visible()
  t.locator('#focus-dock [data-forward=exit-reader-focus]').click();t.locator('#dashboard').click();expect(t.locator('#tracker')).to_be_visible();f.locator('[data-nav=lib]').first.evaluate('e=>e.click()');expect(f.get_by_role('heading',name='Minha biblioteca',exact=True)).to_be_visible()
  # Book edits must not write covers/PDFs/sessions.
  t.evaluate("()=>{window.writes=[];const original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){writes.push(this.name);return original.apply(this,args)}}")
  t.evaluate("async()=>{const l=JSON.parse(records.getItem('readtrack_v1'));l.books[0].title='Título ajustado';await records.setItemAsync('readtrack_v1',JSON.stringify(l))}")
  assert not {'covers','documents','sessions'}.intersection(t.evaluate('writes'))
  real=t.evaluate('records.snapshot()');demo=c.new_page();demo.goto(BASE+'demo.html');demo.wait_for_function('!!window.records&&!!records.getItem("readtrack_v1")');assert demo.evaluate('studyDB.name')=='readtrack-demo';demo.wait_for_function("document.querySelector('#rt-frame')?.contentDocument?.documentElement?.dataset.demoRecapReady==='true'");assert demo.frame_locator('#rt-frame').locator('.demo-recap canvas').evaluate('e=>e.width===1080&&e.height===1350');assert len(json.loads(demo.evaluate("records.getItem('readtrack_v1')"))['books'])==3;assert t.evaluate('records.snapshot()')==real;demo.close()
  t.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();assert t.evaluate('(k)=>JSON.parse(records.getItem(k))[0].comment',key)=='Comentário persistente'
  if engine=='chromium':
   t.evaluate('navigator.serviceWorker.ready');t.wait_for_function('!!navigator.serviceWorker.controller');c.set_offline(True);t.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();t.locator('#file').set_input_files(str(PDF));expect(t.locator('#position')).to_contain_text('Página 1 de 3',timeout=30000);c.set_offline(False)
  assert not errors,errors
  print('PASS',engine,'375px: lazy dashboard, persistence status, touch help, real PDF selection/action, comment, focus, library return, entity writes, isolated demo, reopen'+(', offline PDF' if engine=='chromium' else ''),flush=True);b.close()
