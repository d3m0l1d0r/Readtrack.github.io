import {pwaSettings,persistenceSettings} from './pwa.js';
import { applyWorkspaceAppearance } from "./workspace-appearance.js";
import {
  defaults,
  normalizeWorkspace,
  WORKSPACE_KEY,
} from "./workspace-model.mjs";
const presets = [
  ["none", "Sem fundo"],
  ["mountains", "Montanhas"],
  ["forest", "Bosque"],
  ["light", "Luz suave"],
];
let current = { ...defaults },
  confirmed = { ...defaults },
  revision = 0,
  queue = Promise.resolve(),
  saveTimer,
  uploadRevision = 0;
const documents = new Set();
function read() {
  return new Promise((ok, no) => {
    const r = studyDB
      .transaction("settings")
      .objectStore("settings")
      .get(WORKSPACE_KEY);
    r.onsuccess = () => ok(normalizeWorkspace(r.result));
    r.onerror = () => no(r.error);
  });
}
function write(value) {
  return new Promise((ok, no) => {
    const t = studyDB.transaction("settings", "readwrite");
    t.objectStore("settings").put(value, WORKSPACE_KEY);
    t.oncomplete = ()=>{dispatchEvent(new Event('readtrack-workspacechange'));ok();};
    t.onabort = () =>
      no(t.error || Error("Não foi possível salvar a aparência."));
  });
}
function imageURL(name) {
  return new URL("assets/backgrounds/" + name + ".svg", location.href).href;
}
function status(message) {
  for (const doc of documents) {
    const output = doc.querySelectorAll("#workspace-feedback,.workspace-feedback");
    for (const node of output) node.textContent = message;
    const library = doc.querySelector('[data-library-persistence]');
    if(library) library.textContent=message.startsWith('Não foi possível')?message:'';
  }
}
function apply(doc) {
  applyWorkspaceAppearance(doc, current);
  for (const field of doc.querySelectorAll("[data-workspace]")) {
    const key = field.dataset.workspace;
    if(key === "opacity") {field.value = 100-current.transparency;continue;}
    if (field.type === "checkbox") field.checked = current[key];
    else if (field.value !== String(current[key])) field.value = current[key];
  }
  for (const button of doc.querySelectorAll("[data-workspace-background]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.workspaceBackground === current.background),
    );
  for(const button of doc.querySelectorAll('[data-library-view-choice]'))button.setAttribute('aria-pressed',String(button.dataset.libraryViewChoice===current.libraryView));
  const custom = doc.querySelector("[data-workspace-background=custom]");
  if (custom) {
    custom.hidden = !current.image;
    const img = custom.querySelector("img");
    if (current.image && img.src !== current.image) img.src = current.image;
  }
  const remove = doc.querySelector("[data-workspace-remove]");
  if (remove) remove.disabled = !current.image;
  const output = doc.querySelector("[data-workspace-opacity]");
  if (output) output.textContent = (100-current.transparency) + "%";
  const shade = doc.querySelector("[data-workspace-shade]");
  if (shade) shade.textContent = current.shade + "%";
  const range = doc.querySelector("[data-workspace=opacity]");
  if (range) range.disabled = current.surface !== "glass";
}
function preview(patch) {
  const before = current;
  current = normalizeWorkspace({ ...current, ...patch });
  revision++;
  for (const doc of documents) {
    apply(doc);
    if (Object.keys(current).some(key => !["image", "background", "transparency", "shade", "surface"].includes(key) && before[key] !== current[key]))
      doc.defaultView.dispatchEvent(new Event("readtrack-workspace"));
  }
}
function save() {
  clearTimeout(saveTimer);
  status("Salvando aparência…");
  const value = { ...current },
    stamp = revision;
  queue = queue
    .catch(() => {})
    .then(async () => {
      if (stamp !== revision) return;
      try {
        await write(value);
        confirmed = value;
        if (stamp === revision) status("Aparência salva neste navegador.");
      } catch (error) {
        if (stamp === revision) {
          const restoreLibrary = current.libraryView !== confirmed.libraryView;
          current = { ...confirmed };
          for (const doc of documents) {
            apply(doc);
            doc.defaultView.dispatchEvent(new Event("readtrack-workspace"));
            if(restoreLibrary) doc.defaultView.pdfReader?.refreshLibrary?.();
          }
        }
        status(
          "Não foi possível salvar a aparência. Verifique o espaço disponível. Sua biblioteca foi preservada.",
        );
      }
    });
  return queue;
}
async function upload(file) {
  const stamp = ++uploadRevision;
  if (!file) return;
  if (file.size > 20 * 1024 * 1024)
    throw Error("Escolha uma imagem de até 20 MiB.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10",
    jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    webp =
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!png && !jpeg && !webp) throw Error("Use uma imagem PNG, JPEG ou WebP.");
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw Error("Não foi possível abrir essa imagem. Tente outro arquivo.");
  }
  const scale = Math.min(1, 1920 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const data = canvas.toDataURL("image/webp", 0.82);
  if (data.length > 3 * 1024 * 1024)
    throw Error("A imagem ficou grande para salvar. Tente uma imagem menor.");
  if (stamp !== uploadRevision) return;
  preview({ image: data, background: "custom" });
  await save();
}
function overviewControls() {
  return `<label class="setting-row"><span>Posição do calendário</span><select data-workspace="calendarPosition"><option value="left">À esquerda</option><option value="right">À direita</option><option value="bottom">Abaixo</option></select></label><label class="setting-row"><span>Cores do calendário</span><select data-workspace="calendarPalette"><option value="theme">Do meu tema</option><option value="mono">Preto e branco</option></select></label><div class="overview-toggles">${[
    ["showDate", "Data atual"], ["showClock", "Relógio"], ["showTime", "Tempo de leitura"],
    ["showCalendar", "Calendário mensal"], ["showGoals", "Metas"],
    ["showWeek", "Resumo semanal"], ["heatmap", "Mapa anual"], ["showLast", "Última leitura"], ["showContinue", "Continuar lendo"],
  ].map(([key,label])=>`<label class="workspace-check"><input type="checkbox" data-workspace="${key}">${label}</label>`).join("")}</div>`;
}
function renderOverview(doc) {
  const trigger = doc.querySelector("[data-overview-customize]");
  if(trigger && doc.querySelector("#hd")) doc.querySelector("#hd").append(trigger);
  const target = doc.querySelector("#overview-editor");
  if (!target || target.dataset.ready) return;
  target.dataset.ready = "true";
  target.innerHTML = `<div class="overview-editor-heading"><h3>Seu espaço de leitura</h3><button type="button" data-overview-close aria-label="Fechar personalização">${APP_ICONS.close}</button></div><p class="workspace-note">Escolha os blocos que fazem sentido para você. A organização é salva automaticamente neste navegador.</p>${overviewControls()}<output class="workspace-feedback" role="status"></output>`;
}
function renderSettings(doc) {
  const target = doc.querySelector("#workspace-settings");
  if (!target || target.dataset.ready) return;
  target.dataset.ready = "true";
  target.innerHTML = `<div class="settings-heading"><h2 tabindex="-1">Ambiente e widgets</h2><p>Deixe o seu espaço com a sua leitura.</p></div><div class="settings-card workspace-settings"><label class="setting-row"><span>Superfícies</span><select data-workspace="surface" aria-label="Estilo das superfícies"><option value="soft">Suave</option><option value="solid">Sólido</option><option value="glass">Glass</option></select></label><label class="setting-range"><span>Opacidade do vidro <output data-workspace-opacity></output></span><input type="range" data-workspace="opacity" min="60" max="100" step="1"></label><p class="workspace-note">O vidro usa transparência moderada para manter os textos legíveis. O conteúdo do PDF permanece opaco.</p><fieldset class="wallpaper-options"><legend>Imagem de fundo</legend><div class="wallpaper-grid">${presets.map(([id, label]) => `<button type="button" data-workspace-background="${id}" aria-pressed="false">${id === "none" ? '<span class="wallpaper-none" aria-hidden="true"></span>' : `<img src="${imageURL(id)}" alt="" loading="lazy">`}<span>${label}</span></button>`).join("")}<button type="button" data-workspace-background="custom" aria-pressed="false" hidden><img alt=""><span>Minha imagem</span></button></div></fieldset><div class="workspace-upload"><span>Imagem do dispositivo</span><input id="workspace-image" type="file" accept="image/png,image/jpeg,image/webp" aria-label="Selecionar imagem de fundo" hidden><div><button type="button" data-workspace-upload>Escolher imagem</button><button type="button" data-workspace-remove>Remover minha imagem</button></div></div><p class="workspace-note">PNG, JPEG ou WebP até 20 MiB. A imagem é otimizada e salva localmente, sem upload para um servidor.</p><label class="setting-range"><span>Suavizar o fundo <output data-workspace-shade></output></span><input type="range" data-workspace="shade" min="70" max="95" step="1"></label><label class="setting-row"><span>Organização dos blocos</span><select data-workspace="layout" aria-label="Organização dos widgets"><option value="blocks">Widgets</option><option value="classic">Compacta</option></select></label><label class="setting-row"><span>Biblioteca</span><select data-workspace="libraryView"><option value="shelves">Estantes</option><option value="cards">Todos os livros</option></select></label><h3 class="workspace-subtitle">Blocos da visão geral</h3>${overviewControls()}<label class="workspace-check"><input type="checkbox" data-workspace="recapInvitations">Lembrar retrospectivas no fim do mês e do ano</label><div><button type="button" data-workspace-reset>Restaurar personalização</button></div><output id="workspace-feedback" role="status"></output></div>`;
  const advanced=doc.createElement('details');advanced.className='settings-advanced';
  const summary=doc.createElement('summary');summary.textContent='Personalizar aparência e widgets';advanced.append(summary);
  advanced.append(target.querySelector('.workspace-settings'));target.append(advanced);
  pwaSettings(doc,target);persistenceSettings(doc,target);
  const share=doc.createElement('label');share.className='workspace-check';const branding=doc.createElement('input');branding.type='checkbox';branding.checked=window.records.getItem('readtrack.shareBranding')==='true';branding.onchange=()=>window.records.setItem('readtrack.shareBranding',String(branding.checked));share.append(branding,'Incluir ReadTrack e endereço do site no rodapé das retrospectivas');target.append(share);
  apply(doc);
}
export async function initWorkspace() {
  try {
    current = await read();
    confirmed = { ...current };
  } catch {}
  documents.add(document);
  apply(document);
  setupWorkspace(document);
}
export function setupWorkspace(doc) {
  documents.add(doc);
  apply(doc);
  renderSettings(doc);
  renderOverview(doc);
  apply(doc);
  doc.addEventListener("readtrack:render", () => {
    renderSettings(doc);
    renderOverview(doc);
    apply(doc);
  });
  doc.addEventListener("keydown", event => {
    if(event.key === "Escape" && event.target.closest("#overview-editor")) doc.querySelector("[data-overview-close]")?.click();
  });
  doc.addEventListener("input", (event) => {
    const field = event.target;
    if (!field.matches("[data-workspace][type=range]")) return;
    preview(field.dataset.workspace === "opacity" ? {transparency:100-Number(field.value)} : { [field.dataset.workspace]: Number(field.value) });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 180);
  });
  doc.addEventListener("change", async (event) => {
    const field = event.target;
    if (field.matches("[data-workspace]")) {
      preview(field.dataset.workspace === "opacity" ? {transparency:100-Number(field.value)} : {
        [field.dataset.workspace]:
          field.type === "checkbox"
            ? field.checked
            : field.type === "range"
              ? Number(field.value)
              : field.value,
      });
      save();
      if(field.dataset.workspace === "libraryView") for(const d of documents)d.defaultView.pdfReader?.refreshLibrary?.();
    }
    if (field.id === "workspace-image") {
      const file = field.files[0];
      field.value = "";
      if (!file) return;
      status("Preparando sua imagem…");
      try {
        await upload(file);
      } catch (e) {
        status(e.message);
      }
    }
  });
  doc.addEventListener("click", (event) => {
    const customize = event.target.closest("[data-overview-customize]");
    const close = event.target.closest("[data-overview-close]");
    if (customize || close) {
      doc.defaultView.pdfReader?.navigate('set');
      doc.querySelector('#workspace-settings')?.scrollIntoView({block:'start'});
    }
    const library = event.target.closest("[data-library-view-choice]");
    if(library) {
      preview({libraryView:library.dataset.libraryViewChoice});save();
      doc.defaultView.pdfReader?.refreshLibrary?.();
      doc.querySelector('[data-library-view-choice="'+current.libraryView+'"]')?.focus({preventScroll:true});
    }
    if (event.target.closest("[data-workspace-upload]"))
      doc.querySelector("#workspace-image")?.click();
    const background = event.target.closest("[data-workspace-background]");
    if (background) {
      uploadRevision++;
      preview({ background: background.dataset.workspaceBackground });
      save();
    }
    if (event.target.closest("[data-workspace-remove]")) {
      uploadRevision++;
      preview({
        image: "",
        background:
          current.background === "custom" ? "none" : current.background,
      });
      save();
    }
    if (event.target.closest("[data-workspace-reset]")) {
      uploadRevision++;
      preview({ ...defaults });
      save();
    }
    if (event.target.closest("[data-open-workspace]")) {
      const frame = document.querySelector("#rt-frame");
      document.querySelector("#study-dialog")?.close();
      frame.contentWindow.pdfReader.navigate("set");
      const tracker = document.querySelector("#tracker");
      if (!tracker.open) tracker.showModal();
      const heading = frame.contentDocument.querySelector(
        "#workspace-settings h2",
      );
      heading?.scrollIntoView({ block: "center" });
      heading?.focus();
    }
  });
}
