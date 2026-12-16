import express from "express";
import https from "node:https";
import { DatabaseSync } from "node:sqlite";
import { X509Certificate, createHash } from "node:crypto";
import selfsigned from "selfsigned";
import { ecoRouter } from "../server/eco.mjs";
export async function echoFixture() {
  const cert = await selfsigned.generate(
    [{ name: "commonName", value: "127.0.0.1" }],
    {
      keySize: 2048,
      extensions: [
        { name: "subjectAltName", altNames: [{ type: 7, ip: "127.0.0.1" }] },
      ],
    },
  );
  const app = express(),
    db = new DatabaseSync(":memory:");
  const server = https.createServer(
    { key: cert.private, cert: cert.cert },
    app,
  );
  server.listen(0, "127.0.0.1");
  await new Promise((ok) => server.once("listening", ok));
  const origin = "https://127.0.0.1:" + server.address().port;
  app.use("/eco/api", ecoRouter(db, origin));
  app.use(express.static(process.cwd()));
  return {
    origin,
    spki: createHash("sha256")
      .update(
        new X509Certificate(cert.cert).publicKey.export({
          format: "der",
          type: "spki",
        }),
      )
      .digest("base64"),
    certificate: cert.cert,
    fingerprint: new X509Certificate(cert.cert).fingerprint256,
    close: async () => {
      server.closeAllConnections();
      await new Promise((ok) => server.close(ok));
      db.close();
    },
  };
}
