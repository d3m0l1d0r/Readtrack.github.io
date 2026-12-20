from playwright.sync_api import sync_playwright,expect
import shutil,json,os,subprocess
from pathlib import Path
fixture=Path("../qa/academic.pdf");fixture.parent.mkdir(exist_ok=True)
subprocess.run(["node","--input-type=module","-e", "import {PDFDocument,StandardFonts} from 'pdf-lib';import fs from 'node:fs/promises';const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<3;i++)d.addPage([595,842]).drawText('Academic reading page '+(i+1),{x:50,y:750,font:f,size:18});await fs.writeFile(process.argv[1],await d.save());",str(fixture)],check=True)
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 for engine in os.environ.get('READTRACK_TEST_ENGINES','chromium').split(','):
  args={'executable_path':shutil.which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else ({'executable_path':os.environ['WEBKIT_PATH']} if engine=='webkit' and os.environ.get('WEBKIT_PATH') else {})
  browser=getattr(p,engine).launch(**args);context=browser.new_context(accept_downloads=True);page=context.new_page();errors=[];external=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:external.append(r.url) if not r.url.startswith((BASE,'blob:','data:')) else None);page.goto(BASE);f=page.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click()
  def nav(v):f.locator('body').evaluate('(e,v)=>pdfReader.navigate(v)',v)
  nav('lib');f.locator('[data-act=add]').click();f.locator('input[name=pdf]').set_input_files(str(fixture));expect(f.locator('#pdf-info')).to_contain_text('3 páginas');f.locator('input[name=title]').fill('Pesquisa acadêmica');f.locator('input[name=author]').fill('Maria Silva');f.locator('.registration-bibliography summary').click()
  for key,val in {'publisher':'Editora','publicationYear':'2024','edition':'2','isbn':'9780306406158'}.items():f.locator('[name='+key+']').fill(val)
  f.locator('#bf [type=submit]').click();expect(f.locator('#registration-status')).to_contain_text('ISBN inválido');f.locator('[name=isbn]').fill('9780306406157');f.locator('#bf [type=submit]').click();
  expect(f.locator('#mdl')).not_to_be_visible();page.wait_for_function("JSON.parse(records.getItem('readtrack_v1')).books.length===1")
  b=json.loads(page.evaluate("records.getItem('readtrack_v1')"))['books'][0];assert b['publisher']=='Editora' and b['totalPages']==3 and b['isbn']=='9780306406157';key=b['pdfKey'];page.evaluate('(key)=>records.setItemAsync("knowledge-os.highlights.v1."+key,JSON.stringify([{id:"n",page:2,text:"Reading can be stylish.",comment:"Comentário completo",color:"Azul",rects:[[.08,.08,.5,.04]]}]))',key)
  page.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();page.locator('#file').set_input_files(str(fixture));expect(page.locator('#position')).to_contain_text('Página');page.evaluate('document.querySelector("#tracker").close();document.querySelector("#highlights-tab").click()');page.locator('.note').click();expect(page.locator('#source')).to_contain_text('p. 2');page.evaluate('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>window.copiedQuote=text}})');page.locator('#copy').click();expect(page.locator('#feedback')).to_have_text('Citação copiada.');quote=page.evaluate('copiedQuote');assert '(Silva, 2024, p. 2)' in quote and 'Editora, 2024' in quote;page.locator('#dismiss').click()
  # Resource caching stays on this origin and works offline after first use.
  page.evaluate('async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(ok=>navigator.serviceWorker.addEventListener("controllerchange",ok,{once:true}));for(const path of ["assets/pdfjs/cmaps/78-EUC-H.bcmap","assets/pdfjs/standard_fonts/FoxitSerif.pfb"]){const r=await fetch(path);if(!r.ok)throw Error("resource");await r.arrayBuffer();}}');context.set_offline(True)
  assert page.evaluate('async()=>{const r=await fetch("assets/pdfjs/cmaps/78-EUC-H.bcmap");return r.ok&&(await r.arrayBuffer()).byteLength>0}')
  context.set_offline(False);page.evaluate('document.querySelector("#tracker").showModal()');nav('set');f.locator('[data-tools="Exportações"]').click();expect(page.locator('#export')).to_be_visible()
  with page.expect_download() as download:page.locator('#export').click()
  assert 'title: "Pesquisa acadêmica"' in open(download.value.path()).read() and '#page=2' in open(download.value.path()).read()
  with page.expect_download() as download:page.locator('#export-bibtex').click()
  assert 'isbn = {9780306406157}' in open(download.value.path()).read();page.locator('#study-close').click()
  # In-app confirmation can cancel and then apply JSON import; no browser dialog.
  f.locator('#settings-json summary').click();data=json.loads(page.evaluate("records.getItem('readtrack_v1')"));data['books'][0]['title']='Importado';f.locator('#js').fill(json.dumps(data));f.locator('[data-act=imp]').click();expect(f.locator('.app-dialog')).to_be_visible();f.locator('.app-dialog button').first.click();assert json.loads(page.evaluate("records.getItem('readtrack_v1')"))['books'][0]['title']=='Pesquisa acadêmica'
  f.locator('[data-act=imp]').click();f.locator('.app-dialog button').last.click();expect(f.locator('#transfer-status')).to_have_text('Dados importados.');assert json.loads(page.evaluate("records.getItem('readtrack_v1')"))['books'][0]['title']=='Importado'
  # Old themes migrate on reading and all menus offer only the four supported themes.
  for old,new in [('deep-forest','midnight-slate'),('soft-night','midnight-slate'),('soft-mist','all-white'),('paper-light','all-white'),('editorial-sepia','warm-sepia')]:
   page.evaluate('(v)=>records.setItemAsync("readtrack.theme",v)',old);page.reload();expect(f.locator('[data-overview-customize]')).to_be_visible();expect(f.locator('html')).to_have_attribute('data-theme',new);nav('set');assert f.locator('.theme-select option').count()==4
  assert not f.locator('[data-accent],[data-workspace=opacity],[data-workspace-background],.recap-invitation').count()
  expect(f.locator('[data-nav=read]')).to_contain_text('Pomodoro');assert not errors,errors;assert not external,external
  print('PASS',engine,'book registration, ISBN validation, ABNT clipboard, Markdown/BibTeX downloads, local PDF/CMap cache offline, app confirmation cancel/apply, old theme migration, minimal settings, no external requests',flush=True);browser.close()
