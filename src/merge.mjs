export const shared = (key) =>
  /^(readtrack_v1$|(?:knowledge-os\.(?:highlights\.v1|filename)|page-writing|bookmarks|offset)\.[\w.:-]+$)/.test(
    key,
  );
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
export function reconcile(base, local, remote) {
  let conflict = false;
  function merge(b, l, r) {
    if (equal(l, b) || equal(l, r)) return r;
    if (equal(r, b)) return l;
    if (object(l) && object(r) && (!b || object(b))) {
      const out = Object.create(null);
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
        const v = merge(b?.[k], l[k], r[k]);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    if (Array.isArray(l) && Array.isArray(r) && (!b || Array.isArray(b))) {
      const id = (x) => (typeof x === "number" ? x : x?.id || x?.key);
      const lists = [b || [], l, r];
      const maps = lists.map((a) => new Map(a.map((x) => [id(x), x])));
      if (
        maps.every((m, i) => !m.has(undefined) && m.size === lists[i].length)
      ) {
        return [...new Set([...maps[2].keys(), ...maps[1].keys()])]
          .map((k) => merge(...maps.map((m) => m.get(k))))
          .filter((x) => x !== undefined);
      }
    }
    conflict = true;
    return r === undefined ? l : r;
  }
  const data = {};
  for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    if (!shared(k)) throw Error("Registro inválido");
    const parse = (x) =>
      x === undefined || k.startsWith("knowledge-os.filename.")
        ? x
        : JSON.parse(x);
    const v = merge(parse(base[k]), parse(local[k]), parse(remote[k]));
    if (v !== undefined)
      data[k] = typeof v === "string" ? v : JSON.stringify(v);
  }
  return { data, conflict };
}
