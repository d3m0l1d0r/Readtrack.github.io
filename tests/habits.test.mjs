import test from 'node:test';
import assert from 'node:assert/strict';
import {habitStats,finishEstimate,sessionCSV,calendarReminder} from '../src/reading-habit.mjs';
const day=n=>new Date(2026,0,n,12),sessions=[1,2,5].map(n=>({startTime:+day(n),bookId:'b',duration:600000,pagesRead:5}));
const lib={sessions,books:[{id:'b',title:'=2+3',status:'doing',currentPage:15,totalPages:30}],articles:[],set:{}};
test('a pausa reduz a força gradualmente e a retomada conta dias civis',()=>{
 assert(habitStats(lib,day(4)).strength>0);
 assert.equal(habitStats(lib,day(5)).pause,2);
 assert.equal(habitStats({...lib,set:{habitUnit:'chapters',habitTarget:1,habitChapter:5}},day(5)).pause,2);
 assert.equal(habitStats({...lib,set:{habitUnit:'finished'}},day(5)).strength,0);
});
test('ritmo inclui dias sem leitura e lembrete usa hora local',()=>{
 assert.equal(finishEstimate(lib.books[0],sessions,day(5)).date.getDate(),10);
 assert.match(calendarReminder('09:15',day(5)),/DTSTART:20260106T091500/);
 assert.match(sessionCSV(lib),/"'=2\+3"/);
});
