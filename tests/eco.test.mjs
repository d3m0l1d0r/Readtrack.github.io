import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { ecoRouter } from "../server/eco.mjs";
import { collect, materialize, mergeRecord } from "../src/eco-model.mjs";
const lib = (goals) =>
  JSON.stringify({ books: [], articles: [], sessions: [], goals, set: {} });
const goal = (id) => ({
  id,
  type: "pagesDay",
  target: 25,
  name: "",
  deadline: "",
  manual: false,
});
test("Eco preserves independent offline edits, explicit deletion and a recoverable conflict", () => {
  const base = lib([goal("a")]);
  const l = lib([goal("a"), goal("b")]),
    r = lib([goal("a"), goal("c")]);
  const merged = mergeRecord("readtrack_v1", base, l, r);
  assert.equal(merged.conflict, false);
  assert.equal(JSON.parse(merged.value).goals.length, 3);
  assert.equal(mergeRecord("bookmarks.a", "[1]", "[1]", null).value, null);
  assert.equal(mergeRecord("bookmarks.a", "[1]", "[2]", "[3]").conflict, false);
  assert.equal(
    mergeRecord("offset.a", '{"page":1}', '{"page":2}', '{"page":3}').conflict,
    true,
  );
});
test("Echo optional attachments are separate and metadata updates preserve the local PDF", () => {
  const source = {
    readtrack_v1: JSON.stringify({
      books: [
        {
          id: "book",
          title: "Book",
          pdfKey: "pdf",
          pdfData: "JVBERg==",
          cover: "",
        },
      ],
      sessions: [],
      goals: [],
    }),
  };
  const wire = collect(source);
  assert(!wire.readtrack_v1.includes("JVBERg"));
  assert(collect(source, true)["asset:book"]);
  const materialized = materialize(wire, source);
  assert(JSON.parse(materialized.readtrack_v1).books[0].pdfData === "JVBERg==");
  assert.throws(() => mergeRecord("schema", null, "1", null));
});
test("Eco QR authorization, expiry, isolation, idempotency and revocation", async () => {
  const db = new DatabaseSync(":memory:"),
    app = express();
  const server = app.listen(0, "127.0.0.1");
  await new Promise((ok) => server.once("listening", ok));
  const origin = "http://127.0.0.1:" + server.address().port;
  app.use("/eco/api", ecoRouter(db, origin));
  async function api(route, body, token, extra = {}) {
    const r = await fetch(origin + "/eco/api/" + route, {
      method: body ? "POST" : "GET",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...extra,
      },
      body: body && JSON.stringify(body),
    });
    return { status: r.status, data: await r.json().catch(() => null) };
  }
  try {
    const owner = (await api("groups", { label: "PC" })).data,
      other = (await api("groups", { label: "Other" })).data;
    assert.equal((await api("status", null, owner.id)).status, 401);
    const expired = (await api("invite", {}, owner.token)).data;
    db.exec("UPDATE eco_invites SET expires=0");
    assert.equal(
      (await api("join", { label: "Phone", code: expired.code })).status,
      410,
    );
    const invite = (await api("invite", {}, owner.token)).data;
    const peer = (await api("join", { label: "Phone", code: invite.code }))
      .data;
    assert.equal(
      (await api("join", { label: "Replay", code: invite.code })).status,
      410,
    );
    assert.equal((await api("changes", null, peer.token)).status, 403);
    assert.equal(
      (await api("approve", { id: peer.id }, other.token)).status,
      409,
    );
    assert.equal(
      (await api("approve", { id: peer.id }, owner.token)).status,
      200,
    );
    assert.equal((await api("invite", {}, peer.token)).status, 403);
    const op = {
      id: randomUUID(),
      key: "readtrack_v1",
      base: null,
      value: lib([goal("a")]),
    };
    assert.equal(
      (await api("changes", op, peer.token, { Origin: "https://other.test" }))
        .status,
      403,
    );
    assert.equal((await api("changes", op, peer.token)).data.ack, op.id);
    assert.equal((await api("changes", op, peer.token)).data.ack, op.id);
    assert.equal(
      (await api("changes", { ...op, value: lib([]) }, peer.token)).status,
      409,
    );
    assert.equal(
      (await api("changes", null, owner.token)).data.events.length,
      1,
    );
    assert.equal(
      (await api("changes", null, other.token)).data.events.length,
      0,
    );
    db.prepare("UPDATE eco_usage SET size=? WHERE grp=?").run(
      100 * 1024 * 1024,
      owner.group,
    );
    const full = {
      id: randomUUID(),
      key: "bookmarks.quota",
      base: null,
      value: "[1]",
    };
    assert.equal((await api("changes", full, peer.token)).status, 507);
    assert.equal(
      db.prepare("SELECT COUNT(*) AS n FROM eco_ops WHERE id=?").get(full.id).n,
      0,
    );
    db.prepare("UPDATE eco_usage SET size=0 WHERE grp=?").run(owner.group);
    assert.equal((await api("changes", full, peer.token)).status, 200);
    assert.equal(
      (await api("block", { id: peer.id }, owner.token)).status,
      200,
    );
    assert.equal(
      (await api("changes", { ...op, id: randomUUID() }, peer.token)).status,
      403,
    );
    assert.equal((await api("changes", null, peer.token)).status, 403);
    assert.equal(
      (await api("status", null, peer.token)).data.status,
      "blocked",
    );
  } finally {
    await new Promise((ok) => server.close(ok));
    db.close();
  }
});
