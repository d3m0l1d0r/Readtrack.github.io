from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import json,re,os,shutil
base=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/').rstrip('/')+'/'
def lum(css):
 values=[int(x)/255 for x in re.findall(r'\d+',css)[:3]]
 return sum((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)*w for v,w in zip(values,[.2126,.7152,.0722]))
def contrast(a,b):
 x,y=sorted([lum(a),lum(b)]);return (y+.05)/(x+.05)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,3,15,12,tzinfo=timezone.utc));errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(base);f=t.frame_locator('#rt-frame');expect(f.locator('.welcome-tour')).to_be_visible();f.locator('[data-tour=skip]').click();expect(f.locator('.welcome-tour')).not_to_be_visible()
 f.locator('[data-quick-goal]').click();f.locator('#quick-goal-target').fill('20');f.locator('.quick-goal-dialog [type=submit]').click();expect(f.locator('.quick-goal-dialog')).not_to_be_visible();expect(f.locator('.goal-summary-item')).to_have_count(1);expect(f.locator('.goal-summary-item [role=progressbar]')).to_have_attribute('aria-valuenow','0')
 f.locator('[data-act=manage-goals]').click();expect(f.locator('#nv [data-nav=hist]')).to_have_attribute('aria-current','page');assert f.locator('#goals h2').evaluate('e=>e===document.activeElement');f.locator('#nv [data-nav=dash]').click();t.reload();expect(f.locator('.goal-summary-item')).to_have_count(1)
 library={'books':[{'id':'b1','title':'Livro de estudo','status':'doing','category':'Outros','totalPages':100,'currentPage':15},{'id':'b2','title':'Segundo','status':'done','finishDate':'2026-03-12'},{'id':'b3','title':'Terceiro','status':'done','finishDate':'2026-03-13'}],'articles':[],'sessions':[],'goals':[{'id':'g'+str(i),'type':kind,'name':name,'target':target,'manual':kind=='booksYear'} for i,(kind,name,target) in enumerate([('pagesDay','Leitura diária',20),('minDay','Tempo diário',120),('hoursWeek','Foco semanal',5),('booksMonth','Livros no mês',3),('booksYear','Livros no ano',12)])],'set':{}}
 for i,(minutes,pages) in enumerate([(5,2),(30,4),(120,8),(0,0),(0,3),(15,4),(60,15)]):
  library['sessions'].append({'id':'s'+str(i),'bookId':'b1','startTime':int(datetime(2026,3,9+i,10,tzinfo=timezone.utc).timestamp()*1000),'duration':minutes*60000,'pagesRead':pages,'startPage':0,'endPage':pages,'pomodoroCycles':1})
 t.evaluate('(data)=>records.setItemAsync("readtrack_v1",JSON.stringify(data))',library);t.reload();expect(f.locator('.goal-summary-item')).to_have_count(3)
 actual=f.locator('.goal-summary-item [role=progressbar]').evaluate_all('es=>es.map(e=>Number(e.getAttribute("aria-valuenow")))');assert actual==[75,50,76],actual
 expect(f.locator('.goal-summary-more')).to_contain_text('3 de 5');assert f.locator('.wkg .wd').evaluate_all(r'es=>es.map(e=>[...e.classList].find(c=>/^l\d$/.test(c)))')==['l1','l3','l5','l0','l1','l2','l4']
 themes=['all-black','midnight-slate','deep-forest','warm-sepia','soft-mist','all-white','paper-light','editorial-sepia','soft-night'];accents=['default','blue','green','violet','amber','rose'];observed={}
 for theme in themes:
  for accent in accents:
   result=f.locator('body').evaluate('''(e,args)=>{
    pdfReader.navigate('set');const select=document.querySelector('.theme-select');select.value=args[0];select.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-accent='+args[1]+']').click();pdfReader.navigate('dash');
    const colors=selector=>[0,1,2,3,4,5].map(level=>{const node=document.querySelector(selector+'.l'+level);if(!node)throw Error('Missing '+selector+' l'+level+' '+document.querySelector('.cal')?.outerHTML);const style=getComputedStyle(node);return [style.backgroundColor,style.color]});
    const dashboard=colors('.wkg .wd');const dark=getComputedStyle(document.documentElement).colorScheme==='dark';pdfReader.navigate('hist');if(document.querySelector('[data-act=cw]').textContent==='Ver semana'){const day=document.querySelector('[data-act=day][data-id="2026-03-15"]');if(day.getAttribute('aria-pressed')!=='true')day.click();document.querySelector('[data-act=cw]').click();}const weekly=colors('.cal .cd');document.querySelector('[data-act=cw]').click();const monthly=colors('.cal .cd');
    return {dashboard,weekly,monthly,dark,accent:getComputedStyle(document.documentElement).getPropertyValue('--highlight')};
   }''',[theme,accent])
   assert result['dashboard']==result['weekly']==result['monthly'],(theme,accent,result)
   palette=result['dashboard'];assert len({x[0] for x in palette})==6,(theme,accent,palette)
   for bg,fg in palette:assert contrast(bg,fg)>=4.5,(theme,accent,bg,fg,contrast(bg,fg))
   levels=[lum(pair[0]) for pair in palette[1:]];assert levels==sorted(levels,reverse=not result['dark']),(theme,accent,levels)
   observed[(theme,accent)]=palette
  assert len({tuple(tuple(c) for c in observed[(theme,a)]) for a in accents})>=5
 print('PASS: 54 theme/accent combinations, whole-cell color equality in dashboard/week/month, 6 distinct levels, ordered luminance and >=4.5 text contrast',flush=True)
 # Persisted accent in OLED and responsive summary/calendar.
 f.locator('body').evaluate('()=>{pdfReader.navigate("set");const s=document.querySelector(".theme-select");s.value="all-black";s.dispatchEvent(new Event("change",{bubbles:true}));document.querySelector("[data-accent=green]").click();pdfReader.navigate("dash")}')
 t.wait_for_timeout(320);before=f.locator('.wkg .wd.l3').first.evaluate('e=>getComputedStyle(e).backgroundColor');t.reload();assert before==f.locator('.wkg .wd.l3').first.evaluate('e=>getComputedStyle(e).backgroundColor')
 for width in [320,375,768,1280]:
  t.set_viewport_size({'width':width,'height':900})
  for view in ['dash','hist']:
   f.locator('body').evaluate('(e,v)=>pdfReader.navigate(v)',view);assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth'),(width,view)
   if view=='dash':
    for bar in f.locator('.goal-summary-bar').all():assert bar.bounding_box()['width']>0
  if width==375:
   f.locator('body').evaluate('()=>pdfReader.navigate("dash")');t.wait_for_timeout(300);
 # A rounded value just short of the target must not claim completion.
 boundary=json.loads(json.dumps(library));boundary['goals']=[{'id':'near','type':'pagesDay','name':'Quase lá','target':1000}];boundary['sessions'][-1]['pagesRead']=999
 t.evaluate('(data)=>records.setItemAsync("readtrack_v1",JSON.stringify(data))',boundary);t.reload();expect(f.locator('.goal-summary-bar')).to_have_attribute('aria-valuenow','99');f.locator('[data-act=manage-goals]').click();expect(f.locator('#goals [data-act=cmp]')).to_be_visible()
 boundary['sessions'][-1]['pagesRead']=1000;t.evaluate('(data)=>records.setItemAsync("readtrack_v1",JSON.stringify(data))',boundary);t.reload();expect(f.locator('.goal-summary-bar')).to_have_attribute('aria-valuenow','100');expect(f.locator('.goal-summary-detail')).to_contain_text('Concluída')
 assert not errors,errors
 print('PASS: create goal shortcut, persisted creation, automatic progress for 5 goal types, manual completion sorting, neutral zero sessions, boundaries 15/30/60/120 min, accent persistence and 4 viewport widths. No JavaScript errors.')
 b.close()
