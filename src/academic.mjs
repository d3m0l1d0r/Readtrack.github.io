// Optional bibliographic fields; legacy records remain readable without invented data.
export function bibliographicFields(item = {}) {
  const result = {};
  for (const key of ['publisher','edition','isbn','publicationYear']) {
    const value = item[key] ?? '';
    if (!['string','number'].includes(typeof value)) throw Error('Dados bibliográficos inválidos.');
    result[key] = String(value).trim();
  }
  if (result.publicationYear && !/^[1-9]\d{3}$/.test(result.publicationYear)) throw Error('Informe um ano com quatro dígitos.');
  if (result.isbn) {
    const isbn = result.isbn.replace(/[-\s]/g, '').toUpperCase();
    const valid = /^\d{9}[\dX]$/.test(isbn) ? [...isbn].reduce((s,c,i)=>s+(c==='X'?10:+c)*(10-i),0)%11===0 : /^\d{13}$/.test(isbn) && [...isbn].reduce((s,c,i)=>s+ +c*(i%2?3:1),0)%10===0;
    if (!valid) throw Error('ISBN inválido. Confira os dígitos da edição.');
    result.isbn = isbn;
  }
  return result;
}
const clean = value => String(value ?? '').trim().replace(/\s+/g,' ');
function authorName(author) {
  return clean(author).split(/;\s*/).filter(Boolean).map(name=>{
    if(name.includes(',')){const [last,...first]=name.split(',');return last.toLocaleUpperCase('pt-BR')+', '+first.join(',').trim();}
    const parts=name.split(' '), last=parts.pop();return last.toLocaleUpperCase('pt-BR')+(parts.length?', '+parts.join(' '):'');
  }).join('; ');
}
export function abntReference(book = {}) {
  const data=bibliographicFields(book), author=authorName(book.author),title=clean(book.title)||clean(book.pdfName)||'Documento sem título';
  return (author?author+'. ':'')+title+'. '+(data.edition?data.edition.replace(/\.?\s*ed\.?$/i,'')+'. ed. ':'')+'[S. l.]: '+(data.publisher||'[s. n.]')+', '+(data.publicationYear||'[s. d.]')+'.'+(book.totalPages?' '+book.totalPages+' p.':'')+(data.isbn?' ISBN '+data.isbn+'.':'');
}
export function abntCitation(book, text, page) {
  const author=clean(book.author),lead=author?author.split(';')[0].split(',')[0].split(' ').pop():clean(book.title||book.pdfName||'Documento sem título');
  return '“'+clean(text)+'” ('+lead+', '+(book.publicationYear||'s. d.')+(Number.isInteger(+page)&&+page>0?', p. '+page:'')+').\n\n'+abntReference(book);
}
export function documentMetadata(id, name, records) {
  let library={};try{library=JSON.parse(records.getItem('readtrack_v1')||'{}');}catch{}
  return [...(library.books||[]),...(library.articles||[])].find(b=>b.pdfKey===id)||{title:name.replace(/\.pdf$/i,''),pdfName:name};
}
