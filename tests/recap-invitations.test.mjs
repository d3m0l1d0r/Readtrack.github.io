import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {normalizeWorkspace} from '../src/workspace-model.mjs';
test('legacy recap invitation preferences converge to manual-only exports',()=>{
 for(const recapInvitations of [true,false,undefined])assert.equal(normalizeWorkspace({recapInvitations}).recapInvitations,false);
});
test('recaps retain manual export controls without automatic invitation hooks',async()=>{
 const code=await fs.readFile('src/reading-recap.js','utf8');
 assert.match(code,/data-reading-recap/);assert.match(code,/recap-download/);assert.match(code,/recap-share/);
 assert.doesNotMatch(code,/setupRecapInvitations|shareBranding/);
});
