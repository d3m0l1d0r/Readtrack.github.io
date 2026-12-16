import { collect, materialize, mergeRecord } from "./eco-model.mjs";
import { shared } from "./merge.mjs";
export const ECO_STATE = "eco.readtrack.v1";
export function readEco() {
  return new Promise((ok, no) => {
    const r = studyDB
      .transaction("settings")
      .objectStore("settings")
      .get(ECO_STATE);
    r.onsuccess = () =>
      ok(
        r.result || {
          device: null,
          cursor: 0,
          remote: {},
          shadow: {},
          pending: [],
          assets: false,
        },
      );
    r.onerror = () => no(r.error);
  });
}
export function saveEco(state) {
  return new Promise((ok, no) => {
    const t = studyDB.transaction("settings", "readwrite");
    t.objectStore("settings").put(state, ECO_STATE);
    t.oncomplete = ok;
    t.onabort = () => no(t.error);
  });
}
export async function ecoRequest(path, data, token) {
  const response = await fetch("/eco/api/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: data && JSON.stringify(data),
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(20000),
  });
  let value;
  try {
    value = await response.json();
  } catch {
    throw Error("Serviço de conexão indisponível.");
  }
  if (!response.ok) {
    const e = Error(value.error || "Serviço de conexão indisponível.");
    e.status = response.status;
    throw e;
  }
  return value;
}
export function createEcoEngine(
  records,
  revisions,
  onState,
  onLibrary,
  enabled = true,
) {
  let busy = false,
    timer,
    stopped = false;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(sync, 500);
  };
  const wire = (s) => {
    const data = collect(records.snapshot(), s.assets);
    if (!s.assets)
      for (const [k, v] of Object.entries(s.shadow))
        if (k.startsWith("asset:")) data[k] = v;
    return data;
  };
  const durable = () =>
    new Promise((ok, no) => {
      const tx = studyDB.transaction("records");
      tx.oncomplete = ok;
      tx.onabort = () => no(tx.error || Error("Gravação local indisponível."));
    });
  async function exchange() {
    if (stopped) return;
    let s = await readEco();
    if (!s.device) return;
    const token = s.device.token;
    const network = await ecoRequest("status", null, token);
    if (network.status !== "active") {
      s.device.status = network.status;
      await saveEco(s);
      onState({
        message:
          network.status === "pending"
            ? "Aguardando aprovação no dispositivo principal."
            : "Acesso revogado. Sua biblioteca permanece neste dispositivo.",
        network,
        state: s,
      });
      return;
    }
    s.device.status = "active";
    if (!s.pending.length) {
      await durable();
      const local = wire(s);
      for (const key of new Set([
        ...Object.keys(s.shadow),
        ...Object.keys(local),
      ])) {
        if ((s.shadow[key] ?? null) !== (local[key] ?? null))
          s.pending.push({
            id: crypto.randomUUID(),
            key,
            base: s.shadow[key] ?? null,
            value: local[key] ?? null,
          });
      }
      if (s.pending.length) await saveEco(s);
    }
    for (const op of [...s.pending]) {
      const answer = await ecoRequest("changes", op, token);
      if (answer.ack !== op.id) throw Error("Confirmação de envio inválida.");
      if (answer.conflict)
        s.conflict = JSON.stringify({ ...records.snapshot(), schema: "1" });
      if (op.value === null) delete s.shadow[op.key];
      else s.shadow[op.key] = op.value;
      s.pending = s.pending.filter((x) => x.id !== op.id);
      await saveEco(s);
    }
    // Pull the journal into a temporary copy. Cursor and records are committed together below.
    const remote = { ...s.remote };
    let cursor = s.cursor,
      batches = 0,
      more;
    do {
      const answer = await ecoRequest("changes?after=" + cursor, null, token);
      if (!Array.isArray(answer.events)) throw Error("Resposta inválida.");
      for (const item of answer.events) {
        if (!Number.isSafeInteger(item.seq) || item.seq <= cursor)
          throw Error("Ordem de sincronização inválida.");
        if (item.value === null) delete remote[item.key];
        else remote[item.key] = item.value;
        cursor = item.seq;
      }
      more = answer.more;
      if (++batches > 100)
        throw Error("Muitas alterações. Sincronize novamente para continuar.");
    } while (more);
    await durable();
    const stamp = { ...revisions },
      local = wire(s),
      merged = {};
    let conflict = false;
    for (const key of new Set([
      ...Object.keys(s.shadow),
      ...Object.keys(local),
      ...Object.keys(remote),
    ])) {
      const result = mergeRecord(
        key,
        s.shadow[key] ?? null,
        local[key] ?? null,
        remote[key] ?? null,
      );
      if (result.value !== null) merged[key] = result.value;
      conflict ||= result.conflict;
    }
    const checked = materialize(merged, records.snapshot());
    if (conflict)
      s.conflict = JSON.stringify({ ...records.snapshot(), schema: "1" });
    s.shadow = { ...remote };
    s.remote = remote;
    s.cursor = cursor;
    const changes = {};
    for (const key of new Set([
      ...records.keys().filter(shared),
      ...Object.keys(checked).filter(shared),
    ]))
      if (records.getItem(key) !== (checked[key] ?? null))
        changes[key] = checked[key] ?? null;
    const applied = await records.applySync(changes, stamp, ECO_STATE, s);
    if (!applied) {
      schedule();
      return;
    }
    if (changes.readtrack_v1 !== undefined && records.getItem("readtrack_v1"))
      onLibrary(JSON.parse(records.getItem("readtrack_v1")));
    const pending =
      Object.keys(merged).some((k) => merged[k] !== remote[k]) ||
      Object.keys(remote).some((k) => !(k in merged));
    if (pending) schedule();
    onState({
      message: pending
        ? "Enviando alterações…"
        : network.peers.filter((p) => p.status === "active").length > 1
          ? "Sincronizado com os dispositivos vinculados."
          : "Pronto para conectar outro dispositivo.",
      network,
      state: s,
      lastSync: Date.now(),
    });
  }
  async function sync() {
    if (stopped || busy) return;
    const state = await readEco();
    if (!state.device) return;
    if (!navigator.onLine) {
      onState({
        message: "Offline · alterações guardadas neste dispositivo.",
        state,
      });
      return;
    }
    busy = true;
    onState({ message: "Sincronizando…", state });
    try {
      if (navigator.locks)
        await navigator.locks.request("readtrack-eco-sync", exchange);
      else await exchange();
    } catch (error) {
      onState({
        message:
          (error?.message || "Falha ao gravar o recebimento.") +
          " As alterações locais foram preservadas.",
        state: await readEco(),
        error,
      });
    } finally {
      busy = false;
    }
  }
  const interval = enabled
    ? setInterval(() => {
        if (!document.hidden || window.readtrackDesktop) sync();
      }, 4000)
    : null;
  if (enabled) {
    addEventListener("studychange", schedule);
    addEventListener("online", schedule);
    addEventListener("offline", schedule);
    addEventListener("focus", schedule);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) schedule();
    });
  }
  return {
    sync,
    schedule,
    async edit(change) {
      const run = async () => {
        const s = await readEco();
        const next = change(s) || s;
        await saveEco(next);
        return next;
      };
      if (navigator.locks)
        return navigator.locks.request("readtrack-eco-sync", run);
      while (busy) await new Promise((ok) => setTimeout(ok, 25));
      return run();
    },
    stop() {
      stopped = true;
      clearInterval(interval);
      clearTimeout(timer);
    },
  };
}
