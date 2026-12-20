import {markdownDocument,bibtexDocuments} from './export-model.mjs';
import {download} from './backup.js';
export function downloadMarkdown(documents) {
  // One valid frontmatter per note. Multiple files preserve book-level metadata.
  for(const doc of documents)download(doc.name.replace(/\.pdf$/i,'')+' — destaques.md',markdownDocument(doc),'text/markdown;charset=utf-8');
}
export function downloadBibtex(documents) {
  download('ReadTrack — referências.bib',bibtexDocuments(documents),'application/x-bibtex;charset=utf-8');
}
