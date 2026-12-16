import { shared, reconcile } from "./merge.mjs";
import { validateBackup } from "./validation.js";
import { download } from "./backup.js";
import { trackerReady } from "./options.js";
const pick = (cache) =>
  Object.fromEntries(Object.entries(cache).filter(([k]) => shared(k)));
const request = async (path, method = "GET", body) => {
  const res = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45000),
    cache: "no-store",
  });
  if (!res.ok) throw Error(String(res.status));
  return res.status === 204 ? null : res.json();
};
const read = (key) =>
  new Promise((ok, no) => {
    const r = studyDB.transaction("settings").objectStore("settings").get(key);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
const commit = (fn) =>
  new Promise((ok, no) => {
    const t = studyDB.transaction(["settings", "records"], "readwrite");
    t.oncomplete = ok;
    t.onabort = () => no(t.error);
    fn(t.objectStore("settings"), t.objectStore("records"));
  });
export async function setupSync(account, cache, revisions) {
  await trackerReady;
  const {readEco}=await import("./eco-engine.js");
  if((await readEco()).device)return;
  const frame = document.querySelector("#rt-frame"),
    doc = frame.contentDocument;
  if (!account) {
    if (location.protocol === "readtrack:" || location.hostname.endsWith(".github.io")) return;
    try {
      if (!(await request("status")).readtrack) return;
    } catch {
      return;
    }
  }
  navigator.serviceWorker?.register("/sw.js").catch(() => {});
  let status = "",
    busy = false,
    again = false,
    timer,
    events,
    expired = false;
  const api = account?.id + "/";
  const say = (s) => {
    status = s;
    const el = doc.querySelector("#sync output");
    if (el) el.textContent = s;
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(sync, 700);
  };
  async function sync() {
    if (!account || expired) return;
    if (busy) {
      again = true;
      return;
    }
    if (!navigator.onLine)
      return say("Offline · alterações guardadas neste dispositivo");
    busy = true;
    try {
      const base = (await read("base")) || { rev: 0, data: {} };
      const remote = (await request(api + "data?rev=" + base.rev)) || base;
      // Wait for pending writes and retry if another edit arrived during the read.
      const stamp = JSON.stringify(revisions);
      await new Promise((ok, no) => {
        const tx = studyDB.transaction("records");
        tx.oncomplete = ok;
        tx.onabort = () => no(tx.error);
      });
      if (stamp !== JSON.stringify(revisions)) {
        again = true;
        return;
      }
      const local = pick(cache);
      if (
        remote === base &&
        Object.keys(local).length === Object.keys(base.data).length &&
        Object.keys(local).every((k) => local[k] === base.data[k])
      ) {
        say("Sincronizado");
        return;
      }
      validateBackup({ ...remote.data, schema: "1" });
      const { data, conflict } = reconcile(base.data, local, remote.data);
      const checked = validateBackup({ ...data, schema: "1" });
      const changed =
        Object.keys(data).length !== Object.keys(local).length ||
        Object.keys(data).some((k) => data[k] !== local[k]);
      if (changed) {
        await commit((s, r) => {
          if (conflict)
            s.put(JSON.stringify({ ...local, schema: "1" }), "conflict");
          s.put(remote, "base");
          for (const k of Object.keys(local)) if (!(k in data)) r.delete(k);
          for (const [k, v] of Object.entries(data)) r.put(v, k);
        });
        const before = JSON.parse(stamp);
        for (const k of new Set([
          ...Object.keys(local),
          ...Object.keys(data),
        ])) {
          if (before[k] !== revisions[k]) continue;
          if (k in data) cache[k] = data[k];
          else delete cache[k];
        }
        if (
          before.readtrack_v1 === revisions.readtrack_v1 &&
          checked.readtrack_v1 !== undefined &&
          local.readtrack_v1 !== data.readtrack_v1
        )
          frame.contentWindow.pdfReader.receiveSync(
            JSON.parse(checked.readtrack_v1),
          );
        dispatchEvent(new Event("studychange"));
      }
      if (
        Object.keys(data).length !== Object.keys(remote.data).length ||
        Object.keys(data).some((k) => data[k] !== remote.data[k])
      ) {
        const { rev } = await request(api + "data", "PUT", {
          rev: remote.rev,
          data,
        });
        await commit((s) => s.put({ rev, data }, "base"));
      } else if (!changed && base.rev !== remote.rev)
        await commit((s) => s.put(remote, "base"));
      say("Sincronizado");
      const backup = doc.querySelector("#sync [data-conflict]");
      if (backup) backup.hidden = !(await read("conflict"));
    } catch (e) {
      if (e.message === "409") again = true;
      if (e.message === "401") {
        expired = true;
        events?.close();
        draw();
      }
      say(
        expired
          ? "Sessão expirada. Entre novamente."
          : e.message === "413"
            ? "Biblioteca acima de 24 MiB. Alterações locais pendentes."
            : "Alterações locais pendentes · nova tentativa automática",
      );
    } finally {
      busy = false;
      if (again) {
        again = false;
        schedule();
      }
    }
  }
  function draw() {
    const el = doc.querySelector("#sync");
    if (!el) return;
    el.hidden = false;
    el.innerHTML =
      '<div class="settings-heading"><h2>Conta e sincronização</h2><p></p></div><div class="settings-card" style="display:grid;gap:12px;padding:16px"><output role="status"></output></div>';
    el.querySelector("p").textContent = account
      ? account.login
      : "Biblioteca local · conta opcional";
    const box = el.lastElementChild;
    say(status);
    if (!account || expired) {
      box.insertAdjacentHTML(
        "beforeend",
        `<form style="display:grid;gap:12px"><label>Usuário <input name="login" required pattern="[a-z0-9_.\\-]{4,48}" placeholder="4 a 48 caracteres" autocomplete="username"></label><label>Senha <input type="password" name="password" required minlength="12" maxlength="256" placeholder="Mínimo de 12 caracteres" autocomplete="current-password"></label><small>Use letras minúsculas, números, ponto, hífen ou sublinhado. Guarde a senha. Ainda não há recuperação.</small><div class="row"><button>Entrar</button><button value="register">Criar conta</button></div></form>`,
      );
      const f = box.querySelector("form");
      f.onsubmit = async (e) => {
        e.preventDefault();
        const register = e.submitter?.value === "register";
        if (busy) return;
        busy = true;
        try {
          const result = await request(
            register ? "register" : "login",
            "POST",
            Object.fromEntries(new FormData(f)),
          );
          localStorage.setItem("rt.account", JSON.stringify(result));
          location.reload();
        } catch (e) {
          say(
            e.message === "409"
              ? "Nome em uso."
              : e.message === "429"
                ? "Aguarde alguns minutos."
                : "Confira o usuário, a senha e a conexão.",
          );
        } finally {
          busy = false;
        }
      };
    }
    if (!account) return;
    box.insertAdjacentHTML(
      "beforeend",
      '<div class="row"><button data-now>Sincronizar agora</button><button data-copy>Importar biblioteca local</button><button data-conflict hidden>Baixar cópia anterior ao conflito</button><button data-out>Sair</button></div><small>Os dados desta conta, inclusive PDFs, são enviados ao servidor. Ao sair, a cópia offline permanece neste perfil.</small>',
    );
    box.querySelector("[data-now]").onclick = sync;
    box.querySelector("[data-out]").onclick = async () => {
      try {
        await request(api + "logout", "POST", {});
      } catch (e) {
        if (e.message !== "401")
          return say("Conecte-se para encerrar a sessão.");
      }
      localStorage.removeItem("rt.account");
      location.reload();
    };
    const backup = box.querySelector("[data-conflict]");
    read("conflict").then((v) => (backup.hidden = !v));
    backup.onclick = async () =>
      download("conflito.json", await read("conflict"), "application/json");
    box.querySelector("[data-copy]").onclick = async () => {
      if (
        busy ||
        expired ||
        !confirm(
          "Copiar livros, PDFs, notas e histórico deste navegador para a conta e enviar ao servidor?",
        )
      )
        return;
      busy = true;
      try {
        const db = await new Promise((ok, no) => {
          const r = indexedDB.open("knowledge-os");
          r.onsuccess = () => ok(r.result);
          r.onerror = no;
        });
        const guest = {};
        await new Promise((ok, no) => {
          const r = db
            .transaction("records")
            .objectStore("records")
            .openCursor();
          r.onerror = no;
          r.onsuccess = () => {
            const c = r.result;
            if (!c) return ok();
            if (shared(c.key)) guest[c.key] = c.value;
            c.continue();
          };
        });
        db.close();
        const { data } = reconcile({}, guest, pick(cache));
        validateBackup({ ...data, schema: "1" });
        await commit((s, r) => {
          for (const [k, v] of Object.entries(data)) r.put(v, k);
        });
        location.reload();
      } catch {
        say("Falha na importação. Confira o espaço disponível.");
      } finally {
        busy = false;
      }
    };
  }
  doc.addEventListener("readtrack:render", draw);
  draw();
  if (!account) return;
  events = new EventSource("/api/" + api + "events");
  events.onmessage = schedule;
  events.onopen = schedule;
  addEventListener("studychange", schedule);
  addEventListener("online", sync);
  addEventListener("offline", schedule);
  addEventListener("focus", schedule);
  setInterval(sync, 60000);
  sync();
}
