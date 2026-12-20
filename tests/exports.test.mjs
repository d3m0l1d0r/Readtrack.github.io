import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {markdownDocument,bibtexDocuments,pdfPageLink} from '../src/export-model.mjs';
const doc={name:'Pesquisa [1].pdf',metadata:{title:'Pesquisa: "memória"',author:'Maria Silva; João Souza',publicationYear:'2024',publisher:'Ciência & Vida',edition:'2',isbn:'9780306406157',totalPages:120,category:'Pós-graduação'},items:[{page:14,text:'Conhecimento <ativo>\ncontinua',color:'#FFFF00',comment:'Rever *ideia*',rects:[[0,0,1,1]]}]};
test('Markdown frontmatter and Obsidian PDF page links match snapshot',async()=>{
 assert.equal(markdownDocument(doc),await fs.readFile('tests/snapshots/academic.md','utf8'));
 assert.equal(pdfPageLink('A # [x].pdf',12),'[Página 12](<A%20%23%20%5Bx%5D.pdf#page=12>)');
});
test('BibTeX Unicode and escaping match snapshot',async()=>{
 assert.equal(bibtexDocuments([doc,{name:'Sem dados.pdf',metadata:{title:'A {B} \\ C'}}]),await fs.readFile('tests/snapshots/academic.bib','utf8'));
});
