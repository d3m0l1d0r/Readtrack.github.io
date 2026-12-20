import {pwaSettings,persistenceSettings} from './pwa.js';
import { applyWorkspaceAppearance } from "./workspace-appearance.js";
import {
  defaults,
  normalizeWorkspace,
  WORKSPACE_KEY,
} from "./workspace-model.mjs";
let current = { ...defaults },
  confirmed = { ...defaults },
  revision = 0,
  queue = Promise.resolve(),
  saveTimer;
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
  for(const button of doc.querySelectorAll('[data-library-view-choice]'))button.setAttribute('aria-pressed',String(button.dataset.libraryViewChoice===current.libraryView));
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
  target.innerHTML = `<div class="settings-heading"><h2 tabindex="-1">Ambiente e widgets</h2><p>Deixe o seu espaço com a sua leitura.</p></div><div class="settings-card workspace-settings"><label class="setting-row"><span>Organização dos blocos</span><select data-workspace="layout" aria-label="Organização dos widgets"><option value="blocks">Widgets</option><option value="classic">Compacta</option></select></label><label class="setting-row"><span>Biblioteca</span><select data-workspace="libraryView"><option value="shelves">Estantes</option><option value="cards">Todos os livros</option></select></label><h3 class="workspace-subtitle">Blocos da visão geral</h3>${overviewControls()}<label class="workspace-check"><input type="checkbox" data-workspace="recapInvitations">Lembrar retrospectivas no fim do mês e do ano</label><div><button type="button" data-workspace-reset>Restaurar personalização</button></div><output id="workspace-feedback" role="status"></output></div>`;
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
    if (event.target.closest("[data-workspace-reset]")) {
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
