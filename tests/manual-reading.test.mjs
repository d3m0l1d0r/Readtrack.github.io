import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeManualReading,manualReadingTransition,manualDateTimestamp,localReadingDate} from '../src/manual-reading-model.mjs';
import {build} from 'esbuild';
const bundled=await build({entryPoints:['src/validation.js'],bundle:true,format:'esm',write:false});
const {normalizeLibrary,validateBackup}=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64'));
import {monthlyRecap,yearlyRecap} from '../src/reading-recap-model.mjs';
import {activityYear} from '../src/reading-activity-model.mjs';
const now=new Date(2026,11,15,12);
const state=()=>({books:[{id:'b',title:'Livro',currentPage:80,totalPages:200,status:'doing',pdfKey:'pdf',pdfPage:80,summary:'private'}],articles:[{id:'a',title:'Artigo',currentPage:0,totalPages:20,status:'todo'}],sessions:[{id:'timer',bookId:'b',startTime:new Date(2026,11,15,10).getTime(),pagesRead:10,duration:25*60000,pomodoroCycles:1}],goals:[],set:{}});
const command=(type='create',input={date:'2026-12-14',pages:'25',minutes:'30'},id='manual')=>({type,input,id,bookId:'b'});
test('manual readings reject impossible dates, future activity and invalid quantities before modifying state',()=>{
 for(const date of ['2026-02-30','2026-13-01','2026-12-16','bad','1900-01-01'])assert.throws(()=>normalizeManualReading({date,pages:1,minutes:1},now));
 for(const patch of [{pages:-1},{pages:1.5},{pages:Infinity},{minutes:1441},{minutes:-1},{minutes:.5},{pages:0,minutes:0},{position:-1}])assert.throws(()=>normalizeManualReading({date:'2026-12-14',pages:1,minutes:1,...patch},now));
 assert.equal(normalizeManualReading({date:'2026-12-15',pages:0,minutes:30},now).pagesRead,0);
 assert.equal(normalizeManualReading({date:'2026-12-15',pages:25,minutes:0},now).duration,0);
 const s=state(),before=JSON.stringify(s);assert.throws(()=>manualReadingTransition(s,command('create',{date:'2026-02-30',pages:25,minutes:30}),now));assert.equal(JSON.stringify(s),before);
});
test('manual create, edit and delete change period totals without inventing Pomodoros or moving reading progress',()=>{
 const s=state(),before=JSON.stringify(s),next=manualReadingTransition(s,command(),now);
 assert.equal(JSON.stringify(s),before);assert.deepEqual(next.books,s.books);assert.equal(next.sessions.length,2);
 const r=next.sessions[1];assert.equal(r.source,'manual');assert.equal(r.pomodoroCycles,0);assert.equal(r.startTime,manualDateTimestamp('2026-12-14'));
 assert.equal(monthlyRecap(next,'2026-12',now).pages,35);assert.equal(monthlyRecap(next,'2026-12',now).pomodoros,1);assert.equal(yearlyRecap(next,2026,now).duration,55*60000);
 const day=activityYear(next.sessions,2026,now).days.find(d=>d.date==='2026-12-14');assert.equal(day.pages,25);assert.equal(day.sessions,1);assert.equal(day.pomodoroSessions,0);
 const edited=manualReadingTransition(next,command('edit',{date:'2026-11-30',pages:40,minutes:60}),now);
 assert.equal(edited.sessions.length,2);assert.equal(monthlyRecap(edited,'2026-12',now).pages,10);assert.equal(monthlyRecap(edited,'2026-11',now).pages,40);assert.equal(edited.sessions[1].id,r.id);assert.equal(edited.sessions[1].createdAt,r.createdAt);
 const removed=manualReadingTransition(edited,command('remove'),now);assert.deepEqual(removed.sessions,s.sessions);assert.deepEqual(removed.books,s.books);
 assert.throws(()=>manualReadingTransition(next,command(),now));assert.throws(()=>manualReadingTransition(s,command('edit',{},'timer'),now));assert.throws(()=>manualReadingTransition(s,command('remove',{},'timer'),now));
});
test('position updates are explicit, bounded and independent of saved timer state',()=>{
 const s=state(),input={date:'2026-12-14',pages:25,minutes:30,position:200};
 assert.throws(()=>manualReadingTransition(s,command('create',input),now,'b'));
 assert.throws(()=>manualReadingTransition(s,command('create',{...input,position:201}),now));
 const next=manualReadingTransition(s,command('create',input),now,'a');assert.equal(next.books[0].currentPage,200);assert.equal(next.books[0].pdfPage,200);assert.equal(next.books[0].status,'done');assert.equal(next.books[0].finishDate,'2026-12-14');
 const edited=manualReadingTransition(next,command('edit',{date:'2026-12-14',pages:20,minutes:10}),now);assert.equal(edited.books[0].currentPage,200);
 const removed=manualReadingTransition(edited,command('remove'),now);assert.equal(removed.books[0].currentPage,200);
});
test('manual date survives backup and timezone changes, and cannot import fake Pomodoro cycles',()=>{
 const s=manualReadingTransition(state(),command(),now);s.sessions[1].pomodoroCycles=99;
 const original=process.env.TZ;
 try {
  for(const zone of ['UTC','America/Los_Angeles','Pacific/Auckland']){
   process.env.TZ=zone;
   const normalized=normalizeLibrary(s);assert.equal(localReadingDate(new Date(normalized.sessions[1].startTime)),'2026-12-14');assert.equal(normalized.sessions[1].pomodoroCycles,0);
   const backup=validateBackup({schema:'1',readtrack_v1:JSON.stringify(s)});assert.equal(JSON.parse(backup.readtrack_v1).sessions[1].manualDate,'2026-12-14');
  }
 } finally {if(original===undefined)delete process.env.TZ;else process.env.TZ=original;}
});
