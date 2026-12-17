import test from 'node:test';
import assert from 'node:assert/strict';
import {dueRecap,dismissRecap,normalizeDismissed} from '../src/recap-invitation-model.mjs';
const state={books:[],sessions:[{id:'a',startTime:new Date(2026,10,15,10).getTime(),pagesRead:30},{id:'b',startTime:new Date(2026,11,30,10).getTime(),pagesRead:10}]};
test('period invitations are in-app, due at local month/year end with a seven-day grace period',()=>{
 assert.equal(dueRecap(state,[],new Date(2026,10,29)),null);
 assert.equal(dueRecap(state,[],new Date(2026,10,30)).id,'month:2026-11');
 assert.equal(dueRecap(state,[],new Date(2026,11,7)).id,'month:2026-11');
 assert.equal(dueRecap(state,[],new Date(2026,11,8)),null);
 assert.equal(dueRecap(state,[],new Date(2026,11,31)).id,'year:2026');
 assert.equal(dueRecap(state,[],new Date(2027,0,1)).id,'year:2026');
 assert.equal(dueRecap(state,[],new Date(2027,0,8)),null);
 assert.equal(dueRecap({books:[],sessions:[]},[],new Date(2026,11,31)),null);
});
test('dismissals are bounded, validated and avoid consecutive year and December invitations',()=>{
 const item=dueRecap(state,[],new Date(2026,11,31));const dismissed=dismissRecap([],item);
 assert.deepEqual(dismissed,['year:2026','month:2026-12']);
 assert.equal(dueRecap(state,dismissed,new Date(2026,11,31)),null);
 assert.equal(dueRecap(state,dismissed,new Date(2027,0,7)),null);
 assert.deepEqual(normalizeDismissed(['year:2026','year:2026','month:2026-13','bad',null]),['year:2026']);
});
