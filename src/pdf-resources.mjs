export const PDF_RESOURCE_CACHE='readtrack-pdfjs-4.10.38';
// Only public, versioned PDF.js resources belong here; never user PDFs or notes.
export async function loadPdfResource(directory,filename,base=document.baseURI) {
  if(!['cmaps','standard_fonts'].includes(directory)||!(/^[A-Za-z0-9_.-]+\.(bcmap|ttf|pfb)$/.test(filename)))throw Error('Recurso de PDF inválido.');
  const url=new URL('assets/pdfjs/'+directory+'/'+filename,base).href;
  let cache;
  try {
    cache=await globalThis.caches?.open(PDF_RESOURCE_CACHE);
    const cached=await cache?.match(url);
    if(cached)return new Uint8Array(await cached.arrayBuffer());
  } catch { /* A restricted browser can still read online without CacheStorage. */ }
  const response=await fetch(url);
  if(!response.ok)throw Error('Não foi possível carregar um recurso do PDF. Conecte-se para preparar a leitura offline.');
  try {await cache?.put(url,response.clone());} catch { /* Full cache must not prevent reading. */ }
  return new Uint8Array(await response.arrayBuffer());
}
