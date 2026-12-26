from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit,parse_qs
import os,shutil,json,struct,zlib,subprocess,base64
BASE=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
PDF=subprocess.check_output(['node','--input-type=module','-e',"import {PDFDocument} from 'pdf-lib';const d=await PDFDocument.create();d.addPage();d.setTitle('PDF sem capa');d.setAuthor('Autor do PDF');process.stdout.write(Buffer.from(await d.save()).toString('base64'));"]).decode()
def png():
 def part(name,data):return struct.pack('!I',len(data))+name+data+struct.pack('!I',zlib.crc32(name+data)&0xffffffff)
 return b'\x89PNG\r\n\x1a\n'+part(b'IHDR',struct.pack('!2I5B',80,120,8,2,0,0,0))+part(b'IDAT',zlib.compress((b'\0'+b'\x33\x66\x99'*80)*120))+part(b'IEND',b'')
with sync_playwright() as p:
 for engine in os.environ.get('READTRACK_TEST_ENGINES','chromium,firefox,webkit').split(','):
  args={'executable_path':shutil.which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else ({'executable_path':os.environ['WEBKIT_PATH']} if engine=='webkit' and os.environ.get('WEBKIT_PATH') else {})
  browser=getattr(p,engine).launch(**args);context=browser.new_context(viewport={'width':375,'height':812},service_workers='block');queries=[];images=[]
  def search(route):
   query=parse_qs(urlsplit(route.request.url).query);queries.append((query,route.request.headers));title=query['title'][0]
   if title=='Erro de rede':return route.abort()
   if title=='Limite':return route.fulfill(status=429,headers={'Access-Control-Allow-Origin':'*'},body='{}')
   docs=[] if title=='Sem capa' else [{'title':'Alexandre, o Grande','author_name':['Thomas Martin'],'cover_i':123,'key':'/works/OL123W'},{'title':'Outra edição','author_name':['Outra autora'],'cover_i':456},{'title':'Sem imagem'},{'title':'Duplicada','cover_i':123}]
   route.fulfill(content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'docs':docs}))
  def image(route):
   images.append(route.request.headers);route.fulfill(content_type='image/png',headers={'Access-Control-Allow-Origin':'*'},body=png())
  context.route('https://openlibrary.org/**',search);context.route('https://covers.openlibrary.org/**',image)
  page=context.new_page();errors=[];page.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',engine,str(e),flush=True)));page.goto(BASE);frame=page.frame_locator('#rt-frame');frame.locator('[data-tour=skip]').click();page.wait_for_function("records.getItem('readtrack.onboarding.v1')==='done'")
  def add():
   frame.locator('#nv [data-nav=lib]').first.evaluate('e=>e.click()');frame.locator('[data-act=add]').click();return frame.locator('#bf')
  form=add();form.locator('[name=title]').fill('Al');page.wait_for_timeout(1300);assert not queries
  form.locator('[name=title]').fill('Alexandre o Grande');form.locator('[name=author]').fill('Thomas Martin');
  try:expect(form.locator('.online-cover-card')).to_have_count(2)
  except Exception:
   print('DEBUG',engine,queries,form.locator('[data-cover-status]').inner_text(),form.locator('[data-cover-results]').inner_html(),flush=True);raise
  assert len(queries)==1;assert queries[0][0]['title']==['Alexandre o Grande'];assert queries[0][0]['author']==['Thomas Martin'];assert 'referer' not in queries[0][1] and 'cookie' not in queries[0][1]
  form.locator('.online-cover-card').first.click();expect(form.locator('[data-cover-status]')).to_contain_text('Capa selecionada');assert images and all('referer' not in h and 'cookie' not in h for h in images)
  assert form.evaluate('e=>e.scrollWidth<=e.clientWidth+1');page.screenshot(path='../qa/cover-search-'+engine+'.png');form.locator('[type=submit]').click();expect(frame.locator('#bf')).to_have_count(0)
  data=page.evaluate("JSON.parse(records.getItem('readtrack_v1'))");book=data['books'][0];assert book['cover'].startswith(('data:image/webp;base64,','data:image/png;base64,')) and book['coverSource']=='Open Library';assert not book.get('pdfData');assert book['title']=='Alexandre o Grande'
  page.reload();expect(frame.locator('[data-overview-customize]')).to_be_visible();frame.locator('#nv [data-nav=lib]').first.evaluate('e=>e.click()');expect(frame.locator('.shelf-book img')).to_be_visible();assert frame.locator('.shelf-book img').evaluate('e=>e.decode().then(()=>e.complete&&e.naturalWidth>0)')
  # Attaching an opaque PDF must not change which metadata is sent for a cover.
  page.evaluate("async()=>{const library=JSON.parse(records.getItem('readtrack_v1'));library.books[0].pdfData='UFJJVkFURV9QREZfREFUQQ==';library.books[0].pdfName='privado.pdf';await records.setItemAsync('readtrack_v1',JSON.stringify(library))}");page.reload();expect(frame.locator('[data-overview-customize]')).to_be_visible();frame.locator('#nv [data-nav=lib]').first.evaluate('e=>e.click()')
  # Existing covers are not replaced or fetched automatically when edited.
  frame.locator('.shelf-book').first.click();frame.locator('[data-act=edit]').click();form=frame.locator('#bf');assert form.locator('[name=coverMode]').input_value()=='current';before=len(queries);page.wait_for_timeout(1300);assert len(queries)==before
  form.locator('[data-cover-search]').click();expect(form.locator('.online-cover-card')).to_have_count(2);form.locator('.online-cover-card').nth(1).click();expect(form.locator('[data-cover-status]')).to_contain_text('Capa selecionada');form.locator('[type=submit]').click();expect(frame.locator('#bf')).to_have_count(0);assert page.evaluate("JSON.parse(records.getItem('readtrack_v1')).books[0].pdfData")=='UFJJVkFURV9QREZfREFUQQ=='
  # Choosing an online cover before attaching a PDF must keep that choice.
  frame.locator('[data-act=edit]').click();form=frame.locator('#bf');form.locator('[data-cover-search]').click();expect(form.locator('.online-cover-card')).to_have_count(2);form.locator('.online-cover-card').first.click();expect(form.locator('[data-cover-status]')).to_contain_text('Capa selecionada');form.locator('[name=pdf]').set_input_files({'name':'sem-capa.pdf','mimeType':'application/pdf','buffer':base64.b64decode(PDF)});expect(form.locator('#pdf-info')).to_contain_text('1 páginas',timeout=30000);expect(form.locator('[data-cover-status]')).to_contain_text('Capa selecionada');form.locator('[type=submit]').click();expect(frame.locator('#bf')).to_have_count(0);book=page.evaluate("JSON.parse(records.getItem('readtrack_v1')).books[0]");assert book['coverWork']=='/works/OL123W' and book['pdfData']==PDF
  form=add();form.locator('[data-cover-auto]').uncheck();form.locator('[data-act=close]').first.click();form=add();expect(form.locator('[data-cover-auto]')).not_to_be_checked();form.locator('[name=title]').fill('Sem capa');before=len(queries);page.wait_for_timeout(1300);assert len(queries)==before
  form.locator('[data-cover-search]').click();expect(form.locator('[data-cover-status]')).to_contain_text('Nenhuma capa');form.locator('[type=submit]').click();expect(frame.locator('#bf')).to_have_count(0);assert len(page.evaluate("JSON.parse(records.getItem('readtrack_v1')).books"))==2
  # Short titles also support an explicit search.
  form=add();form.locator('[name=title]').fill('It');form.locator('[data-cover-search]').click();expect(form.locator('.online-cover-card')).to_have_count(2);form.locator('[data-act=close]').first.click()
  # Network failures and offline use do not prevent book registration.
  form=add();form.locator('[name=title]').fill('Erro de rede');form.locator('[data-cover-search]').click();expect(form.locator('[data-cover-status]')).to_contain_text('conexão');form.locator('[type=submit]').click();expect(frame.locator('#bf')).to_have_count(0)
  context.set_offline(True);form=add();form.locator('[name=title]').fill('Livro físico offline');before=len(queries);form.locator('[data-cover-search]').click();expect(form.locator('[data-cover-status]')).to_contain_text('Sem conexão');assert len(queries)==before;form.locator('[type=submit]').click();expect(frame.locator('#bf')).to_have_count(0);context.set_offline(False)
  # Rate-limit feedback avoids repeated remote requests.
  form=add();form.locator('[name=title]').fill('Limite');form.locator('[data-cover-search]').click();expect(form.locator('[data-cover-status]')).to_contain_text('um minuto');before=len(queries);form.locator('[data-cover-search]').click();expect(form.locator('[data-cover-status]')).to_contain_text('um minuto');assert len(queries)==before
  form.locator('[data-act=close]').first.click();frame.locator('[data-act=adda]').click();assert frame.locator('#bf [data-online-covers]').count()==0;frame.locator('#bf [name=title]').fill('Artigo sem capa');frame.locator('#bf [type=submit]').click();expect(frame.locator('#bf')).to_have_count(0)
  assert not errors,errors;print('PASS',engine,'375px: automatic title/author lookup, deduped choices, local image persistence without PDF, no credentials/referrer, existing cover preserved, opt-out, manual search, empty results, offline, network failure, rate limit and compact layout',flush=True);browser.close()
