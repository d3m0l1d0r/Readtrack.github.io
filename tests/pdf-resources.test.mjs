import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPdfResource,PDF_RESOURCE_CACHE} from '../src/pdf-resources.mjs';
test('cached font and character-map bytes remain usable without network access',async()=>{
 const original={fetch:globalThis.fetch,caches:globalThis.caches};
 try {
  globalThis.caches={open:async name=>{assert.equal(name,PDF_RESOURCE_CACHE);return {match:async url=>{assert.equal(url,'https://example.test/ReadTrack/assets/pdfjs/cmaps/78-EUC-H.bcmap');return new Response(new Uint8Array([1,2,3]));}}}};
  globalThis.fetch=()=>{throw Error('Must not access network');};
  assert.deepEqual(await loadPdfResource('cmaps','78-EUC-H.bcmap','https://example.test/ReadTrack/'),new Uint8Array([1,2,3]));
  await assert.rejects(loadPdfResource('cmaps','../../private.pdf','https://example.test/'));
 } finally {Object.assign(globalThis,original);}
});
test('first use caches local binary resources and cache failure does not block reading',async()=>{
 const original={fetch:globalThis.fetch,caches:globalThis.caches};let stored=0;
 try {
  globalThis.fetch=async url=>{assert.equal(url,'https://example.test/assets/pdfjs/standard_fonts/FoxitSerif.pfb');return new Response(new Uint8Array([4,5]));};
  globalThis.caches={open:async()=>({match:async()=>null,put:async()=>{stored++;throw Error('Quota');}})};
  assert.deepEqual(await loadPdfResource('standard_fonts','FoxitSerif.pfb','https://example.test/'),new Uint8Array([4,5]));assert.equal(stored,1);
 } finally {Object.assign(globalThis,original);}
});
