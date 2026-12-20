import {test} from 'node:test';
import assert from 'node:assert/strict';
import {timerClock,remainingRing,readingPercent,completedMinutes,goalDisplayProgress} from '../src/numeric-display.mjs';
test('countdown preserves the initial second and elapsed time counts only completed seconds',()=>{
 assert.equal(timerClock(60000,true),'01:00');assert.equal(timerClock(59999,true),'01:00');assert.equal(timerClock(59000,true),'00:59');assert.equal(timerClock(999,true),'00:01');assert.equal(timerClock(999),'00:00');assert.equal(timerClock(0,true),'00:00');assert.equal(timerClock(-1,true),'00:00');assert.equal(timerClock(NaN),'00:00');assert.equal(timerClock(3600000),'60:00');
});
test('remaining timer ring is bounded and stays empty when the session completes',()=>{
 assert.equal(remainingRing(60000,60000),0);assert.equal(remainingRing(30000,60000),282.75);assert.equal(remainingRing(0,60000),565.5);assert.equal(remainingRing(0,60000,true),565.5);assert.equal(remainingRing(90000,60000),0);assert(Number.isFinite(remainingRing(NaN,Infinity)));
});
test('book percentages never expose negative, non-finite or over-100 values',()=>{
 assert.equal(readingPercent(40,100),40);assert.equal(readingPercent(120,100),100);assert.equal(readingPercent(-10,100),0);assert.equal(readingPercent(10,0),0);assert.equal(readingPercent(NaN,100),0);
});
test('minute and hour goals cannot complete early due to display rounding',()=>{
 assert.equal(completedMinutes(59999),0);assert.equal(completedMinutes(60000),1);
 assert.deepEqual(goalDisplayProgress({type:'minDay',target:30},29.99),{value:29,percent:99});
 assert.deepEqual(goalDisplayProgress({type:'minDay',target:30},30),{value:30,percent:100});
 assert.deepEqual(goalDisplayProgress({type:'hoursWeek',target:1},.999),{value:.9,percent:99});
 assert.deepEqual(goalDisplayProgress({type:'hoursWeek',target:.5},.5),{value:.5,percent:100});
 assert.equal(goalDisplayProgress({type:'pagesDay',target:20,manual:true},0).percent,100);
});
