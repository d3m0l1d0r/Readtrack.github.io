from playwright.sync_api import sync_playwright
import json,shutil,statistics,time,os
samples=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for i in range(5):
  c=b.new_context();t=c.new_page();cdp=c.new_cdp_session(t);cdp.send('Network.enable');cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':40,'downloadThroughput':1600000/8,'uploadThroughput':750000/8});t.goto(os.environ.get('READTRACK_TEST_URL','http://127.0.0.1:3000/'),wait_until='domcontentloaded',timeout=90000);t.wait_for_function('!document.querySelector("#startup")&&document.querySelector("#rt-frame")?.contentDocument?.querySelector("[data-overview-customize]")',timeout=90000);samples.append(t.evaluate('performance.now()'));c.close()
 b.close()
result={'samples_ms':samples,'median_ms':statistics.median(samples),'index_bytes':os.path.getsize('index.html'),'network':{'rtt_ms':40,'download_mbps':1.6,'upload_mbps':.75},'engine':'Chromium /usr/bin/chromium','fresh_contexts':5}
print(json.dumps(result,indent=2))
