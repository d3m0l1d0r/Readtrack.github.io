import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyReading} from '../src/daily-reading.mjs';
test('daily goal streak spans month boundary, stays alive today and resets after a missed day',()=>{
 const at=day=>new Date(2026,0,day,12);
 const sessions=[30,31,32].map(day=>({startTime:+at(day),duration:1200000,pagesRead:12,bookId:'a'}));
 const goal={type:'pagesDay',target:10};
 assert.equal(dailyReading(sessions,goal,at(32)).streak,3);
 assert.equal(dailyReading(sessions,goal,at(33)).streak,3);
 assert.equal(dailyReading(sessions,goal,at(34)).streak,0);
 assert.equal(dailyReading(sessions,goal,at(32)).average,9);
 assert.equal(dailyReading(sessions,{type:'minDay',target:21},at(32)).streak,0);
});
