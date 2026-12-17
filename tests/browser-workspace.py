from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
from PIL import Image
import os,shutil,json,io,subprocess,tempfile
fixture=tempfile.TemporaryDirectory()
pdf_path=os.path.join(fixture.name,"workspace-test.pdf")
subprocess.run(["node","--input-type=module","-e",'import {PDFDocument,StandardFonts} from "pdf-lib";import fs from "node:fs/promises";const d=await PDFDocument.create();const font=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<2;i++)d.addPage().drawText("ReadTrack workspace test "+(i+1),{x:50,y:750,font,size:18});await fs.writeFile(process.argv[1],await d.save());',pdf_path],check=True)
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
image=io.BytesIO();Image.new('RGB',(2500,1500),'white').save(image,format='PNG');picture=image.getvalue()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,12,15,12,tzinfo=timezone.utc));errors=[];posts=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:posts.append(r.url) if r.method=='POST' else None);t.goto(BASE);f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
 t.evaluate('''async()=>{const sessions=[];for(let i=0;i<90;i++){if(i%5===0)continue;sessions.push({id:'w'+i,bookId:'book1',startTime:new Date(2026,8,1+i,10).getTime(),pagesRead:i%40+2,duration:([5,25,80][i%3])*60000,pomodoroCycles:1,startPage:0,endPage:i%40+2})}await records.setItemAsync('readtrack_v1',JSON.stringify({books:[{id:'book1',title:'Leitura em curso',author:'Autora',totalPages:300,currentPage:140,status:'doing'}],articles:[],sessions,goals:[],set:{}}))}''')
 t.reload();expect(f.locator('.activity-widget h2')).to_be_visible();snapshot=t.evaluate('records.getItem("readtrack_v1")');assert f.locator('.activity-day').count()==365
 # All four palette levels are visible in the complete year, including the neutral level.
 for level in range(4):assert f.locator('.activity-day.level-'+str(level)).count()>0
 f.locator('[aria-label="Consultar dia no mapa de leitura"]').fill('2026-09-02');f.locator('[aria-label="Consultar dia no mapa de leitura"]').dispatch_event('change');expect(f.locator('.activity-detail')).to_contain_text('3 páginas');f.locator('.activity-day[data-date="2026-09-02"]').focus();t.keyboard.press('ArrowRight');assert f.locator('.activity-day[data-date="2026-09-09"]').evaluate('e=>e===document.activeElement')
 f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');f.locator('[data-workspace=surface]').select_option('glass');f.locator('[data-workspace-background=forest]').click();expect(f.locator('#workspace-feedback')).to_contain_text('salva');assert t.evaluate('document.documentElement.dataset.surfaceStyle')=='glass';assert f.locator('html').get_attribute('data-wallpaper')=='on'
 f.locator('[data-workspace=calendar]').select_option('dots');f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');assert f.locator('.activity-day').first.evaluate('getComputedStyle(document.querySelector(".activity-day")).borderRadius')=='50%'
 t.screenshot(path='../qa/widgets-desktop.png');f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');f.locator('#workspace-image').set_input_files({'name':'white.png','mimeType':'image/png','buffer':picture});expect(f.locator('#workspace-feedback')).to_contain_text('salva');expect(f.locator('[data-workspace-background=custom]')).to_have_attribute('aria-pressed','true')
 state=t.evaluate('new Promise(ok=>{const r=studyDB.transaction("settings").objectStore("settings").get("readtrack.workspace.v1");r.onsuccess=()=>ok(r.result)})');assert state['image'].startswith('data:image/webp;base64,');assert len(state['image'])<3*1024*1024
 f.locator('#workspace-image').set_input_files({'name':'bad.png','mimeType':'image/png','buffer':b'<svg xmlns="http://www.w3.org/2000/svg"></svg>'});expect(f.locator('#workspace-feedback')).to_contain_text('Use uma imagem');assert t.evaluate('document.documentElement.dataset.wallpaper')=='on'
 # A failed settings transaction rolls back appearance without touching the library.
 t.evaluate('''()=>{const original=studyDB.transaction.bind(studyDB);studyDB.transaction=(...args)=>{const tx=original(...args);if(args[0]==='settings'&&args[1]==='readwrite'){studyDB.transaction=original;queueMicrotask(()=>tx.abort())}return tx}}''');f.locator('[data-workspace-background=mountains]').click();expect(f.locator('#workspace-feedback')).to_contain_text('preservada');expect(f.locator('[data-workspace-background=custom]')).to_have_attribute('aria-pressed','true');assert t.evaluate('records.getItem("readtrack_v1")')==snapshot
 t.reload();expect(f.locator('.activity-widget')).to_be_visible();assert t.evaluate('document.documentElement.dataset.wallpaper')=='on';f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');expect(f.locator('[data-workspace=surface]')).to_have_value('glass');expect(f.locator('[data-workspace=calendar]')).to_have_value('dots')
 # Every app theme retains readable text against either extreme of a photo.
 for theme in ['all-black','midnight-slate','deep-forest','warm-sepia','soft-mist','all-white','paper-light','editorial-sepia','soft-night']:
  f.locator('.theme-select').first.select_option(theme)
  ratios=f.locator('html').evaluate('''root=>{const s=getComputedStyle(root),c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');const parse=color=>{x.globalAlpha=1;x.clearRect(0,0,1,1);x.fillStyle=color;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data].slice(0,3)};const lum=rgb=>rgb.reduce((n,v,i)=>{v/=255;return n+(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]},0);const fg=lum(parse(s.getPropertyValue('--ink'))),shade=parseFloat(s.getPropertyValue('--workspace-shade'))/100;return ['#000','#fff'].map(bg=>{x.globalAlpha=1;x.fillStyle=bg;x.fillRect(0,0,1,1);x.globalAlpha=shade;x.fillStyle=s.getPropertyValue('--ground');x.fillRect(0,0,1,1);const v=lum([...x.getImageData(0,0,1,1).data].slice(0,3));return(Math.max(v,fg)+.05)/(Math.min(v,fg)+.05)})}''');assert min(ratios)>=4.5,(theme,ratios)
 f.locator('.theme-select').first.select_option('midnight-slate');f.locator('[data-workspace-background=light]').click();expect(f.locator('#workspace-feedback')).to_contain_text('salva')
 # Public information pages read only appearance settings and share the same visual treatment.
 t.goto(BASE+'privacidade.html');expect(t.locator('html')).to_have_attribute('data-surface-style','glass');expect(t.locator('html')).to_have_attribute('data-wallpaper','on');t.goto(BASE);expect(f.locator('.activity-widget')).to_be_visible()
 for width in [320,390,768,1280]:
  t.set_viewport_size({'width':width,'height':900});f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),width;f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),width
  if width==390:t.screenshot(path='../qa/widgets-mobile-settings.png')
 f.locator('[data-workspace=heatmap]').uncheck();f.locator('#nv [data-nav=dash]').first.evaluate('e=>e.click()');expect(f.locator('.activity-widget')).not_to_be_visible();f.locator('#nv [data-nav=set]').first.evaluate('e=>e.click()');f.locator('[data-workspace=heatmap]').check()
 # Restore affects only new appearance preferences.
 f.locator('[data-workspace-reset]').click();expect(f.locator('#workspace-feedback')).to_contain_text('salva');assert t.evaluate('records.getItem("readtrack_v1")')==snapshot;expect(f.locator('[data-workspace=surface]')).to_have_value('soft');assert t.evaluate('document.documentElement.dataset.wallpaper')=='off'
 # PDF chrome shares the appearance while the page canvas remains fully opaque.
 f.locator('[data-workspace=surface]').select_option('glass');f.locator('[data-workspace-background=forest]').click();expect(f.locator('#workspace-feedback')).to_contain_text('salva')
 t.locator('#file').set_input_files(pdf_path);expect(t.locator('#position')).to_contain_text('Página 1 de 2',timeout=15000);t.evaluate('document.querySelector("#tracker").close()');assert t.locator('#reader canvas').first.evaluate('e=>getComputedStyle(e).opacity')=='1';assert t.locator('.reader-header').evaluate('e=>getComputedStyle(e).backdropFilter').startswith('blur(');t.screenshot(path='../qa/widgets-pdf.png')
 t.locator('#reader-settings').click();t.locator('[data-open-workspace]').click();expect(f.locator('#workspace-settings h2')).to_be_focused();expect(t.locator('#tracker')).to_have_attribute('open','')
 assert not errors,errors;assert not posts,posts
 print('PASS workspace: year data, keyboard date navigation, two-document styles, local image optimization/rejection, persistence, failed-write rollback, 9 theme contrasts, public pages, 4 widths, toggles and safe reset')
 b.close()
fixture.cleanup()
