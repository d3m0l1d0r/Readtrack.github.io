"""Requires the fa3e11a historical commit: reproduce an installed stale PWA,
then verify recovery preserves the library and subsequent offline reopening.
"""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
import subprocess,threading,shutil,json
repo=Path(__file__).resolve().parents[1]
with TemporaryDirectory(prefix='readtrack-release-') as temp:
 old=Path(temp);archive=subprocess.Popen(['git','archive','fa3e11a'],cwd=repo,stdout=subprocess.PIPE);subprocess.run(['tar','-x','-C',str(old)],stdin=archive.stdout,check=True);archive.stdout.close();assert archive.wait()==0
 root=old
 class Handler(SimpleHTTPRequestHandler):
  def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
  def log_message(self,*args):pass
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)+'/'
 def light(hex):
  rgb=[int(hex[n:n+2],16)/255 for n in [1,3,5]];return sum((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)*w for v,w in zip(rgb,[.2126,.7152,.0722]))
 def palette(page):return page.evaluate("[1,2,3,4,5].map(n=>getComputedStyle(document.documentElement).getPropertyValue('--calendar-'+n).trim())")
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);context=browser.new_context();page=context.new_page();page.goto(base);frame=page.frame_locator('#rt-frame');frame.locator('[data-tour=skip]').click();page.wait_for_function("records.getItem('readtrack.onboarding.v1')==='done'");page.evaluate('navigator.serviceWorker.ready');page.wait_for_function('!!navigator.serviceWorker.controller')
  page.evaluate("async()=>{await records.setItemAsync('calendar.update.probe','preservar');await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'preserved',title:'Livro preservado',pdfData:'YWJj',totalPages:100,currentPage:20}],articles:[],sessions:[],goals:[],set:{}}));await records.setItemAsync('knowledge-os.highlights.v1.preserved',JSON.stringify([{id:'n',page:1,rects:[[0,0,.1,.1]],text:'Trecho',comment:'Comentário preservado',color:'Verde'}]))}")
  assert light(palette(page)[0])<light(palette(page)[4])
  root=repo
  page.reload();expect(frame.locator('[data-overview-customize]')).to_be_visible();assert light(palette(page)[0])<light(palette(page)[4]),'Expected cached old palette to reproduce the bug'
  print('REPRODUCED: normal reload still serves the old palette from an installed worker',flush=True)
  page.goto(base+'atualizar.html');page.get_by_role('button',name='Atualizar e abrir').click();expect(frame.locator('[data-overview-customize]')).to_be_visible(timeout=90000)
  levels=[light(color) for color in palette(page)];assert levels==sorted(levels,reverse=True),levels
  assert page.evaluate("records.getItem('calendar.update.probe')")=='preservar';book=json.loads(page.evaluate("records.getItem('readtrack_v1')"))['books'][0];assert book['title']=='Livro preservado' and book['pdfData']=='YWJj';assert json.loads(page.evaluate("records.getItem('knowledge-os.highlights.v1.preserved')"))[0]['comment']=='Comentário preservado'
  context.set_offline(True);page.reload();expect(frame.locator('[data-overview-customize]')).to_be_visible();assert [light(color) for color in palette(page)]==levels,(palette(page),levels)
  print('PASS recovery: latest light-to-dark calendar, library/PDF/highlight/comment preserved, offline reopen',flush=True);browser.close()
 server.shutdown()
