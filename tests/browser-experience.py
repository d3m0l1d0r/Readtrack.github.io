from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit,unquote,parse_qs
from html.parser import HTMLParser
import json,os,shutil
base=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/').rstrip('/')+'/'
root=Path(__file__).resolve().parents[1]
errors=[]
class Links(HTMLParser):
 def __init__(self):super().__init__();self.links=[]
 def handle_starttag(self,tag,attrs):
  for key,value in attrs:
   if key in ['src','href']:self.links.append(value)
for name in ['index.html','sobre.html','privacidade.html','termos.html','contato.html']:
 parser=Links();parser.feed((root/name).read_text())
 for link in parser.links:
  u=urlsplit(link)
  if not u.scheme and u.path:assert (root/unquote(u.path)).exists(),(name,link)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);c=b.new_context(viewport={'width':1280,'height':900});t=c.new_page();t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(base);f=t.frame_locator('#rt-frame');expect(f.locator('.welcome-tour')).to_be_visible();assert t.url==base
 # Welcome, complete tour and keyboard focus containment.
 for _ in range(9):
  t.keyboard.press('Tab');assert f.locator('.welcome-tour').evaluate('e=>e.contains(document.activeElement)')
 f.locator('[data-tour=next]').click()
 for title,view in [('Visão geral','dash'),('Biblioteca','lib'),('Sessões e Pomodoro','read'),('Leitor de PDF','lib'),('Estatísticas','stats'),('Histórico','hist'),('Configurações','set')]:
  expect(f.locator('#tour-title')).to_have_text(title);expect(f.locator(f'#nv [data-nav={view}]')).to_have_attribute('aria-current','page')
  f.locator('[data-tour=next]').click()
 expect(f.locator('.welcome-tour')).not_to_be_visible();expect(f.locator('#nv [data-nav=dash]')).to_have_attribute('aria-current','page')
 assert t.evaluate('records.getItem("readtrack.onboarding.v1")')=='done';assert t.evaluate('records.getItem("readtrack_timer")') is None
 library=t.evaluate('records.getItem("readtrack_v1")');assert not library or not any(json.loads(library).get(k) for k in ['books','articles','sessions'])
 t.reload();expect(f.locator('#nv [data-nav=dash]')).to_have_attribute('aria-current','page');expect(f.locator('.welcome-tour')).not_to_be_visible()
 # Manual tour can be replayed, backed up, and skipped, returning to settings.
 f.locator('#nv [data-nav=set]').click();f.locator('[data-onboarding]').click();f.locator('[data-tour=next]').click();f.locator('[data-tour=back]').click();expect(f.locator('#tour-title')).to_have_text('Seu espaço de leitura');t.keyboard.press('Escape');expect(f.locator('.welcome-tour')).not_to_be_visible();expect(f.locator('#nv [data-nav=set]')).to_have_attribute('aria-current','page')
 # Exactly one navigation animation, none for same-screen renders.
 t.wait_for_timeout(310)
 assert f.locator('body').evaluate('e=>{pdfReader.navigate("stats");return document.querySelector("#pg").getAnimations().length}')==1
 t.wait_for_function("document.querySelector('#rt-frame').contentDocument.querySelector('#pg').getAnimations().length===0")
 assert f.locator('body').evaluate('e=>{pdfReader.navigate("stats");return document.querySelector("#pg").getAnimations().length}')==0
 f.locator('#nv [data-nav=set]').click();f.locator('[data-experience=motion]').uncheck()
 assert f.locator('body').evaluate('e=>{pdfReader.navigate("stats");return document.querySelector("#pg").getAnimations().length}')==0
 f.locator('#nv [data-nav=set]').click();f.locator('[data-experience=motion]').check();t.emulate_media(reduced_motion='reduce');f.locator('body').evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))')
 assert f.locator('body').evaluate('e=>{pdfReader.navigate("stats");return document.querySelector("#pg").getAnimations().length}')==0
 t.emulate_media(reduced_motion='no-preference')
 # Screen and compact menu layout sweep.
 for width in [320,375,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for view in ['dash','lib','read','stats','hist','set']:
   f.locator('body').evaluate('(e,view)=>pdfReader.navigate(view)',view)
   assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,view)
  for mode in ['mini','topo-mini','topo','lado']:
   f.locator(f'[data-act=nv][data-id={mode}]').click()
   assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,mode)
  f.locator('[data-onboarding]').click()
  for _ in range(4):
   r=f.locator('.tour-card').bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=width+1 and r['y']+r['height']<=901,(width,r)
   f.locator('[data-tour=next]').click()
  f.locator('[data-tour=skip]').click()
 # Contact opens from settings without disturbing app.
 with c.expect_page() as popup:f.get_by_role('link',name='Contato e suporte',exact=True).click()
 contact=popup.value;contact.wait_for_load_state();assert contact.url.endswith('/contato.html');expect(contact.get_by_role('heading',name='Vamos conversar')).to_be_visible();contact.close()
 # Existing readers are not interrupted on upgrading.
 t.evaluate('async()=>{await records.setItemAsync("readtrack_v1",JSON.stringify({books:[{id:"old",title:"Livro existente",category:"Outros",currentPage:0,totalPages:100}],articles:[],sessions:[],goals:[],set:{}}));await records.setItemAsync("readtrack.onboarding.v1","")}')
 t.reload();expect(f.locator('#nv [data-nav=dash]')).to_have_attribute('aria-current','page');expect(f.locator('.welcome-tour')).not_to_be_visible()
 # Validated contact draft; no network submission, no local storage of message.
 t.goto(base+'contato.html');posts=[];t.on('request',lambda r:posts.append(r.url) if r.method=='POST' else None)
 t.locator('[type=submit]').click();assert not t.locator('#contact-topic').evaluate('e=>e.validity.valid')
 t.locator('#contact-topic').select_option(label='Relatar um problema');t.locator('#contact-email').fill('invalid');t.locator('#contact-message').fill('Uma mensagem que está correta.');t.locator('[type=submit]').click();assert not t.locator('#contact-email').evaluate('e=>e.validity.valid')
 t.locator('#contact-email').fill('cliente@example.org');t.locator('#contact-name').fill('<script>nome & acentuação</script>');t.locator('#contact-message').fill('          ');t.locator('[type=submit]').click();assert not t.locator('#contact-message').evaluate('e=>e.validity.valid')
 message='O botão não abriu o livro. Teste & texto com acentuação? #sim';t.locator('#contact-message').fill(message);t.locator('[type=submit]').click();expect(t.locator('#contact-draft')).to_be_visible()
 u=urlsplit(t.locator('#contact-send').get_attribute('href'));query=parse_qs(u.query);assert u.scheme=='mailto' and u.path=='d3m0l1d0r2021@gmail.com';assert message in query['body'][0];assert '<script>nome' in t.locator('#draft-message').input_value();assert t.locator('script:not([src])').count()==0
 assert not posts;assert t.evaluate('Object.values(localStorage).every(v=>!v.includes("cliente@example.org"))')
 t.evaluate('Object.defineProperty(navigator,"clipboard",{value:{writeText:()=>Promise.reject(Error("blocked"))}})');t.locator('#contact-copy').click();expect(t.locator('#copy-status')).to_contain_text('Selecione e copie')
 t.locator('#contact-message').fill(message+' Corrigido');expect(t.locator('#contact-draft')).not_to_be_visible()
 for width in [320,375,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for path in ['contato.html','sobre.html','privacidade.html','termos.html']:
   t.goto(base+path);assert t.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,path)
 assert not errors,errors
 print('PASS: first visit, 7 guided screens, keyboard trap, back/skip/Escape, IndexedDB persistence, returning readers, 6 screens and 4 menu modes x4 widths, motion control/system reduction, no timer side effects, contact validation/draft/encoding/clipboard fallback/no POST, local links and legal responsiveness. No JavaScript errors.')
 b.close()
