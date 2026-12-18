import {setupRecapInvitations} from "./recap-invitations.js";
import {
  monthlyRecap,
  yearlyRecap,
  currentMonth,
  recapCaption,
  formatCount,
  formatReadingTime,
} from "./reading-recap-model.mjs";
import { drawRecap, recapPalette } from "./reading-recap-canvas.js";
import { download } from "./backup.js";
const key = "readtrack.share.v1";
export function setupReadingRecap(doc, api) {
  let dialog = null;
  doc.addEventListener("click", (event) => {
    const source = event.target.closest("[data-reading-recap]");
    if (source) { const menu = source.closest("details"); if(menu) menu.open = false; open(menu?.querySelector("summary") || source); }
  });
  setupRecapInvitations(doc, api, open);
  function open(returnFocus, request) {
    if (dialog?.open) return;
    let saved = {};
    try {
      saved = JSON.parse(window.records.getItem(key) || "{}");
    } catch {}
    const d = doc.createElement("dialog");
    dialog = d;
    d.className = "recap-dialog";
    d.setAttribute("aria-labelledby", "recap-title");
    d.innerHTML = `<header class="recap-dialog-heading"><div><p>PARA GUARDAR E COMPARTILHAR</p><h2 id="recap-title">Meu mês em leituras</h2></div><button type="button" data-recap-close aria-label="Fechar retrospectiva">${APP_ICONS.close}</button></header><div class="recap-body"><section class="recap-controls" aria-label="Personalizar retrospectiva"><label for="recap-period">Retrospectiva<select id="recap-period"><option value="month">Do mês</option><option value="year">Do ano</option></select></label><label id="recap-month-label" for="recap-month">Mês<input id="recap-month" type="month" required></label><label id="recap-year-label" for="recap-year" hidden>Ano<select id="recap-year"></select></label><div class="recap-selects"><label for="recap-format">Formato<select id="recap-format"><option value="story">Stories · 9:16</option><option value="feed">Feed · 4:5</option></select></label><label for="recap-look">Visual<select id="recap-look"><option value="theme">Do meu tema</option><option value="paper">Papel</option><option value="night">Noturno</option></select></label></div><details class="recap-customize"><summary>Personalizar</summary><label for="recap-name">Seu nome ou @ (opcional)<input id="recap-name" maxlength="32" autocomplete="off" placeholder="Como quer aparecer na imagem"></label><label class="recap-check"><input id="recap-covers" type="checkbox" checked> Mostrar capa da leitura em destaque</label></details><p class="recap-explanation">Páginas e tempo vêm das sessões registradas no período. Livros concluídos usam a data de término. O ranking prioriza páginas e tempo.</p><p class="recap-explanation">A imagem é gerada neste dispositivo. Confira a prévia antes de compartilhar.</p><button type="button" id="recap-caption">${APP_ICONS.copy} Copiar legenda</button><label id="recap-caption-fallback" hidden>Legenda pronta<textarea readonly aria-label="Legenda para copiar"></textarea></label><p id="recap-feedback" role="status"></p><dl class="sr-only" id="recap-accessible"></dl></section><section class="recap-preview-pane" aria-label="Prévia da imagem"><div class="recap-preview"><canvas role="img" aria-label="Retrospectiva mensal de leitura"></canvas></div><p class="recap-size">1080 × 1920 · PNG</p></section></div><footer class="recap-actions"><span>Seu mês merece uma história.</span><div><button type="button" id="recap-download">${APP_ICONS.download} Salvar imagem</button><button type="button" class="pri" id="recap-share">${APP_ICONS.share} Compartilhar</button></div></footer>`;
    doc.body.append(d);
    const $ = (s) => d.querySelector(s),
      month = $("#recap-month"),
      period = $("#recap-period"),
      year = $("#recap-year"),
      format = $("#recap-format"),
      look = $("#recap-look"),
      name = $("#recap-name"),
      covers = $("#recap-covers"),
      canvas = $("canvas"),
      feedback = $("#recap-feedback");
    month.value = currentMonth();
    month.max = month.value;
    const now = new Date(), years = new Set([now.getFullYear(),now.getFullYear()-1,now.getFullYear()-2]);
    const snapshot = api.monthlyShareSnapshot();
    for(const time of [...snapshot.sessions.map(s=>Number(s.startTime)),...snapshot.books.map(b=>new Date(b.finishDate+'T12:00').getTime())]) {
      const y = new Date(time).getFullYear();if(y>=1900&&y<=now.getFullYear())years.add(y);
    }
    for(const y of [...years].sort((a,b)=>b-a)) {const option=doc.createElement('option');option.value=y;option.textContent=y;year.append(option);}
    period.value = request?.period === 'year' || (!request && saved.period === 'year') ? 'year' : 'month';
    if(request?.period === 'month') month.value=request.key;
    year.value = request?.period === 'year' ? request.key : String(now.getFullYear());
    format.value = saved.format === "feed" ? "feed" : "story";
    look.value = ["paper", "night"].includes(saved.look) ? saved.look : "theme";
    covers.checked = saved.covers !== false;
    const buttons = [
      $("#recap-download"),
      $("#recap-share"),
      $("#recap-caption"),
    ];
    let generation = 0,
      file = null,
      caption = "",
      recap = null;
    const tell = (text) => {
      feedback.textContent = text;
    };
    const disable = (flag) => buttons.forEach((b) => (b.disabled = flag));
    async function render() {
      const revision = ++generation;
      file = null;
      disable(true);
      canvas.style.opacity = ".35";
      d.setAttribute("aria-busy", "true");
      tell("Preparando sua retrospectiva…");
      $("#recap-caption-fallback").hidden = true;
      try {
        const annual = period.value === 'year';
        $('#recap-month-label').hidden = annual;
        $('#recap-year-label').hidden = !annual;
        $('#recap-title').textContent = annual ? 'Meu ano em leituras' : 'Meu mês em leituras';
        $('.recap-actions>span').textContent = annual ? 'Seu ano merece uma história.' : 'Seu mês merece uma história.';
        if (!annual && !month.checkValidity()) throw Error("Escolha o mês atual ou um mês anterior.");
        recap = annual ? yearlyRecap(api.monthlyShareSnapshot(),year.value) : monthlyRecap(api.monthlyShareSnapshot(), month.value);
        const styles = getComputedStyle(doc.documentElement),
          accent = styles.getPropertyValue("--highlight").trim();
        const palette = recapPalette(look.value, accent, {
          dark: styles.colorScheme === "dark",
          background: styles.getPropertyValue("--ground").trim(),
        });
        // Draw into a separate canvas so an old cover load never overwrites a newer month.
        const buffer = doc.createElement("canvas");
        const blob = await drawRecap(buffer, recap, {
          branding:window.records.getItem("readtrack.shareBranding")==="true",
          format: format.value,
          palette,
          covers: covers.checked,
          name: name.value.trim().slice(0, 32),
        });
        if (revision !== generation || !d.isConnected) return;
        canvas.width = buffer.width;
        canvas.height = buffer.height;
        canvas.getContext("2d").drawImage(buffer, 0, 0);
        canvas.style.opacity = "1";
        file = new File(
          [blob],
          `readtrack-${recap.periodKey}-${format.value}.png`,
          { type: "image/png" },
        );
        caption = recapCaption(recap);
        const label = `${recap.period === "year" ? recap.year : recap.label+" de "+recap.year}. ${formatCount(recap.pages)} páginas, ${formatReadingTime(recap.duration)} de leitura, ${recap.bookCount} livros e ${recap.articleCount} artigos. ${recap.ranked.map((b) => b.title).join(". ")}`;
        canvas.setAttribute("aria-label", label);
        $(".recap-size").textContent =
          `1080 × ${format.value === "story" ? "1920" : "1350"} · PNG`;
        const summary = $("#recap-accessible");
        summary.replaceChildren();
        for (const [title, value] of [
          ["Páginas", recap.pages],
          ["Tempo", formatReadingTime(recap.duration)],
          ["Livros concluídos", recap.completedCount],
          ["Dias com atividade", recap.activeDays],
        ]) {
          const dt = doc.createElement("dt"),
            dd = doc.createElement("dd");
          dt.textContent = title;
          dd.textContent = value;
          summary.append(dt, dd);
        }
        window.records.setItem(
          key,
          JSON.stringify({
            period: period.value,
            format: format.value,
            look: look.value,
            covers: covers.checked,
          }),
        );
        tell(
          recap.sessions || recap.completedCount
            ? "Sua imagem está pronta."
            : "Este período ainda não tem atividade registrada. Você pode compartilhar o começo da sua jornada.",
        );
        disable(false);
      } catch (e) {
        if (revision === generation)
          tell(
            e.message || "Não foi possível preparar a imagem. Tente novamente.",
          );
      } finally {
        if (revision === generation) d.removeAttribute("aria-busy");
      }
    }
    $("#recap-download").onclick = () => {
      if (!file) return;
      download(file.name, file, "image/png");
      tell(
        "Imagem salva. Agora você pode publicá-la no Instagram ou em outra rede.",
      );
    };
    $("#recap-share").onclick = async () => {
      if (!file) return;
      try {
        if (
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            files: [file],
            title: recap.period === "year" ? "Meu ano no ReadTrack" : "Meu mês no ReadTrack",
          });
          tell("Imagem entregue ao compartilhamento do seu dispositivo.");
        } else {
          download(file.name, file, "image/png");
          tell(
            "A imagem foi salva. Abra sua rede social e selecione o arquivo para publicar.",
          );
        }
      } catch (e) {
        if (e.name === "AbortError")
          tell("Compartilhamento cancelado. Sua imagem continua pronta.");
        else
          tell(
            "Não foi possível compartilhar. Use Salvar imagem para baixar o PNG.",
          );
      }
    };
    $("#recap-caption").onclick = async () => {
      try {
        await navigator.clipboard.writeText(caption);
        tell("Legenda copiada. Você pode ajustar o texto antes de publicar.");
      } catch {
        const fallback = $("#recap-caption-fallback");
        fallback.hidden = false;
        fallback.querySelector("textarea").value = caption;
        fallback.querySelector("textarea").focus();
        fallback.querySelector("textarea").select();
        tell("Selecione e copie a legenda abaixo.");
      }
    };
    let typing;
    name.oninput = () => {
      clearTimeout(typing);
      generation++;
      file = null;
      disable(true);
      canvas.style.opacity = ".35";
      typing = setTimeout(render, 200);
    };
    for (const field of [period, month, year, format, look, covers]) field.onchange = render;
    const themeChanged = () => {
      if (look.value === "theme") render();
    };
    doc.defaultView.addEventListener("readtrack-theme", themeChanged);
    $("[data-recap-close]").onclick = () => d.close();
    d.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const focusable = [
        ...d.querySelectorAll("button,input,select,textarea,summary"),
      ].filter((el) => !el.disabled && el.getClientRects().length);
      const first = focusable[0],
        last = focusable.at(-1);
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    d.addEventListener(
      "close",
      () => {
        generation++;
        clearTimeout(typing);
        doc.defaultView.removeEventListener("readtrack-theme", themeChanged);
        d.remove();
        dialog = null;
        if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
      },
      { once: true },
    );
    d.showModal();
    render();
  }
}
