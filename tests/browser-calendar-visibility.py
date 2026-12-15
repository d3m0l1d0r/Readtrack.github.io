from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import os,shutil
base=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
def luminance(values):
 return sum((v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4)*w for v,w in zip(values,[.2126,.7152,.0722]))
def contrast(a,b):
 x,y=sorted([luminance(a),luminance(b)]);return (y+.05)/(x+.05)
measure='''root=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const c=canvas.getContext('2d');
 const rgb=color=>{c.globalAlpha=1;c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data].slice(0,3)};
 return [...root.querySelectorAll('.wt em,.goal-calendar-plot em')].map(line=>{
  const track=line.parentElement,fill=track.querySelector('i'),cell=track.closest('.wd')||track.closest('dialog'),s=getComputedStyle(line),f=getComputedStyle(fill);
  c.globalAlpha=1;c.clearRect(0,0,1,1);for(const color of [getComputedStyle(document.documentElement).backgroundColor,getComputedStyle(cell).backgroundColor,getComputedStyle(track).backgroundColor]){c.fillStyle=color;c.fillRect(0,0,1,1)}
  if(parseFloat(line.style.bottom)<parseFloat(fill.style.height)){c.globalAlpha=+f.opacity;c.fillStyle=f.backgroundColor;c.fillRect(0,0,1,1)}
  const background=[...c.getImageData(0,0,1,1).data].slice(0,3);return {background,ink:rgb(s.borderTopColor),filter:s.filter,shadow:s.boxShadow,outline:s.outlineStyle,width:parseFloat(s.borderTopWidth)};
 });
}'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,3,15,12,tzinfo=timezone.utc));errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(base);f=t.frame_locator('#rt-frame');expect(f.locator('.welcome-tour')).to_be_visible();f.locator('[data-tour=skip]').click()
 data={'books':[],'articles':[],'sessions':[],'goals':[{'id':'g','type':'pagesDay','target':25}],'set':{}}
 for i,(minutes,pages) in enumerate([(0,0),(5,8),(30,25),(90,40),(0,0),(10,16),(45,30)]):data['sessions'].append({'id':'s'+str(i),'startTime':int(datetime(2026,3,9+i,10,tzinfo=timezone.utc).timestamp()*1000),'duration':minutes*60000,'pagesRead':pages,'startPage':0,'endPage':pages})
 data['sessions'].append({'id':'prior','startTime':int(datetime(2026,3,1,10,tzinfo=timezone.utc).timestamp()*1000),'duration':3600000,'pagesRead':20,'startPage':0,'endPage':20})
 t.evaluate('(x)=>records.setItemAsync("readtrack_v1",JSON.stringify(x))',data);t.reload()
 themes=['all-black','midnight-slate','deep-forest','warm-sepia','soft-mist','all-white','paper-light','editorial-sepia','soft-night'];accents=['default','blue','green','violet','amber','rose']
 for theme in themes:
  for accent in accents:
   f.locator('body').evaluate('''(e,args)=>{pdfReader.navigate('set');const s=document.querySelector('.theme-select');s.value=args[0];s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-accent='+args[1]+']').click();pdfReader.navigate('dash')}''',[theme,accent])
   assert f.locator('.wkg .wt i').first.evaluate('e=>getComputedStyle(e).opacity')=='0.65'
   lines=f.locator('.wk').evaluate(measure);assert len(lines)==7
   f.locator('[data-goal-calendar]').click();lines+=f.locator('.goal-calendar-dialog').evaluate(measure);assert len(lines)==9
   for line in lines:
    assert line['filter']=='none' and line['shadow']=='none' and line['outline']=='none',(theme,accent,line)
    assert line['width']==2 and contrast(line['ink'],line['background'])>=4.5,(theme,accent,line)
   t.keyboard.press('Escape')
 expect(f.locator('.calendar-guide')).not_to_have_attribute('open','');f.locator('.calendar-guide>summary').focus();t.keyboard.press('Enter');expect(f.locator('.calendar-guide .calendar-legend')).to_be_visible();t.keyboard.press('Enter');expect(f.locator('.calendar-guide .calendar-legend')).not_to_be_visible();assert not errors,errors
 print('PASS: 54 theme/color combinations; 7 overview lines plus 2 popup lines with >=4.5:1 actual background contrast, no filter/shadow/outline, original translucent bars and collapsed help. No JS errors.');b.close()
