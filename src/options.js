import {documentMetadata,bibliographicFields} from "./academic.mjs";
import {timerClock,remainingRing,readingPercent,completedMinutes,goalDisplayProgress} from './numeric-display.mjs';
import {setupCoverSearch,selectedOnlineCover} from './cover-search.js';
import readingSpaceStyles from "./reading-space.css" with {type:"text"};
import {manualReadingTransition} from "./manual-reading-model.mjs";
import {setupManualReading} from "./manual-reading.js";
import {activityLevel,activityLabels} from "./activity-scale.mjs";
import {setupOverviewWidgets} from "./overview-widgets.js";
import {normalizeLibrary,normalizeTimer,safeCover} from "./validation.js";
import {categories} from "./categories.js";
import {bookCover} from "./cover-library.js";
import {setupNumberControls} from "./number-controls.js";
import {setupTooltips} from "./tooltips.js";
import {focusExperience} from "./focus-experience.js";
import {setupMotion,revealTracker} from "./motion.js";
import {setupReferenceContrast} from "./reference-contrast.js";
import {setupGoalCalendar} from "./goal-calendar.js";
import {setupWorkspace} from "./workspace.js";
import {setupActivityWidget} from "./reading-activity.js";
import {setupReadingRecap} from "./reading-recap.js";
import {setupQuickGoal} from "./quick-goal.js";
import {setupOnboarding} from "./onboarding.js";
import {setupCommands} from "./commands.js";
import {setupDrawer} from "./menus.js";
import themeScript from "./theme.js" with {type:"text"};
import styles from "./style.css" with {type:"text"};
import workspaceStyles from "../assets/workspace.css" with {type:"text"};
import design from "./design.css" with {type:"text"};
import trackHTML from "./readtrack.html" with { type: "text" };
import adapter from "./tracker.js" with { type: "text" };
import { downloadMarkdown,downloadBibtex } from "./markdown.js";
import * as store from "./storage.js";
const $ = (s) => document.querySelector(s);
window.readTrackHighlights = store.load;
window.readTrackNumbers={clock:timerClock,ring:remainingRing,percent:readingPercent,minutes:completedMinutes,goal:goalDisplayProgress};
window.readTrackOnlineCover=selectedOnlineCover;
window.readTrackManualTransition = manualReadingTransition;
window.validateReadTrack = normalizeLibrary;
window.readTrackBibliography = bibliographicFields;
window.validateReadTrackTimer = normalizeTimer;
window.safeReadTrackCover = safeCover;
window.readTrackCover = bookCover;
window.readTrackCategories = categories;
setupCommands(document);
setupNumberControls(document);
setupTooltips(document);
const frame = $("#rt-frame");
focusExperience(frame);

export const trackerReady = new Promise((resolve) => {
  frame.addEventListener("load", () => { revealTracker($("#tracker"),$("#startup")); setupNumberControls(frame.contentDocument); setupTooltips(frame.contentDocument); setupDrawer(frame.contentDocument); setupCommands(frame.contentDocument); setupMotion(frame.contentDocument); setupReferenceContrast(frame.contentDocument); setupGoalCalendar(frame.contentDocument,frame.contentWindow.pdfReader); setupQuickGoal(frame.contentDocument,frame.contentWindow.pdfReader); setupManualReading(frame.contentDocument,frame.contentWindow.pdfReader); setupCoverSearch(frame.contentDocument,window.records); setupOnboarding(frame.contentDocument,window.records,frame.contentWindow.pdfReader); setupWorkspace(frame.contentDocument); setupOverviewWidgets(frame.contentDocument,frame.contentWindow.pdfReader); setupActivityWidget(frame.contentDocument,frame.contentWindow.pdfReader); setupReadingRecap(frame.contentDocument,frame.contentWindow.pdfReader); if(document.documentElement.dataset.demo)import('./demo.js').then(m=>m.showDemoRecap(frame.contentDocument,frame.contentWindow.pdfReader)); resolve(); }, { once: true });
  frame.srcdoc = trackHTML.replace("/*ACTIVITY_LEVEL*/null",()=>activityLevel.toString()).replace("/*ACTIVITY_LABELS*/[]",()=>JSON.stringify(activityLabels)).replace('<script src="src/theme.js"></script>',()=>"<script>"+themeScript+"</script>").replace("</head>",()=>"<style>"+styles.split("/* Dashboard components */")[1].split("/* Shared components */")[0]+design+styles.split("/* Shared components */")[1]+workspaceStyles+readingSpaceStyles+"</style></head>").replace("/*NAV_ICONS*/{}",()=>JSON.stringify(APP_ICONS)).replace(
    "</body>",
    () => "<script>" + adapter + "</script></body>",
  );
});
export function tracker() {
  return frame.contentWindow.pdfReader;
}
export function setupOptions(current, resize) {
  const box = $("#more-wrap"),
    menu = $("#options"),
    more = $("#more");
  function toggle(on) {
    menu.hidden = !on;
    more.setAttribute("aria-expanded", on);
  }
  let pinned = false;
  function close() {
    pinned = false;
    toggle(false);
  }
  more.onclick = () => {
    pinned = !pinned;
    toggle(pinned);
  };
  box.onpointerenter = (e) => {
    if (e.pointerType === "mouse") toggle(true);
  };
  box.onpointerleave = () => {
    if (!pinned && !box.contains(document.activeElement)) close();
  };
  box.addEventListener("focusout", (e) => {
    if (!box.contains(e.relatedTarget)) close();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!box.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      close();
      more.focus();
    }
  });
  for (const selector of ["#layout", "#fit"]) {
    const field = $(selector),
      key = "knowledge-os.view." + field.id;
    try {
      const value = window.records.getItem(key);
      if (Array.from(field.options).some((o) => o.value === value))
        field.value = value;
    } catch {}
    field.onchange = () => {
      try {
        window.records.setItem(key, field.value);
      } catch {}
      resize();
      close();
    };
  }
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      current().notice("Tela cheia indisponível neste navegador.");
    }
    close();
  };
  document.addEventListener(
    "fullscreenchange",
    () =>
      ($("#full").textContent = document.fullscreenElement
        ? "Sair da tela cheia"
        : "Tela cheia"),
  );
  function exportNotes(all) {
    const c = current();
    try {
      const docs = all ? store.documents() : [{ name: c.name, items: c.items, metadata:documentMetadata(c.id,c.name,window.records) }];
      if (docs.some((d) => d.items.length)) downloadMarkdown(docs);
      else c.notice("Nenhum destaque para exportar.");
    } catch {
      c.notice("Falha ao exportar os destaques.");
    }
    close();
  }
  $("#export").onclick = () => exportNotes(false);
  $("#export-all").onclick = () => exportNotes(true);
  $("#export-bibtex").onclick = () => {
    try {
      const library=JSON.parse(window.records.getItem('readtrack_v1')||'{}');
      const docs=[...(library.books||[]),...(library.articles||[])].map(b=>({name:b.pdfName||b.title,metadata:b}));
      if(docs.length)downloadBibtex(docs);else current().notice('Cadastre uma leitura para exportar referências.');
    } catch {current().notice('Não foi possível exportar as referências.');}
  };
  function refresh() {
    const c = current(),
      api = tracker();
    if (!c.id || !api) return;
    const s = api.status(c.id);
    const indicator = $("#elapsed");
    indicator.hidden = !s.same;
    indicator.disabled = s.done;
    indicator.dataset.tip = s.same
      ? (s.running ? "Pausar" : "Continuar") + " · Tempo lido: " + s.elapsed
      : "";
    const indicatorText = s.same
      ? (s.running ? "● " : "Ⅱ ") + s.phase + " · " + s.remaining
      : "";
    if(indicator.textContent!==indicatorText)indicator.textContent=indicatorText;
    $("#session").disabled = s.done;
    const sessionText = s.same
      ? s.running
        ? "Pausar sessão"
        : "Continuar sessão"
      : "Iniciar sessão de leitura";
    if($("#session").textContent!==sessionText)$("#session").textContent=sessionText;
    $("#end-session").hidden = !s.same;
  }
  $("#session").onclick = async () => {
    await trackerReady;
    const c = current(),
      api = tracker(),
      s = api.status(c.id);
    if (s.busy && !s.same) {
      c.notice("Finalize a sessão atual no ReadTrack antes de iniciar outra.");
      return;
    }
    api.visit(c.id, c.name, c.total, c.page);
    if (s.running) api.pause();
    else api.start(c.id);
    refresh();
    close();
  };
  $("#elapsed").onclick = () => $("#session").click();
  $("#end-session").onclick = () => {
    tracker().finish(current().page);
    refresh();
    close();
  };
  $("#dashboard").onclick = async () => {
    close();
    await trackerReady;
    tracker().dashboard();
    $("#tracker").showModal();
  };
  $("#back").onclick = () => {if(!document.querySelector("#reader .paper")){tracker()?.resumeReader();return;}$("#tracker").close();if(tracker()?.focusActive()&&!document.body.classList.contains("reader-focus"))$("#reader-focus").click()};
  setInterval(refresh, 500);
}
