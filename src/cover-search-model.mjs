// Derive every remote URL ourselves; never follow URLs supplied by search results.
export const coverTitle=value=>String(value||'').trim().replace(/\s+/g,' ').slice(0,160);
export function coverSearchURL(title,author=''){
 const name=coverTitle(title);if(!name)throw Error('Digite o título do livro.');
 const url=new URL('https://openlibrary.org/search.json');
 url.search=new URLSearchParams({title:name,...(coverTitle(author)?{author:coverTitle(author)}:{}),fields:'key,title,author_name,cover_i',limit:'12'}).toString();
 return url.href;
}
export function coverImageURL(id){
 if(!Number.isSafeInteger(id)||id<1||id>1e9)throw Error('Identificador de capa inválido.');
 return `https://covers.openlibrary.org/b/id/${id}-M.jpg?default=false`;
}
export function coverCandidates(data){
 const seen=new Set();return (Array.isArray(data?.docs)?data.docs:[]).flatMap(item=>{
  if(!item||!Number.isSafeInteger(item.cover_i)||item.cover_i<1||item.cover_i>1e9||seen.has(item.cover_i)||typeof item.title!=='string'||!item.title.trim())return [];
  seen.add(item.cover_i);
  return [{id:item.cover_i,title:coverTitle(item.title),author:(Array.isArray(item.author_name)?item.author_name:[]).filter(a=>typeof a==='string').slice(0,3).map(coverTitle).join(', '),work:typeof item.key==='string'&&/^\/works\/OL\d+W$/.test(item.key)?item.key:''}];
 }).slice(0,6);
}
