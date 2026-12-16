import { Router, json } from "express";
import { rateLimit } from "express-rate-limit";
import { randomBytes, createHash } from "node:crypto";
import { checkRecord, mergeRecord } from "../src/eco-model.mjs";
const hash = (t) => createHash("sha256").update(t).digest("hex");
const secret = () => randomBytes(32).toString("base64url");
export function ecoRouter(db, origin) {
  db.exec(`CREATE TABLE IF NOT EXISTS eco_devices(id TEXT PRIMARY KEY,label TEXT,grp TEXT,token TEXT UNIQUE,status TEXT,owner INTEGER);
 CREATE TABLE IF NOT EXISTS eco_invites(token TEXT PRIMARY KEY,grp TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS eco_records(grp TEXT,key TEXT,value TEXT,PRIMARY KEY(grp,key));
 CREATE TABLE IF NOT EXISTS eco_events(seq INTEGER PRIMARY KEY AUTOINCREMENT,grp TEXT,key TEXT,value TEXT);
 CREATE INDEX IF NOT EXISTS eco_events_group ON eco_events(grp,seq);
 CREATE TABLE IF NOT EXISTS eco_usage(grp TEXT PRIMARY KEY,size INTEGER,journal INTEGER);
 CREATE TABLE IF NOT EXISTS eco_ops(sender TEXT,id TEXT,hash TEXT,conflict INTEGER,PRIMARY KEY(sender,id));`);
  const router = Router(),
    now = () => Math.floor(Date.now() / 1000);
  const fail = (res, status, message) =>
    res.status(status).json({ error: message });
  router.use((req, res, next) => {
    res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    if (req.get("host") !== new URL(origin).host)
      return fail(res, 403, "Origem inválida.");
    if (req.method !== "GET" && req.get("origin") !== origin)
      return fail(res, 403, "Origem inválida.");
    if (req.method !== "GET" && !req.is("application/json"))
      return fail(res, 415, "Envie JSON.");
    next();
  });
  router.get("/config", (_, res) =>
    res.json({
      eco: 1,
      origin,
      expiresIn: 300,
      maxRecordBytes: 10 * 1024 * 1024,
    }),
  );
  router.use(
    ["/groups", "/join"],
    rateLimit({
      windowMs: 600000,
      limit: 20,
      message: { error: "Muitas tentativas. Aguarde alguns minutos." },
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );
  router.use(json({ limit: "24mb" }));
  const label = (req) =>
    typeof req.body?.label === "string" &&
    req.body.label.trim().length >= 1 &&
    req.body.label.trim().length <= 40
      ? req.body.label.trim()
      : null;
  function device(name, grp, status, owner) {
    const token = secret(),
      id = randomBytes(8).toString("hex");
    db.prepare("INSERT INTO eco_devices VALUES(?,?,?,?,?,?)").run(
      id,
      name,
      grp,
      hash(token),
      status,
      Number(owner),
    );
    return { id, label: name, group: grp, token, status, owner };
  }
  router.post("/groups", (req, res) => {
    const name = label(req);
    if (!name) return fail(res, 400, "Informe um nome de até 40 caracteres.");
    res.json(device(name, randomBytes(16).toString("hex"), "active", true));
  });
  router.post("/join", (req, res) => {
    const name = label(req),
      code = req.body?.code;
    if (!name || typeof code !== "string" || !/^[-\w]{43}$/.test(code))
      return fail(res, 400, "Nome ou convite inválido.");
    db.exec("BEGIN IMMEDIATE");
    try {
      const invite = db
        .prepare("SELECT grp FROM eco_invites WHERE token=? AND expires>?")
        .get(hash(code), now());
      if (!invite) {
        db.exec("ROLLBACK");
        return fail(res, 410, "Convite expirado ou já utilizado. Gere outro.");
      }
      const count = db
        .prepare(
          "SELECT COUNT(*) AS n FROM eco_devices WHERE grp=? AND status!='blocked'",
        )
        .get(invite.grp).n;
      if (count >= 10) {
        db.exec("ROLLBACK");
        return fail(
          res,
          409,
          "Este grupo já tem dez dispositivos. Revogue um para continuar.",
        );
      }
      db.prepare("DELETE FROM eco_invites WHERE token=?").run(hash(code));
      const result = device(name, invite.grp, "pending", false);
      db.exec("COMMIT");
      res.json(result);
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  });
  router.use((req, res, next) => {
    const auth = req.get("authorization") || "";
    const actor =
      auth.startsWith("Bearer ") && auth.length < 150
        ? db
            .prepare("SELECT * FROM eco_devices WHERE token=?")
            .get(hash(auth.slice(7)))
        : null;
    if (!actor) return fail(res, 401, "Dispositivo não reconhecido.");
    req.eco = actor;
    next();
  });
  router.get("/status", (req, res) => {
    const a = req.eco;
    const peers =
      a.status === "active"
        ? db
            .prepare(
              "SELECT id,label,status,owner FROM eco_devices WHERE grp=? AND status!='blocked' AND (status='active' OR ?=1) ORDER BY owner DESC,id",
            )
            .all(a.grp, a.owner)
        : [];
    res.json({ status: a.status, peers });
  });
  router.post("/leave", (req, res) => {
    if (req.eco.owner)
      return fail(
        res,
        403,
        "O dispositivo principal não pode abandonar o grupo por esta rota.",
      );
    db.prepare("UPDATE eco_devices SET status='blocked' WHERE id=?").run(
      req.eco.id,
    );
    res.json({ ok: true });
  });
  router.use((req, res, next) =>
    req.eco.status === "active"
      ? next()
      : fail(res, 403, "Dispositivo pendente ou revogado."),
  );
  router.use(
    ["/invite", "/approve", "/block"],
    rateLimit({
      windowMs: 600000,
      limit: 60,
      keyGenerator: (req) => req.eco.id,
      validate: { keyGeneratorIpFallback: false },
    }),
  );
  router.post("/invite", (req, res) => {
    const a = req.eco;
    if (!a.owner)
      return fail(res, 403, "Somente o dispositivo principal pode convidar.");
    db.prepare("DELETE FROM eco_invites WHERE expires<=? OR grp=?").run(
      now(),
      a.grp,
    );
    const code = secret(),
      expires = now() + 300;
    db.prepare("INSERT INTO eco_invites VALUES(?,?,?)").run(
      hash(code),
      a.grp,
      expires,
    );
    res.json({ code, expires, origin, serverTime: now() });
  });
  for (const [route, status] of [
    ["approve", "active"],
    ["block", "blocked"],
  ])
    router.post("/" + route, (req, res) => {
      const a = req.eco;
      if (!a.owner)
        return fail(
          res,
          403,
          "Somente o dispositivo principal pode autorizar.",
        );
      if (typeof req.body?.id !== "string")
        return fail(res, 400, "Dispositivo inválido.");
      const changed = db
        .prepare(
          `UPDATE eco_devices SET status=? WHERE id=? AND grp=? AND owner=0 AND status${route === "approve" ? "='pending'" : "!='blocked'"}`,
        )
        .run(status, req.body.id, a.grp).changes;
      if (!changed)
        return fail(
          res,
          409,
          "O estado do dispositivo mudou. Atualize a lista.",
        );
      res.json({ ok: true });
    });
  router.use(
    "/changes",
    rateLimit({
      windowMs: 60000,
      limit: 240,
      keyGenerator: (req) => req.eco.id,
      validate: { keyGeneratorIpFallback: false },
      message: {
        error:
          "Muitas alterações. A sincronização será retomada automaticamente.",
      },
    }),
  );
  router.post("/changes", (req, res) => {
    const a = req.eco,
      { id, key, base, value } = req.body || {};
    if (
      typeof id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
    )
      return fail(res, 400, "Operação inválida.");
    try {
      checkRecord(key, base);
      checkRecord(key, value);
    } catch (e) {
      return fail(res, 400, e.message);
    }
    const digest = hash(JSON.stringify({ key, base, value }));
    const previous = db
      .prepare("SELECT hash,conflict FROM eco_ops WHERE sender=? AND id=?")
      .get(a.id, id);
    if (previous)
      return previous.hash === digest
        ? res.json({ ack: id, conflict: !!previous.conflict })
        : fail(res, 409, "Operação reutilizada com outro conteúdo.");
    db.exec("BEGIN IMMEDIATE");
    try {
      const remote =
        db
          .prepare("SELECT value FROM eco_records WHERE grp=? AND key=?")
          .get(a.grp, key)?.value ?? null;
      const result = mergeRecord(key, base, value, remote);
      let usage = db
        .prepare("SELECT size,journal FROM eco_usage WHERE grp=?")
        .get(a.grp);
      if (!usage) {
        const size = db
          .prepare(
            "SELECT COALESCE(SUM(length(CAST(value AS BLOB))),0) AS n FROM eco_records WHERE grp=?",
          )
          .get(a.grp).n;
        const journal = db
          .prepare(
            "SELECT COALESCE(SUM(length(CAST(value AS BLOB))),0) AS n FROM eco_events WHERE grp=?",
          )
          .get(a.grp).n;
        usage = { size, journal };
        db.prepare("INSERT INTO eco_usage VALUES(?,?,?)").run(
          a.grp,
          size,
          journal,
        );
      }
      const total = usage.size,
        log = usage.journal;
      if (
        total -
          Buffer.byteLength(remote || "") +
          Buffer.byteLength(result.value || "") >
          100 * 1024 * 1024 ||
        log + Buffer.byteLength(result.value || "") > 200 * 1024 * 1024
      ) {
        db.exec("ROLLBACK");
        return fail(
          res,
          507,
          "O grupo atingiu o limite de armazenamento. Exporte um backup e contate o responsável pelo serviço.",
        );
      }
      db.prepare("INSERT INTO eco_ops VALUES(?,?,?,?)").run(
        a.id,
        id,
        digest,
        Number(result.conflict),
      );
      if (result.value !== remote) {
        db.prepare(
          "UPDATE eco_usage SET size=size+?,journal=journal+? WHERE grp=?",
        ).run(
          Buffer.byteLength(result.value || "") -
            Buffer.byteLength(remote || ""),
          Buffer.byteLength(result.value || ""),
          a.grp,
        );
        db.prepare(
          "INSERT INTO eco_records VALUES(?,?,?) ON CONFLICT(grp,key) DO UPDATE SET value=excluded.value",
        ).run(a.grp, key, result.value);
        db.prepare("INSERT INTO eco_events(grp,key,value) VALUES(?,?,?)").run(
          a.grp,
          key,
          result.value,
        );
      }
      db.exec("COMMIT");
      res.json({ ack: id, conflict: result.conflict });
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  });
  router.get("/changes", (req, res) => {
    const after = Number(req.query.after || 0);
    if (!Number.isSafeInteger(after) || after < 0)
      return fail(res, 400, "Cursor inválido.");
    const rows = db
      .prepare(
        "SELECT seq,key,value FROM eco_events WHERE grp=? AND seq>? ORDER BY seq LIMIT 20",
      )
      .all(req.eco.grp, after);
    const events = [];
    let size = 0;
    for (const row of rows) {
      const n = Buffer.byteLength(row.value || "");
      if (events.length && size + n > 20 * 1024 * 1024) break;
      size += n;
      events.push(row);
    }
    res.json({
      events,
      more: events.length === 20 || events.length < rows.length,
    });
  });
  router.use((err, req, res, next) =>
    fail(
      res,
      err.status || 500,
      err.status === 413
        ? "Envio acima do limite."
        : "Não foi possível processar a solicitação.",
    ),
  );
  return router;
}
