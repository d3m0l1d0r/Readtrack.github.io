import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bibliographicFields,abntReference,abntCitation,documentMetadata} from '../src/academic.mjs';
test('optional bibliographic migration and ISBN checksums',()=>{
 assert.deepEqual(bibliographicFields({}),{publisher:'',edition:'',isbn:'',publicationYear:''});
 assert.equal(bibliographicFields({isbn:'978-0-306-40615-7'}).isbn,'9780306406157');
 assert.equal(bibliographicFields({isbn:'0-306-40615-2'}).isbn,'0306406152');
 for(const item of [{isbn:'9788535902776'},{publicationYear:'20"24'},{publisher:{}}])assert.throws(()=>bibliographicFields(item));
});
test('ABNT references and highlight citation retain exact source page',()=>{
 const b={title:'Pesquisa',author:'Maria Silva; João Souza',publisher:'Editora',publicationYear:'2024',edition:'2',totalPages:100};
 assert.equal(abntReference(b),'SILVA, Maria; SOUZA, João. Pesquisa. 2. ed. [S. l.]: Editora, 2024. 100 p.');
 assert.equal(abntCitation(b,'Uma ideia',14),'“Uma ideia” (Silva, 2024, p. 14).\n\n'+abntReference(b));
 assert.equal(abntReference({title:'Arquivo'}),'Arquivo. [S. l.]: [s. n.], [s. d.].');
 assert.match(abntCitation({author:'Silva, Maria',title:'Pesquisa'},'Texto',2),/\(Silva, s. d., p. 2\)/);
});
test('PDF metadata belongs to its linked book, fallback keeps filename',()=>{
 assert.equal(documentMetadata('pdf','x.pdf',{getItem:()=>JSON.stringify({books:[{pdfKey:'pdf',title:'Livro'}]})}).title,'Livro');
 assert.equal(documentMetadata('other','x.pdf',{getItem:()=>null}).title,'x');
});
