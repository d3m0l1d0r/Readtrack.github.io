interface RecordCache {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  setItemAsync(key: string, value: string): Promise<void>;
  keys(): string[];
  snapshot(): Record<string, string>;
  applySync(
    changes: Record<string, string | null>,
    expected: Record<string, number>,
    key: string,
    value: unknown,
  ): Promise<boolean>;
}
declare global {
  interface Window {
    studyDB: IDBDatabase;
    records: RecordCache;
  }
}
export {};
async function boot() {
  const account = JSON.parse(localStorage.getItem("rt.account") || "null");
  if (account) {
    if (!/^[a-f0-9-]{36}$/.test(account.id)) throw Error("Conta inválida");
  }
  if (navigator.locks)
    await new Promise<void>((ok, no) => {
      navigator.locks.request(
        "rt:" + (account?.id || "guest"),
        { ifAvailable: true },
        (lock) => {
          if (!lock) {
            no(Error("A biblioteca já está aberta em outra aba."));
            return;
          }
          ok();
          return new Promise<void>((release) =>
            addEventListener("pagehide", () => release(), { once: true }),
          );
        },
      );
    });
  addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  addEventListener("storage", (e) => {
    if (e.key === "rt.account") location.reload();
  });
  navigator.storage?.persist?.().catch(() => {});
  const db = await new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open(account ? "rt-" + account.id : "knowledge-os", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("records");
      r.result.createObjectStore("settings");
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const cache: Record<string, string> = Object.create(null);
  const tx = db.transaction("records"),
    s = tx.objectStore("records");
  await new Promise<void>((resolve, reject) => {
    const r = s.openCursor();
    r.onerror = () => reject(r.error);
    r.onsuccess = () => {
      const c = r.result;
      if (c) {
        cache[String(c.key)] = c.value;
        c.continue();
      } else resolve();
    };
  });
  const confirmed: Record<string, string> = Object.assign(
    Object.create(null),
    cache,
  );
  const revisions: Record<string, number> = Object.create(null);
  function persist(k: string, v: string | null): Promise<void> {
    const revision = (revisions[k] || 0) + 1;
    revisions[k] = revision;
    return new Promise((resolve, reject) => {
      const t = db.transaction("records", "readwrite");
      const store = t.objectStore("records");
      if (v === null) {
        delete cache[k];
        store.delete(k);
      } else {
        cache[k] = v;
        store.put(v, k);
      }
      t.oncomplete = () => {
        if (v === null) delete confirmed[k];
        else confirmed[k] = v;
        dispatchEvent(new Event("studychange"));
        resolve();
      };
      t.onabort = () => {
        if (revisions[k] === revision) {
          if (confirmed[k] === undefined) delete cache[k];
          else cache[k] = confirmed[k];
        }
        reject(t.error || Error("Falha ao gravar no IndexedDB."));
      };
    });
  }
  function write(k: string, v: string | null) {
    persist(k, v).catch(() =>
      alert(
        "Não foi possível salvar. Verifique o espaço disponível e exporte um backup.",
      ),
    );
  }
  window.studyDB = db;
  window.records = Object.assign(Object.create(null), {
    getItem: (k: string) => cache[k] ?? null,
    setItem: write,
    setItemAsync: persist,
    removeItem: (k: string) => write(k, null),
    keys: () => Object.keys(cache),
    snapshot: () => ({ ...cache }),
    applySync: (
      changes: Record<string, string | null>,
      expected: Record<string, number>,
      key: string,
      value: unknown,
    ): Promise<boolean> => {
      if (JSON.stringify(expected) !== JSON.stringify(revisions))
        return Promise.resolve(false);
      return new Promise((resolve, reject) => {
        const t = db.transaction(["records", "settings"], "readwrite"),
          store = t.objectStore("records");
        for (const [k, v] of Object.entries(changes)) {
          if (v === null) store.delete(k);
          else store.put(v, k);
        }
        t.objectStore("settings").put(value, key);
        t.oncomplete = () => {
          for (const [k, v] of Object.entries(changes)) {
            if (v === null) delete confirmed[k];
            else confirmed[k] = v;
            if (expected[k] !== revisions[k]) continue;
            if (v === null) delete cache[k];
            else cache[k] = v;
            revisions[k] = (revisions[k] || 0) + 1;
          }
          if (Object.keys(changes).length) {
            dispatchEvent(
              new CustomEvent("readtrack-sync", {
                detail: Object.keys(changes),
              }),
            );
            dispatchEvent(new Event("studychange"));
          }
          resolve(true);
        };
        t.onabort = () =>
          reject(
            t.error || Error("Não foi possível concluir o recebimento local."),
          );
      });
    },
  });
  if (!cache["schema"]) {
    if (!account)
      for (const k of Object.keys(localStorage))
        if (/^(knowledge-os\.|readtrack_)/.test(k))
          write(k, localStorage.getItem(k));
    write("schema", "1");
  }

  await import("./app.js");
  const { setupEco } = await import("./eco-ui.js");
  await setupEco(window.records, revisions);
  const { setupSync } = await import("./sync.js");
  await setupSync(account, cache, revisions);
}
boot().catch((e) => {
  document.querySelector("#startup")?.remove();
  document.querySelector("#reader")!.textContent =
    "Não foi possível iniciar o armazenamento local: " + e.message;
});
