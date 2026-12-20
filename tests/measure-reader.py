from playwright.sync_api import sync_playwright
import shutil,json,statistics,subprocess,os
from pathlib import Path
fixture=Path("../qa/measure-reader.pdf");fixture.parent.mkdir(exist_ok=True)
subprocess.run(["node","--input-type=module","-e","import {PDFDocument,StandardFonts} from 'pdf-lib';import fs from 'node:fs/promises';const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<3;i++){const p=d.addPage([595,842]);p.drawText('Reading can be stylish. Page '+(i+1),{x:50,y:750,font:f,size:18});p.drawText('A minimal reading environment.',{x:50,y:710,font:f,size:16});}await fs.writeFile(process.argv[1],await d.save());",str(fixture)],check=True)
samples=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for i in range(3):
  c=b.new_context(service_workers='block');t=c.new_page();cdp=c.new_cdp_session(t);cdp.send('Network.enable');cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':40,'downloadThroughput':1600000/8,'uploadThroughput':750000/8});t.goto(os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/'));t.frame_locator('#rt-frame').locator('[data-tour=skip]').click();start=t.evaluate('performance.now()');t.locator('#file').set_input_files(str(fixture));t.wait_for_function('document.querySelector("#reader .paper .textLayer span")');samples.append(t.evaluate('performance.now()')-start);c.close()
 b.close()
print(json.dumps({'samples_ms':samples,'median_ms':statistics.median(samples),'network':'RTT 40 ms, 1.6 Mbit/s','cache':'fresh contexts, SW blocked','fixture':'three-page Helvetica PDF','measure':'file chosen to first text layer'},indent=2))
