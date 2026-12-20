const yaml = value => JSON.stringify(String(value ?? ''));
export const escapeText = text => String(text ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/([\\`*_\[\]#!|~])/g,'\\$1');
export function pdfPageLink(filename, page) {
  // Wiki-link syntax cannot safely contain brackets or pipes in a filename.
  // Percent-encoded Markdown destinations are also understood by Obsidian.
  const target=String(filename||'documento.pdf').split('/').map(encodeURIComponent).join('/').replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16));
  return `[Página ${page}](<${target}#page=${page}>)`;
}
export function markdownDocument({name,items=[],metadata={}}) {
  const title=metadata.title||name,source=metadata.pdfName||name;
  const tags=Array.isArray(metadata.tags)?metadata.tags:metadata.category?[metadata.category]:[];
  const lines=['---','title: '+yaml(title),'author: '+yaml(metadata.author),'year: '+yaml(metadata.publicationYear),'pdf: '+yaml(source),'tags: '+JSON.stringify(tags.map(String)),'---','','# '+escapeText(title),''];
  let current;
  for(const note of [...items].sort((a,b)=>a.page-b.page||(a.rects?.[0]?.[1]||0)-(b.rects?.[0]?.[1]||0)||(a.rects?.[0]?.[0]||0)-(b.rects?.[0]?.[0]||0))){
    if(note.page!==current){current=note.page;lines.push('## '+pdfPageLink(source,current),'');}
    lines.push(...escapeText(note.text).split(/\r?\n/).map(s=>'> '+s),'','**Cor:** '+escapeText(note.color),'');
    if(note.comment)lines.push('**Comentário**','',...escapeText(note.comment).split(/\r?\n/).map(s=>'> '+s),'');
  }
  return lines.join('\n');
}
const tex = value => String(value??'').replace(/[\\{}%&#_$^~]/g,c=>({'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]||'\\'+c)).replace(/[\r\n]+/g,' ');
export function bibtexDocuments(documents) {
  return documents.map(({name,metadata:b={}},i)=>{
    const fields={title:b.title||name,author:b.author?.split(/;\s*/).join(' and '),year:b.publicationYear,publisher:b.publisher,edition:b.edition,isbn:b.isbn,pages:b.totalPages,file:b.pdfName||name};
    return '@book{readtrack'+(i+1)+',\n'+Object.entries(fields).filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>'  '+k+' = {'+tex(v)+'}').join(',\n')+'\n}';
  }).join('\n\n')+'\n';
}
