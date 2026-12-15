from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timezone
import os,shutil
base=os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/')
def luminance(values):
 return sum((v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4)*w for v,w in zip(values,[.2126,.7152,.0722]))
def contrast(a,b):
 x,y=sorted([luminance(a),luminance(b)]);return (y+.05)/(x+.05)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1280,'height':1000});t.clock.install(time=datetime(2026,3,15,12,tzinfo=timezone.utc));errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.goto(base);f=t.frame_locator('#rt-frame');expect(f.locator('.welcome-tour')).to_be_visible();f.locator('[data-tour=skip]').click()
 data={'books':[],'articles':[],'sessions':[],'goals':[{'id':'g','type':'pagesDay','target':25}],'set':{}}
 for i,(minutes,pages) in enumerate([(0,0),(5,8),(30,25),(90,40),(0,0),(10,16),(45,30)]):
  data['sessions'].append({'id':'s'+str(i),'startTime':int(datetime(2026,3,9+i,10,tzinfo=timezone.utc).timestamp()*1000),'duration':minutes*60000,'pagesRead':pages,'startPage':0,'endPage':pages})
 t.evaluate('(data)=>records.setItemAsync("readtrack_v1",JSON.stringify(data))',data);t.reload();expect(f.locator('.calendar-guide')).to_be_visible();expect(f.locator('#weekly-goal-references')).not_to_be_visible();expect(f.locator('.calendar-guide .calendar-legend')).not_to_be_visible()
 themes=['all-black','midnight-slate','deep-forest','warm-sepia','soft-mist','all-white','paper-light','editorial-sepia','soft-night'];accents=['default','blue','green','violet','amber','rose']
 for theme in themes:
  for accent in accents:
   plots=f.locator('body').evaluate('''(e,args)=>{
    pdfReader.navigate('set');const theme=document.querySelector('.theme-select');theme.value=args[0];theme.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-accent='+args[1]+']').click();pdfReader.navigate('dash');
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d');
    function pixel(...colors){ctx.clearRect(0,0,1,1);for(const color of colors){ctx.fillStyle=color;ctx.fillRect(0,0,1,1);}return [...ctx.getImageData(0,0,1,1).data].slice(0,3);}
    return [...document.querySelectorAll('.wkg .wd')].map(cell=>{
      const wt=cell.querySelector('.wt'),bar=wt.querySelector('i'),line=wt.querySelector('.daily-goal-line'),mean=wt.querySelector('.daily-average-line');const cellStyle=getComputedStyle(cell),trackStyle=getComputedStyle(wt),barStyle=getComputedStyle(bar),lineStyle=getComputedStyle(line),meanStyle=getComputedStyle(mean);
      return {cellOpacity:cellStyle.opacity,barOpacity:barStyle.opacity,track:pixel(cellStyle.backgroundColor,trackStyle.backgroundColor),bar:pixel(barStyle.backgroundColor),line:pixel(lineStyle.borderTopColor),halo:pixel(trackStyle.getPropertyValue('--chart-halo')),goalWidth:parseFloat(lineStyle.borderTopWidth),meanWidth:parseFloat(meanStyle.borderTopWidth),goalStyle:lineStyle.borderTopStyle,meanStyle:meanStyle.borderTopStyle,filter:lineStyle.filter};
    });
   }''',[theme,accent])
   for plot in plots:
    assert float(plot['barOpacity'])==1 and float(plot['cellOpacity'])==1
    assert contrast(plot['bar'],plot['track'])>=3,(theme,accent,plot)
    assert max(contrast(plot['line'],plot['track']),contrast(plot['halo'],plot['track']))>=3
    assert contrast(plot['halo'],plot['bar'])>=20
    assert plot['goalWidth']>=3 and plot['meanWidth']>=2 and plot['goalStyle']=='solid' and plot['meanStyle']=='dashed' and plot['filter']!='none'
   expect(f.locator('.calendar-guide')).not_to_have_attribute('open','')
 # Explicit dark blue and neutral black examples, then inspect the new appearance.
 f.locator('body').evaluate('()=>{pdfReader.navigate("set");const s=document.querySelector(".theme-select");s.value="all-black";s.dispatchEvent(new Event("change",{bubbles:true}));document.querySelector("[data-accent=blue]").click();pdfReader.navigate("dash")}')
 for level in ['l0','l1']:assert f.locator('.wkg .wd.'+level+' .wt i').first.evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(255, 255, 255)'
 t.wait_for_timeout(300);
 summary=f.locator('.calendar-guide>summary');summary.focus();t.keyboard.press('Enter');expect(f.locator('#weekly-goal-references')).to_be_visible();expect(f.locator('.calendar-guide .calendar-legend')).to_be_visible();t.keyboard.press('Enter');expect(f.locator('#weekly-goal-references')).not_to_be_visible()
 for width in [320,375,768,1280]:
  t.set_viewport_size({'width':width,'height':900});summary.click();expect(f.locator('#weekly-goal-references')).to_be_visible();assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth');summary.click();expect(f.locator('#weekly-goal-references')).not_to_be_visible();assert f.locator('html').evaluate('e=>e.scrollWidth<=innerWidth')
 assert not errors,errors
 print('PASS: 54 theme/accent combinations; opaque bars >=3:1 against actual composite tracks; opposite halos >=20:1 against fill; 3px solid/2px dashed references; white on dark blue and black; collapsed explanation, keyboard/touch toggling and 4 viewport widths. No JS errors.');b.close()
