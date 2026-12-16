import qrcode from "./vendor/qrcode.cjs";
import jsQR from "./vendor/jsqr.cjs";
import { trackerReady } from "./options.js";
import { createEcoEngine, ecoRequest, readEco, saveEco } from "./eco-engine.js";
import { download } from "./backup.js";
const validCode = (code) =>
  typeof code === "string" && /^[A-Za-z0-9_-]{43}$/.test(code);
export function parseEchoInvite(text, origin = location.origin) {
  const input = text.trim();
  if (validCode(input)) return { code: input, origin };
  const u = new URL(input),
    code = new URLSearchParams(u.hash.slice(1)).get("echo");
  if (
    !validCode(code) ||
    u.pathname !== "/" ||
    u.search ||
    u.username ||
    u.password ||
    !(
      u.protocol === "https:" ||
      (u.protocol === "http:" && u.hostname === "127.0.0.1")
    )
  )
    throw Error("Convite inválido. Use um QR Code do ReadTrack.");
  return { code, origin: u.origin };
}
export async function setupEco(records, revisions) {
  await trackerReady;
  const frame = document.querySelector("#rt-frame"),
    doc = frame.contentDocument;
  let state = await readEco(),
    network = { peers: [] },
    message = "",
    lastSync = 0,
    available = false,
    busy = false,
    serviceOrigin = location.origin;
  let draftName = /Android|iPhone/i.test(navigator.userAgent)
      ? "Celular"
      : "Computador",
    draftCode = "";
  const el = (tag, text, cls) => {
    const n = doc.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  function button(label, fn, cls) {
    const b = el("button", label, cls);
    b.type = "button";
    b.onclick = async () => {
      if (busy) return;
      busy = true;
      b.disabled = true;
      try {
        await fn();
      } catch (e) {
        tell(e.message);
      } finally {
        busy = false;
        if (b.isConnected) b.disabled = false;
      }
    };
    return b;
  }
  const engine = createEcoEngine(
    records,
    revisions,
    update,
    (value) => frame.contentWindow.pdfReader.receiveSync(value),
    !!state.device,
  );
  function tell(value) {
    message = value;
    const out = doc.querySelector("#eco-settings output");
    if (out) out.textContent = value;
  }
  function update(value) {
    const redraw =
      JSON.stringify(network.peers) !==
        JSON.stringify(value.network?.peers || network.peers) ||
      state.device?.status !== value.state?.device?.status ||
      !!state.conflict !== !!value.state?.conflict;
    state = value.state || state;
    network = value.network || network;
    lastSync = value.lastSync || lastSync;
    tell(value.message);
    if (redraw) render();
  }
  async function config() {
    if (location.hostname.endsWith(".github.io")) return false;
    try {
      const x = await ecoRequest("config");
      available = x.eco === 1;
      if (available) serviceOrigin = x.origin;
    } catch {
      available = false;
    }
    return available;
  }
  const dialog = (title, cls = "") => {
    const d = el("dialog", undefined, "eco-dialog " + cls);
    const head = el("div", undefined, "eco-dialog-heading");
    const h = el("h2", title);
    head.append(h);
    const close = el("button", "Fechar");
    close.type = "button";
    close.onclick = () => d.close();
    close.className = "eco-close";
    close.setAttribute("aria-label", "Fechar " + title.toLowerCase());
    head.append(close);
    d.append(head);
    h.id = "eco-title-" + Math.random().toString(36).slice(2);
    d.setAttribute("aria-labelledby", h.id);
    doc.body.append(d);
    d.addEventListener("close", () => d.remove(), { once: true });
    d.showModal();
    return d;
  };
  async function invite() {
    const answer = await ecoRequest("invite", {}, state.device.token);
    const link = answer.origin + "/#echo=" + answer.code;
    const d = dialog("Conectar outro dispositivo");
    d.append(
      el(
        "p",
        "No outro aparelho, abra este convite ou use Ler QR Code. Depois confirme a solicitação neste dispositivo.",
        "eco-muted",
      ),
    );
    const qr = qrcode(0, "M");
    qr.addData(link);
    qr.make();
    const canvas = doc.createElement("canvas");
    canvas.setAttribute(
      "aria-label",
      "QR Code de convite para conectar outro dispositivo",
    );
    canvas.className = "eco-qr";
    const count = qr.getModuleCount(),
      cell = 6;
    canvas.width = canvas.height = (count + 8) * cell;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    for (let y = 0; y < count; y++)
      for (let x = 0; x < count; x++)
        if (qr.isDark(y, x))
          ctx.fillRect((x + 4) * cell, (y + 4) * cell, cell, cell);
    const expires = el("p", undefined, "eco-muted");
    const field = doc.createElement("input");
    field.readOnly = true;
    field.value = link;
    field.setAttribute("aria-label", "Link de convite");
    field.dataset.ecoInvite = "";
    const copy = button("Copiar convite", async () => {
      try {
        await navigator.clipboard.writeText(link);
        expires.textContent = "Convite copiado.";
      } catch {
        field.focus();
        field.select();
        expires.textContent = "Selecione e copie o convite.";
      }
    });
    const deadline =
      performance.now() +
      Math.max(
        0,
        answer.expires - (answer.serverTime || Math.floor(Date.now() / 1000)),
      ) *
        1000;
    const tick = () => {
      const left = Math.max(
        0,
        Math.ceil((deadline - performance.now()) / 1000),
      );
      expires.textContent = left
        ? "Uso único · expira em " + Math.ceil(left / 60) + " min"
        : "Convite expirado. Feche e gere outro.";
      canvas.hidden = !left;
      field.hidden = !left;
      copy.disabled = !left;
    };
    d.append(canvas, expires, field, copy);
    tick();
    const timer = setInterval(tick, 1000);
    d.addEventListener("close", () => clearInterval(timer), { once: true });
  }
  async function acceptInput(text) {
    const invite = parseEchoInvite(text, serviceOrigin);
    if (invite.origin !== serviceOrigin) {
      if (location.protocol === "readtrack:" && window.readtrackDesktop) {
        await window.readtrackDesktop.connectEcho(
          invite.origin + "/#echo=" + invite.code,
        );
        return;
      }
      const confirmation = dialog("Abrir o convite?");
      confirmation.append(
        el(
          "p",
          "Este convite conecta ao serviço " +
            invite.origin +
            ". Sua biblioteca atual permanece neste endereço.",
          "eco-muted",
        ),
      );
      confirmation.append(
        button("Abrir convite", () => {
          location.assign(invite.origin + "/#echo=" + invite.code);
        }),
      );
      return;
    }
    draftCode = invite.code;
    render();
    doc.querySelector("[data-eco-code]")?.focus();
    tell("Convite lido. Confira o nome do aparelho e solicite a conexão.");
  }
  function scanner() {
    const d = dialog("Ler QR Code");
    d.classList.add("eco-scanner");
    const info = el(
      "p",
      "Use a câmera, selecione uma imagem do QR Code ou cole o convite.",
      "eco-muted",
    );
    const video = doc.createElement("video");
    video.playsInline = true;
    video.muted = true;
    video.hidden = true;
    video.setAttribute("aria-label", "Prévia da câmera");
    const canvas = doc.createElement("canvas"),
      ctx = canvas.getContext("2d", { willReadFrequently: true });
    let media, timer;
    const stop = () => {
      clearTimeout(timer);
      if (media) media.getTracks().forEach((t) => t.stop());
      media = null;
      video.srcObject = null;
    };
    const found = async (text) => {
      try {
        await acceptInput(text);
        d.close();
        return true;
      } catch (e) {
        info.textContent = e.message;
        return false;
      }
    };
    const camera = button("Usar câmera", async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        info.textContent =
          "A câmera exige HTTPS ou localhost. Você também pode selecionar uma imagem ou colar o convite.";
        return;
      }
      try {
        stop();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 960 },
          },
          audio: false,
        });
        if (!d.open) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        media = stream;
        video.srcObject = stream;
        video.hidden = false;
        await video.play();
        const scan = () => {
          if (!d.open) return;
          if (video.readyState >= 2 && video.videoWidth) {
            const scale = Math.min(1, 960 / video.videoWidth);
            canvas.width = Math.round(video.videoWidth * scale);
            canvas.height = Math.round(video.videoHeight * scale);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qr = jsQR(image.data, image.width, image.height);
            if (qr) {
              found(qr.data).then((ok) => {
                if (!ok && d.open) timer = setTimeout(scan, 180);
              });
              return;
            }
          }
          timer = setTimeout(scan, 180);
        };
        scan();
      } catch {
        stop();
        info.textContent =
          "Não foi possível abrir a câmera. Verifique a permissão ou selecione uma imagem do QR Code.";
      }
    });
    const file = doc.createElement("input");
    file.type = "file";
    file.accept = "image/*";
    file.setAttribute("aria-label", "Imagem do QR Code");
    file.onchange = async () => {
      stop();
      video.hidden = true;
      try {
        const f = file.files[0];
        if (!f) return;
        if (f.size > 10 * 1024 * 1024)
          throw Error("Escolha uma imagem de até 10 MiB.");
        const image = await createImageBitmap(f);
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        image.close();
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(pixels.data, pixels.width, pixels.height);
        if (!qr) throw Error("Nenhum QR Code encontrado. Tente outra imagem.");
        await found(qr.data);
      } catch (e) {
        info.textContent = e.message;
      }
    };
    const form = doc.createElement("form"),
      input = doc.createElement("textarea");
    input.setAttribute("aria-label", "Colar convite");
    input.placeholder = "Cole o link do convite";
    input.required = true;
    form.append(input);
    const submit = el("button", "Usar convite");
    submit.type = "submit";
    form.append(submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      found(input.value);
    };
    d.append(
      info,
      camera,
      video,
      el("label", "Ou selecione uma imagem"),
      file,
      form,
    );
    d.addEventListener(
      "close",
      () => {
        stop();
        removeEventListener("pagehide", stop);
      },
      { once: true },
    );
    addEventListener("pagehide", stop, { once: true });
  }
  async function manage(action, id) {
    await ecoRequest(action, { id }, state.device.token);
    await engine.sync();
  }
  function render() {
    const section = doc.querySelector("#eco-settings");
    if (!section) return;
    section.replaceChildren();
    const heading = el("div", undefined, "settings-heading");
    heading.append(
      el("h2", "Conectar dispositivos"),
      el("p", "Leituras, metas e anotações nos seus aparelhos."),
    );
    section.append(heading);
    const box = el("div", undefined, "settings-card eco-card"),
      output = el("output", message);
    output.setAttribute("role", "status");
    box.append(output);
    section.append(box);
    if (!state.device) {
      if (!available) {
        box.append(
          el(
            "p",
            "O serviço de conexão ainda não está disponível neste endereço. Sua biblioteca continua funcionando offline.",
            "eco-muted",
          ),
        );
        if (location.protocol === "readtrack:" && window.readtrackDesktop)
          box.append(
            button("Configurar conexão", () =>
              window.readtrackDesktop.connectEcho(""),
            ),
          );
      }
      const form = doc.createElement("form");
      form.className = "eco-form";
      const label = el("label", "Nome deste aparelho"),
        input = doc.createElement("input");
      input.required = true;
      input.maxLength = 40;
      input.value = draftName;
      input.autocomplete = "off";
      input.dataset.ecoName = "";
      input.oninput = () => (draftName = input.value);
      label.append(input);
      form.append(label);
      const consent = el("label", undefined, "eco-check"),
        check = doc.createElement("input");
      check.type = "checkbox";
      check.required = true;
      check.dataset.ecoConsent = "";
      consent.append(
        check,
        doc.createTextNode(
          "Autorizo compartilhar minha biblioteca com os aparelhos vinculados.",
        ),
      );
      form.append(consent);
      const assets = el("label", undefined, "eco-check"),
        include = doc.createElement("input");
      include.type = "checkbox";
      include.checked = state.assets;
      include.onchange = () => (state.assets = include.checked);
      assets.append(
        include,
        doc.createTextNode("Incluir PDFs e capas (opcional)"),
      );
      form.append(assets);
      const code = doc.createElement("input");
      code.value = draftCode;
      code.placeholder = "Convite do outro aparelho";
      code.setAttribute("aria-label", "Convite do outro aparelho");
      code.dataset.ecoCode = "";
      code.oninput = () => (draftCode = code.value);
      form.append(code);
      const actions = el("div", undefined, "eco-actions"),
        create = el("button", "Criar QR Code"),
        join = el("button", "Solicitar conexão");
      create.type = join.type = "submit";
      create.value = "create";
      join.value = "join";
      create.disabled = join.disabled = !available;
      actions.append(create, join, button("Ler QR Code", scanner));
      form.append(actions);
      form.onsubmit = async (event) => {
        event.preventDefault();
        if (busy) return;
        busy = true;
        create.disabled = join.disabled = true;
        try {
          const creating = event.submitter?.value === "create";
          let data = { label: input.value.trim() };
          if (!creating) {
            const invite = parseEchoInvite(code.value, serviceOrigin);
            if (invite.origin !== serviceOrigin)
              throw Error("Abra o convite no endereço " + invite.origin);
            data.code = invite.code;
          }
          const device = await ecoRequest(creating ? "groups" : "join", data);
          state = {
            device,
            cursor: 0,
            remote: {},
            shadow: {},
            pending: [],
            assets: include.checked,
            showInvite: creating,
          };
          await saveEco(state);
          history.replaceState(null, "", location.pathname);
          location.reload();
        } catch (e) {
          tell(e.message);
        } finally {
          busy = false;
          if (create.isConnected) create.disabled = join.disabled = !available;
        }
      };
      box.append(form);
    } else {
      const id = el("p", undefined, "eco-identity");
      id.append(
        el("strong", state.device.label),
        el("span", "Código do aparelho · " + state.device.id),
      );
      box.append(id);
      if (state.device.status === "active") {
        const actions = el("div", undefined, "eco-actions");
        if (state.device.owner)
          actions.append(button("Conectar outro aparelho", invite));
        actions.append(button("Sincronizar agora", () => engine.sync()));
        box.append(actions);
        const assets = el("label", undefined, "eco-check"),
          check = doc.createElement("input");
        check.type = "checkbox";
        check.checked = state.assets;
        check.onchange = async () => {
          check.disabled = true;
          try {
            state = await engine.edit((s) => {
              s.assets = check.checked;
            });
            engine.schedule();
          } catch (e) {
            tell(e.message);
          } finally {
            check.disabled = false;
          }
        };
        assets.append(check, doc.createTextNode("Compartilhar PDFs e capas"));
        box.append(assets);
        if (network.peers.length) {
          const list = el("ul", undefined, "eco-devices");
          for (const peer of network.peers) {
            const row = el("li"),
              text = el("div");
            text.append(
              el("strong", peer.label),
              el(
                "small",
                peer.id +
                  (peer.status === "pending"
                    ? " · aguarda autorização"
                    : peer.owner
                      ? " · principal"
                      : " · vinculado"),
              ),
            );
            row.append(text);
            if (state.device.owner && !peer.owner) {
              const controls = el("div", undefined, "eco-actions");
              if (peer.status === "pending")
                controls.append(
                  button("Aprovar", () => manage("approve", peer.id)),
                );
              controls.append(
                button(peer.status === "pending" ? "Recusar" : "Revogar", () =>
                  manage("block", peer.id),
                ),
              );
              row.append(controls);
            }
            list.append(row);
          }
          box.append(list);
        }
      }
      if (state.conflict)
        box.append(
          button("Baixar cópia anterior ao conflito", () =>
            download(
              "readtrack-conflito.json",
              state.conflict,
              "application/json",
            ),
          ),
        );
      const details = el("details"),
        summary = el("summary", "Como funciona");
      details.append(
        summary,
        el(
          "p",
          "O QR Code vence em cinco minutos e só pode ser usado uma vez. Confira o código do aparelho antes de aprovar. Os dados passam pelo serviço de conexão e ficam nele armazenados. Não há criptografia de ponta a ponta. Cada registro ou anexo pode ter até 10 MiB. Arquivos já compartilhados podem permanecer nos outros aparelhos.",
          "eco-muted",
        ),
      );
      if (lastSync)
        details.append(
          el(
            "small",
            "Última sincronização · " +
              new Date(lastSync).toLocaleTimeString("pt-BR"),
          ),
        );
      details.append(
        button("Desvincular este aparelho", async () => {
          if (
            !confirm(
              "Desvincular este aparelho? Os dados locais permanecem. Se este é o principal, você perderá o gerenciamento deste grupo.",
            )
          )
            return;
          if (!state.device.owner)
            await ecoRequest("leave", {}, state.device.token);
          engine.stop();
          await engine.edit(() => ({
            device: null,
            cursor: 0,
            remote: {},
            shadow: {},
            pending: [],
            assets: false,
          }));
          location.reload();
        }),
      );
      box.append(details);
    }
  }
  doc.addEventListener("readtrack:render", render);
  await config();
  if (available && location.protocol !== "readtrack:")
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  render();
  const code = new URLSearchParams(location.hash.slice(1)).get("echo");
  if (code) {
    history.replaceState(null, "", location.pathname);
    if (validCode(code) && !state.device) {
      draftCode = code;
      frame.contentWindow.pdfReader.navigate("set");
      render();
      tell(
        "Convite recebido. Informe o nome do aparelho e solicite a conexão.",
      );
    } else
      tell(
        "Este aparelho já está vinculado. Use o convite em outro dispositivo.",
      );
  }
  if (state.showInvite || state.device?.status === "pending")
    frame.contentWindow.pdfReader.navigate("set");
  if (state.device?.status === "pending")
    tell(
      "Compare o código do aparelho com o exibido no dispositivo principal e aguarde a aprovação.",
    );
  if (state.showInvite) {
    state.showInvite = false;
    await saveEco(state);
    try {
      await invite();
    } catch (e) {
      tell(e.message);
    }
  }
  engine.schedule();
}
