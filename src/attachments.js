import { openPdf } from "./reader.js";
export async function inspectAttachment(file) {
  const pdf = await openPdf(new Uint8Array(await file.arrayBuffer()));
  try {
    const metadata=await pdf.getMetadata().catch(()=>null);
    const clean=value=>typeof value==="string"?value.replace(/[\u0000-\u001f]/g," ").trim():"";
    return {
      suggestedTitle:clean(metadata?.info?.Title),
      suggestedAuthor:clean(metadata?.info?.Author),
      pdfKey: pdf.fingerprints[0],
      totalPages: pdf.numPages,
      pdfName: file.name,
    };
  } finally {
    await pdf.destroy();
  }
}
export function base64File(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
export function attachedFile(book) {
  if (!book.pdfData) return null;
  const bytes = Uint8Array.from(atob(book.pdfData), (c) => c.charCodeAt(0));
  return new File([bytes], book.pdfName || book.title + ".pdf", {
    type: "application/pdf",
  });
}

export async function pdfCover(file){
 const pdf=await openPdf(new Uint8Array(await file.arrayBuffer()));
 try{
  const page=await pdf.getPage(1),viewport=page.getViewport({scale:240/page.getViewport({scale:1}).width});
  const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  return canvas.toDataURL('image/webp',.8);
 }finally{await pdf.destroy();}
}
