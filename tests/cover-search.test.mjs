import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coverSearchURL,coverImageURL,coverCandidates} from '../src/cover-search-model.mjs';
test('cover lookup encodes only bounded title and author, without PDF or private fields',()=>{
 const url=new URL(coverSearchURL('  Alexandre  o Grande & História ', 'Autor / Nome'));
 assert.equal(url.origin,'https://openlibrary.org');assert.equal(url.searchParams.get('title'),'Alexandre o Grande & História');assert.equal(url.searchParams.get('author'),'Autor / Nome');assert.equal(url.searchParams.get('limit'),'12');assert.deepEqual([...url.searchParams.keys()].sort(),['author','fields','limit','title']);assert.throws(()=>coverSearchURL(' '));assert.equal(new URL(coverSearchURL('It','Stephen King')).searchParams.get('title'),'It');
 assert.equal(new URL(coverSearchURL('x'.repeat(500))).searchParams.get('title').length,160);
});
test('cover results filter missing images, invalid identifiers and duplicates',()=>{
 const candidates=coverCandidates({docs:[{title:'Alexandre',cover_i:123,key:'/works/OL123W',author_name:['Autora']},{title:'Outra edição',cover_i:123},{title:'Sem capa'},{title:'Malicioso',cover_i:'https://other.invalid'},{title:'Inválido',cover_i:-3},{title:'<img onerror=alert(1)>',cover_i:456,key:'javascript:alert(1)'}]});
 assert.equal(candidates.length,2);assert.equal(candidates[0].work,'/works/OL123W');assert.equal(candidates[1].work,'');assert.equal(candidates[1].title,'<img onerror=alert(1)>');assert.deepEqual(coverCandidates(null),[]);
});
test('remote image addresses are derived from validated numeric cover ids',()=>{
 assert.equal(new URL(coverImageURL(123)).origin,'https://covers.openlibrary.org');for(const value of ['123','//other.invalid',NaN,Infinity,-1,0,2.5,1e10])assert.throws(()=>coverImageURL(value));
});
