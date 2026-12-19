from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);c=b.new_context();t=c.new_page();t.goto('http://127.0.0.1:3000');t.wait_for_function('!!window.records');t.evaluate('studyDB.close()')
 t.evaluate('''async()=>{await new Promise((ok,no)=>{let d=indexedDB.deleteDatabase('knowledge-os');d.onsuccess=ok;d.onerror=no});const db=await new Promise(ok=>{const r=indexedDB.open('knowledge-os',1);r.onupgradeneeded=()=>{r.result.createObjectStore('records');r.result.createObjectStore('settings')};r.onsuccess=()=>ok(r.result)});await new Promise(ok=>{const tx=db.transaction('records','readwrite'),s=tx.objectStore('records');s.put('1','schema');s.put(JSON.stringify({books:[{id:'a',title:'Teste',cover:'',pdfData:'YWJj',totalPages:100,currentPage:3}],articles:[],sessions:[{id:'s',bookId:'a',pagesRead:3,duration:1000}],goals:[],set:{}}),'readtrack_v1');s.put(JSON.stringify([{id:'n',page:1,text:'Texto',rects:[[0,0,1,1]],color:'Amarelo',comment:'Nota'}]),'knowledge-os.highlights.v1.a');tx.oncomplete=ok});db.close()}''')
 # Abort the first migration transaction, then verify the v1 source survives.
 t.add_init_script("if(!sessionStorage.getItem('migration-aborted')){const original=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...args){const tx=original.apply(this,args);if(Array.isArray(args[0])&&args[0].includes('records')&&args[1]==='readwrite'){sessionStorage.setItem('migration-aborted','yes');queueMicrotask(()=>tx.abort())}return tx}}")
 t.reload();t.wait_for_function('document.querySelector("#reader").textContent.includes("Não foi possível iniciar")')
 assert t.evaluate("new Promise(ok=>{const r=indexedDB.open('knowledge-os');r.onsuccess=()=>{const db=r.result,s=db.transaction('records').objectStore('records').get('readtrack_v1');s.onsuccess=()=>{ok(JSON.parse(s.result).books[0].pdfData);db.close()}}})")=='YWJj'
 t.reload();t.wait_for_function('!!window.records');assert t.evaluate("JSON.parse(records.getItem('readtrack_v1')).books[0].pdfData")=='YWJj' 
 assert t.evaluate("JSON.parse(records.getItem('knowledge-os.highlights.v1.a'))[0].comment")=='Nota'
 t.evaluate('''async()=>{const l=JSON.parse(records.getItem('readtrack_v1'));l.books[0].currentPage=9;await records.setItemAsync('readtrack_v1',JSON.stringify(l))}''')
 t.reload();t.wait_for_function('!!window.records');assert t.evaluate("JSON.parse(records.getItem('readtrack_v1')).books[0].currentPage")==9
 assert t.evaluate("new Promise(ok=>{const r=studyDB.transaction('records').objectStore('records').count();r.onsuccess=()=>ok(r.result)})")==0
 print('PASS aborted migration preserves source, retry, cover/PDF preservation, highlights, edit, idempotent reopen')
 b.close()
