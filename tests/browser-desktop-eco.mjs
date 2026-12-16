import { _electron as electron, chromium } from "playwright";
import { expect } from "playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { echoFixture } from "./eco-fixture.mjs";
const fixture = await echoFixture(),
  root = path.resolve("..", "qa", "desktop-eco-" + Date.now());
await fs.mkdir(root, { recursive: true });
await fs.writeFile(
  path.join(root, "desktop.json"),
  JSON.stringify({ echoServer: fixture.origin }),
);
let app, browser;
try {
  app = await electron.launch({
    executablePath:
      process.env.READTRACK_DESKTOP_BINARY ||
      path.resolve(
        "..",
        "desktop-build",
        "packages",
        "ReadTrack-linux-x64",
        "ReadTrack",
      ),
    env: { ...process.env, READTRACK_TEST_PROFILE: root },
    args: process.env.READTRACK_TEST_NO_SANDBOX
      ? ["--no-sandbox", "--disable-gpu"]
      : [],
  });
  // Trust only this ephemeral fixture certificate, only inside the test process.
  await app.evaluate(
    ({ session }, fingerprint) =>
      session.defaultSession.setCertificateVerifyProc((request, callback) =>
        callback(
          request.hostname === "127.0.0.1" &&
            request.certificate.data.replace(/\s/g, "") ===
              fingerprint.replace(/\s/g, "")
            ? 0
            : -3,
        ),
      ),
    fixture.certificate,
  );
  const page = await app.firstWindow();
  await page.reload();
  const f = page.frameLocator("#rt-frame");
  await f.locator("[data-tour=skip]").click();
  await f
    .locator("#nv [data-nav=set]")
    .first()
    .evaluate((e) => e.click());
  await f.locator("[data-eco-consent]").check();
  await expect(
    f.getByRole("button", { name: "Criar QR Code", exact: true }),
  ).toBeEnabled();
  await f.getByRole("button", { name: "Criar QR Code", exact: true }).click();
  await expect(f.locator(".eco-qr")).toBeVisible();
  const qr = await f.locator(".eco-qr").screenshot();
  const invite = await f.locator("[data-eco-invite]").inputValue();
  await f.locator(".eco-close").click();
  browser = await chromium.launch(
    process.platform === "linux"
      ? {
          executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
          args: [
            "--no-sandbox",
            "--ignore-certificate-errors-spki-list=" + fixture.spki,
          ],
        }
      : {
          headless: true,
          args: ["--ignore-certificate-errors-spki-list=" + fixture.spki],
        },
  );
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    ignoreHTTPSErrors: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  phone.on("pageerror", (e) => errors.push(e.message));
  await phone.goto(fixture.origin);
  const g = phone.frameLocator("#rt-frame");
  await g.locator("[data-tour=skip]").click();
  await phone.evaluate(() =>
    Promise.race([
      navigator.serviceWorker.ready.then(() => true),
      new Promise((_, no) =>
        setTimeout(() => no(Error("Service worker did not install")), 8000),
      ),
    ]),
  );
  await g
    .locator("#nv [data-nav=set]")
    .first()
    .evaluate((e) => e.click());
  await phone.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw Error("Permission denied");
    };
  });
  await g.getByRole("button", { name: "Ler QR Code", exact: true }).click();
  await g.getByRole("button", { name: "Usar câmera", exact: true }).click();
  await expect(g.locator(".eco-scanner")).toContainText(
    "Verifique a permissão",
  );
  await g.locator(".eco-close").click();
  // Exercise the video decoder using a synthetic camera stream of the real generated QR.
  await phone.evaluate(async (png) => {
    const image = new Image();
    image.src = "data:image/png;base64," + png;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    window.testCamera = canvas.captureStream(10);
    navigator.mediaDevices.getUserMedia = async () => window.testCamera;
  }, qr.toString("base64"));
  await g.getByRole("button", { name: "Ler QR Code", exact: true }).click();
  await g.getByRole("button", { name: "Usar câmera", exact: true }).click();
  await expect(g.locator("[data-eco-code]")).toHaveValue(
    invite.split("echo=")[1],
  );
  if (
    !(await phone.evaluate(() =>
      testCamera.getTracks().every((t) => t.readyState === "ended"),
    ))
  )
    throw Error("Camera was not released");
  await g.locator("[data-eco-name]").fill("Celular integrado");
  await g.locator("[data-eco-consent]").check();
  await g
    .getByRole("button", { name: "Solicitar conexão", exact: true })
    .click();
  const peer = f
    .locator(".eco-devices li")
    .filter({ hasText: "Celular integrado" });
  await expect(peer).toBeVisible({ timeout: 15000 });
  await peer.getByRole("button", { name: "Aprovar", exact: true }).click();
  await phone.waitForFunction(
    () =>
      new Promise((ok) => {
        const r = studyDB
          .transaction("settings")
          .objectStore("settings")
          .get("eco.readtrack.v1");
        r.onsuccess = () => ok(r.result?.device.status === "active");
      }),
    null,
    { timeout: 15000 },
  );
  const pdf = await PDFDocument.create();
  pdf.addPage();
  pdf.addPage();
  const pdfData = Buffer.from(await pdf.save()).toString("base64");
  await page.evaluate(async (pdfData) => {
    const data = {
      books: [
        {
          id: "pdfbook",
          title: "Leitura compartilhada",
          pdfKey: "study",
          pdfData,
          totalPages: 2,
          currentPage: 0,
        },
      ],
      articles: [],
      sessions: [],
      goals: [],
      set: {},
    };
    await records.setItemAsync("readtrack_v1", JSON.stringify(data));
    document
      .querySelector("#rt-frame")
      .contentWindow.pdfReader.receiveSync(data);
  }, pdfData);
  await phone.waitForFunction(
    () =>
      JSON.parse(records.getItem("readtrack_v1") || "{}").books?.[0]?.title ===
      "Leitura compartilhada",
    null,
    { timeout: 15000 },
  );
  if (
    await phone.evaluate(
      () => !!JSON.parse(records.getItem("readtrack_v1")).books[0].pdfData,
    )
  )
    throw Error("PDF sent without opt-in");
  await f.getByLabel("Compartilhar PDFs e capas", { exact: true }).check();
  await phone.waitForFunction(
    (pdfData) =>
      JSON.parse(records.getItem("readtrack_v1")).books[0].pdfData === pdfData,
    pdfData,
    { timeout: 15000 },
  );
  await page
    .locator("#file")
    .setInputFiles({
      name: "study.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(pdfData, "base64"),
    });
  await expect(page.locator("#position")).toContainText("Página 1 de 2");
  await page.waitForFunction(() =>
    JSON.parse(records.getItem("readtrack_v1")).books.some(
      (b) => b.pdfName === "study.pdf" && b.pdfKey !== "study",
    ),
  );
  const actualKey = await page.evaluate(
    () =>
      JSON.parse(records.getItem("readtrack_v1")).books.find(
        (b) => b.pdfName === "study.pdf" && b.pdfKey !== "study",
      ).pdfKey,
  );
  const key = "knowledge-os.highlights.v1." + actualKey;
  await page.evaluate(() => document.querySelector("#tracker").close());
  const note = {
    id: "note1",
    page: 2,
    text: "Citação estudada",
    comment: "Comentário no celular",
    color: "#4ade80",
    rects: [[0.1, 0.1, 0.3, 0.05]],
  };
  await phone.evaluate(
    ({ key, note }) => records.setItemAsync(key, JSON.stringify([note])),
    { key, note },
  );
  await page.waitForFunction(
    (key) =>
      JSON.parse(records.getItem(key) || "[]")[0]?.comment ===
      "Comentário no celular",
    key,
    { timeout: 15000 },
  );
  await expect(page.locator("#notes")).toContainText("Comentário no celular");
  await page.evaluate((key) => {
    const notes = JSON.parse(records.getItem(key));
    notes[0].comment = "Revisado no computador";
    return records.setItemAsync(key, JSON.stringify(notes));
  }, key);
  await phone.waitForFunction(
    (key) =>
      JSON.parse(records.getItem(key) || "[]")[0]?.comment ===
      "Revisado no computador",
    key,
    { timeout: 15000 },
  );
  await phone.context().setOffline(true);
  await phone.evaluate((key) => {
    const notes = JSON.parse(records.getItem(key));
    notes[0].color = "#aabbcc";
    return records.setItemAsync(key, JSON.stringify(notes));
  }, key);
  await phone.reload();
  await phone.waitForFunction(
    (key) =>
      window.records &&
      JSON.parse(records.getItem(key) || "[]")[0]?.color === "#aabbcc",
    key,
  );
  await phone.context().setOffline(false);
  await page.waitForFunction(
    (key) => JSON.parse(records.getItem(key) || "[]")[0]?.color === "#aabbcc",
    key,
    { timeout: 15000 },
  );
  await phone.evaluate((key) => records.removeItem(key), key);
  await page.waitForFunction((key) => records.getItem(key) === null, key, {
    timeout: 15000,
  });
  await expect(page.locator("#notes .note")).toHaveCount(0);
  await page.locator("#dashboard").click();
  await f
    .locator("#nv [data-nav=set]")
    .first()
    .evaluate((e) => e.click());
  await g
    .locator("#nv [data-nav=set]")
    .first()
    .evaluate((e) => e.click());
  if (errors.length) throw Error(errors.join("\n"));
  await page.screenshot({ path: path.join(root, "paired-desktop.png") });
  await phone.screenshot({ path: path.join(root, "paired-phone.png") });
  console.log(
    "PASS desktop Eco: scoped HTTPS proxy, QR video decoding, camera release, approval, optional PDF byte equality, bidirectional comments, offline reload, highlight color and deletion.",
  );
} finally {
  await browser?.close();
  await app?.close();
  await fixture.close();
}
