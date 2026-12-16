import { shared, reconcile } from "./merge.mjs";
import { normalizeLibrary, validateBackup } from "./validation.js";
export const ECO_MAX = 10 * 1024 * 1024;
export const ecoKey = (k) =>
  typeof k === "string" &&
  k.length <= 240 &&
  (shared(k) || /^asset:[a-zA-Z0-9_.:-]+$/.test(k));
export function checkRecord(key, value) {
  if (!ecoKey(key) || (value !== null && typeof value !== "string"))
    throw Error("Registro inválido.");
  if (value === null) return;
  if (new TextEncoder().encode(value).length > ECO_MAX)
    throw Error(
      "Registro acima de 10 MiB. Desative PDFs e capas ou use arquivos menores.",
    );
  if (!key.startsWith("knowledge-os.filename."))
    JSON.parse(value, (k, v) => {
      if (["__proto__", "constructor", "prototype"].includes(k))
        throw Error("Campo de dados inválido.");
      return v;
    });
  if (key.startsWith("asset:")) {
    const x = JSON.parse(value);
    if (
      !x ||
      typeof x !== "object" ||
      Array.isArray(x) ||
      Object.keys(x).some((k) => !["pdfData", "cover"].includes(k))
    )
      throw Error("Anexo inválido.");
    normalizeLibrary({
      books: [{ id: "asset", title: "Anexo", ...x }],
      sessions: [],
    });
  } else {
    validateBackup({ schema: "1", [key]: value });
    if (
      key.startsWith("knowledge-os.highlights.v1.") &&
      JSON.parse(value).some((note) => !note.rects.length)
    )
      throw Error("Destaque sem posição válida.");
  }
}
export function mergeRecord(key, base, local, remote) {
  for (const v of [base, local, remote]) checkRecord(key, v);
  const alias = key.startsWith("asset:") ? "readtrack_v1" : key;
  const map = (v) => (v === null ? {} : { [alias]: v });
  const result = reconcile(map(base), map(local), map(remote));
  const value = result.data[alias] ?? null;
  checkRecord(key, value);
  return { value, conflict: result.conflict };
}
export function collect(cache, assets = false) {
  const result = Object.fromEntries(
    Object.entries(cache).filter(([k]) => shared(k)),
  );
  if (result.readtrack_v1) {
    const library = normalizeLibrary(JSON.parse(result.readtrack_v1), false);
    for (const book of [...library.books, ...library.articles]) {
      const attached = {};
      for (const field of ["pdfData", "cover"]) {
        if (book[field]) attached[field] = book[field];
        delete book[field];
      }
      if (assets && Object.keys(attached).length)
        result["asset:" + book.id] = JSON.stringify(attached);
    }
    result.readtrack_v1 = JSON.stringify(library);
  }
  for (const [k, v] of Object.entries(result)) checkRecord(k, v);
  return result;
}
export function materialize(wire, cache) {
  const result = Object.fromEntries(
    Object.entries(wire).filter(([k]) => shared(k)),
  );
  if (result.readtrack_v1) {
    const next = normalizeLibrary(JSON.parse(result.readtrack_v1));
    const old = cache.readtrack_v1
      ? normalizeLibrary(JSON.parse(cache.readtrack_v1), false)
      : { books: [], articles: [] };
    const books = new Map(
      [...old.books, ...old.articles].map((b) => [b.id, b]),
    );
    for (const book of [...next.books, ...next.articles]) {
      const local = books.get(book.id);
      if (local?.pdfKey && local.pdfKey === book.pdfKey && local.pdfData)
        book.pdfData = local.pdfData;
      if (local?.cover) book.cover = local.cover;
      if (wire["asset:" + book.id])
        Object.assign(book, JSON.parse(wire["asset:" + book.id]));
    }
    result.readtrack_v1 = JSON.stringify(normalizeLibrary(next));
  }
  return validateBackup({ ...result, schema: "1" });
}
