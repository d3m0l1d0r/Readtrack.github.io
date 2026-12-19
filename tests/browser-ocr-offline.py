from playwright.sync_api import sync_playwright,expect
import subprocess,os,shutil
from pathlib import Path
PDF=Path("../qa/ocr.pdf");PDF.parent.mkdir(exist_ok=True)
subprocess.run(["node","--input-type=module","-e", "import {PDFDocument,StandardFonts} from 'pdf-lib';import fs from 'node:fs/promises';const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<3;i++)d.addPage([595,842]).drawText('Reading can be stylish. Page '+(i+1),{x:50,y:750,font:f,size:18});await fs.writeFile(process.argv[1],await d.save());",str(PDF)],check=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox']);c=b.new_context();t=c.new_page();t.goto(os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/'));f=t.frame_locator('#rt-frame');f.locator('[data-tour=skip]').click();t.wait_for_function("records.getItem('readtrack.onboarding.v1')==='done'");t.locator('#file').set_input_files(str(PDF));expect(t.locator('#position')).to_contain_text('Página 1 de 3',timeout=30000);t.evaluate('navigator.serviceWorker.ready');t.wait_for_function('!!navigator.serviceWorker.controller')
 assert not t.evaluate("async()=>{const cache=await caches.open('readtrack-ocr-v1');return (await cache.keys()).length}")
 for offline in [False,True]:
  c.set_offline(offline);t.locator('#more').click();t.locator('[data-reader-tool="OCR da página"]').first.click();expect(t.locator('#results')).to_contain_text('Reading',timeout=90000);print('PASS OCR','offline' if offline else 'online',t.locator('#results').inner_text(),flush=True);t.locator('#study-close').click()
 names=t.evaluate("async()=>{const cache=await caches.open('readtrack-ocr-v1');return (await cache.keys()).map(r=>r.url)}");assert any('por.traineddata.gz' in n for n in names),names;assert any('worker.min.js' in n for n in names);assert any('tesseract-core' in n for n in names);b.close()
