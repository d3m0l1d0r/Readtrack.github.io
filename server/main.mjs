import express from "express";
import {ecoRouter} from "./eco.mjs";
import { rateLimit } from "express-rate-limit";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  randomUUID,
  createHash,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const origin = new URL(process.env.ORIGIN || "http://127.0.0.1:3400");
const secure = origin.protocol === "https:";
if (!secure && origin.hostname !== "127.0.0.1")
  throw Error("HTTPS obrigatório");
if (secure && !process.env.DB_PATH)
  throw Error("Defina DB_PATH em disco persistente");
process.umask(0o077);
const db = new DatabaseSync(process.env.DB_PATH || "../readtrack.sqlite");
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,login TEXT UNIQUE,salt TEXT,hash BLOB,rev INTEGER DEFAULT 0,data TEXT DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,owner TEXT,expiry INTEGER);
CREATE INDEX IF NOT EXISTS expires ON sessions(expiry);`);
const app = express();
app.disable("x-powered-by");
app.use("/eco/api",ecoRouter(db,origin.origin));
if (secure) app.set("trust proxy", "loopback");
const cookie = secure ? "__Host-rt" : "rt";
const digest = (t) => createHash("sha256").update(t).digest("hex");
const derive = (p, s) =>
  promisify(scrypt)(p, s, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2 });
const streams = new Set();
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (
    req.get("host") !== origin.host ||
    (req.method !== "GET" &&
      (req.get("origin") !== origin.origin || !req.is("application/json")))
  )
    return res.sendStatus(403);
  req.token = digest(
    req.headers.cookie
      ?.split("; ")
      .find((v) => v.startsWith(cookie + "="))
      ?.slice(cookie.length + 1) || "",
  );
  next();
});
app.get("/api/status", (_, res) => res.json({ readtrack: 1 }));
app.post(
  ["/api/login", "/api/register"],
  rateLimit({ windowMs: 600000, limit: 20 }),
  express.json({ limit: "2kb" }),
  async (req, res) => {
    const { login, password } = req.body;
    if (
      typeof login !== "string" ||
      !/^[-a-z0-9_.]{4,48}$/.test(login) ||
      typeof password !== "string" ||
      password.length < 12 ||
      password.length > 256
    )
      return res.sendStatus(400);
    let row = db
      .prepare("SELECT id,salt,hash FROM accounts WHERE login=?")
      .get(login);
    const salt = row?.salt || randomBytes(16).toString("hex");
    const hash = await derive(password, salt);
    if (req.path === "/api/register") {
      const id = randomUUID();
      if (
        !db
          .prepare(
            "INSERT OR IGNORE INTO accounts(id,login,salt,hash) VALUES(?,?,?,?)",
          )
          .run(id, login, salt, hash).changes
      )
        return res.sendStatus(409);
      row = { id };
    } else if (!row || !timingSafeEqual(hash, row.hash))
      return res.sendStatus(401);
    const token = randomBytes(32).toString("hex"),
      maxAge = 30 * 86400000;
    db.prepare("DELETE FROM sessions WHERE expiry<=? OR token=?").run(
      Date.now(),
      req.token,
    );
    db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
      digest(token),
      row.id,
      Date.now() + maxAge,
    );
    res.cookie(cookie, token, {
      httpOnly: true,
      secure,
      sameSite: "strict",
      maxAge,
      path: "/",
    });
    res.json({ id: row.id, login });
  },
);
app.use("/api/:id", (req, res, next) => {
  if (
    !db
      .prepare("SELECT 1 FROM sessions WHERE token=? AND owner=? AND expiry>?")
      .get(req.token, req.params.id, Date.now())
  )
    return res.sendStatus(401);
  next();
});
app.post("/api/:id/logout", (req, res) => {
  db.prepare("DELETE FROM sessions WHERE token=?").run(req.token);
  res
    .clearCookie(cookie, {
      path: "/",
      secure,
      httpOnly: true,
      sameSite: "strict",
    })
    .sendStatus(204);
});
app.get("/api/:id/events", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "X-Accel-Buffering": "no" });
  res.write(": ready\n\n");
  const stream = { id: req.params.id, res };
  streams.add(stream);
  const timer = setInterval(() => {
    if (
      !db
        .prepare("SELECT 1 FROM sessions WHERE token=? AND expiry>?")
        .get(req.token, Date.now())
    )
      return res.end();
    res.write(": ping\n\n");
  }, 20000);
  res.on("close", () => {
    clearInterval(timer);
    streams.delete(stream);
  });
});
app.get("/api/:id/data", (req, res) => {
  const { id } = req.params;
  const { rev } = db.prepare("SELECT rev FROM accounts WHERE id=?").get(id);
  if (String(rev) === req.query.rev) return res.sendStatus(204);
  res.json({
    rev,
    data: JSON.parse(
      db.prepare("SELECT data FROM accounts WHERE id=?").get(id).data,
    ),
  });
});
app.put("/api/:id/data", express.json({ limit: "24mb" }), (req, res) => {
  const { rev, data } = req.body;
  if (
    !Number.isSafeInteger(rev) ||
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    Object.values(data).some((v) => typeof v !== "string")
  )
    return res.sendStatus(400);
  if (
    !db
      .prepare("UPDATE accounts SET data=?,rev=rev+1 WHERE id=? AND rev=?")
      .run(JSON.stringify(data), req.params.id, rev).changes
  )
    return res.sendStatus(409);
  res.json({ rev: rev + 1 });
  for (const s of streams)
    if (s.id === req.params.id) s.res.write("data: change\n\n");
});
app.use("/api", (_, res) => res.sendStatus(404));
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
  });
  if (
    !/^\/(?:index\.html|leitura\.html|sobre\.html|contato\.html|privacidade\.html|termos\.html|demo\.html|[\w.-]+\.(?:txt|md)|assets\/[\w.-]+|sw\.js|worker\.min\.js|por\.traineddata\.gz|tesseract-core-lstm\.wasm\.js)?$/.test(
      req.path,
    )
  )
    return res.sendStatus(404);
  next();
}, express.static(root));
app.use((err, req, res, next) => res.sendStatus(err.status || 500));
app.listen(Number(process.env.PORT || 3400), "127.0.0.1");
