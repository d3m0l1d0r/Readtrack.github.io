import { formatCount, formatReadingTime } from "./reading-recap-model.mjs";
import { safeCover } from "./validation.js";
const serif = 'Georgia, "Times New Roman", serif',
  sans = "Arial, sans-serif";
function rgb(hex) {
  const v = hex.replace("#", "");
  return v.match(/../g).map((s) => parseInt(s, 16));
}
const mix = (a, b, t) =>
  "#" +
  rgb(a)
    .map((n, i) =>
      Math.round(n * (1 - t) + rgb(b)[i] * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
function luminance(hex) {
  return rgb(hex).reduce((n, c, i) => {
    c /= 255;
    return (
      n +
      (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) *
        [0.2126, 0.7152, 0.0722][i]
    );
  }, 0);
}
const inkFor = (color) => (luminance(color) > 0.3 ? "#101713" : "#ffffff");
export function recapPalette(style, accent, theme) {
  if (!/^#[\da-f]{6}$/i.test(accent)) accent = "#3b82f6";
  const bg =
    style === "paper"
      ? "#f1efe9"
      : style === "night"
        ? "#101512"
        : theme.dark
          ? theme.background || "#101512"
          : "#f1efe9";
  const dark = luminance(bg) < 0.25,
    ink = dark ? "#f4f4ed" : "#17231c";
  const panel = mix(bg, ink, dark ? 0.065 : 0.045);
  const contrast = (a, b) =>
    (Math.max(luminance(a), luminance(b)) + 0.05) /
    (Math.min(luminance(a), luminance(b)) + 0.05);
  let accentMix = dark ? 0.15 : 0.35,
    emphasis = mix(accent, ink, accentMix);
  while (contrast(emphasis, bg) < 4.5 && accentMix < 1) {
    accentMix = Math.min(1, accentMix + 0.05);
    emphasis = mix(accent, ink, accentMix);
  }
  let mutedMix = 0.3,
    muted = mix(ink, bg, mutedMix);
  while (contrast(muted, panel) < 4.5 && mutedMix > 0) {
    mutedMix = Math.max(0, mutedMix - 0.05);
    muted = mix(ink, bg, mutedMix);
  }
  return {
    bg,
    ink,
    accent: emphasis,
    muted,
    panel,
    rule: mix(bg, ink, 0.18),
    dark,
  };
}
function rounded(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
function font(ctx, size, weight = 400, family = sans) {
  ctx.font = `${weight} ${size}px ${family}`;
}
function line(ctx, value, x, y, maxWidth) {
  let s = String(value).slice(0, 512);
  if (ctx.measureText(s).width > maxWidth) {
    let low = 0,
      high = s.length;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (ctx.measureText(s.slice(0, middle) + "…").width <= maxWidth)
        low = middle;
      else high = middle - 1;
    }
    s = s.slice(0, low).replace(/[\uD800-\uDBFF]$/, "") + "…";
  }
  ctx.fillText(s, x, y);
  return s;
}
function wrap(ctx, value, x, y, width, maxLines = 2, leading = 32) {
  const words = String(value).slice(0, 1000).replace(/\s+/g, " ").split(" ");
  let row = "",
    lines = [];
  for (const word of words) {
    if (row && ctx.measureText(row + " " + word).width > width) {
      lines.push(row);
      row = word;
    } else row = row ? row + " " + word : word;
  }
  if (row) lines.push(row);
  for (let i = 0; i < Math.min(maxLines, lines.length); i++)
    line(
      ctx,
      i === maxLines - 1 && lines.length > maxLines
        ? lines.slice(i).join(" ")
        : lines[i],
      x,
      y + i * leading,
      width,
    );
}
function book(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(16, 9);
  ctx.quadraticCurveTo(10, 5, 3, 6);
  ctx.lineTo(3, 24);
  ctx.quadraticCurveTo(10, 23, 16, 27);
  ctx.quadraticCurveTo(22, 23, 29, 24);
  ctx.lineTo(29, 6);
  ctx.quadraticCurveTo(22, 5, 16, 9);
  ctx.lineTo(16, 27);
  ctx.stroke();
  ctx.restore();
}
async function loadCover(value) {
  if (!safeCover(value)) return null;
  return new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => {
      image.src = "";
      resolve(null);
    }, 4000);
    image.onload = () => {
      clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    image.src = value;
  });
}
export async function drawRecap(canvas, recap, options) {
  const story = options.format === "story",
    height = story ? 1920 : 1350;
  canvas.width = 1080;
  canvas.height = height;
  const c = canvas.getContext("2d"),
    p = options.palette,
    margin = 80,
    width = 920;
  c.fillStyle = p.bg;
  c.fillRect(0, 0, 1080, height);
  // A single arc and one small circle provide the recurring geometric motif.
  c.strokeStyle = p.rule;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(1060, story ? 220 : 100, 330, Math.PI * 0.65, Math.PI * 1.6);
  c.stroke();
  c.fillStyle = p.accent;
  c.beginPath();
  c.arc(976, story ? 163 : 69, 7, 0, Math.PI * 2);
  c.fill();
  const header = story ? 184 : 94;
  c.fillStyle = p.muted;
  font(c, 23, 600);
  c.fillText("MINHA RETROSPECTIVA", margin, header);
  book(c, 900, header - 31, 42, p.ink);
  c.fillStyle = p.ink;
  const month =
    recap.label[0].toLocaleUpperCase("pt-BR") + recap.label.slice(1) + (recap.period === "year" ? "" : ".");
  font(c, story ? 112 : 94, 400, serif);
  line(c, month, margin, header + (story ? 123 : 104), 920);
  font(c, 24, 400);
  c.fillStyle = p.muted;
  c.fillText(
    (recap.period === "year" ? "Meu ano em leituras" : String(recap.year)) + (options.name ? "  /  " + options.name : ""),
    margin,
    header + (story ? 174 : 147),
  );
  const heroY = story ? 408 : 300,
    coverW = story ? 258 : 218,
    coverH = story ? 358 : 304;
  const cover =
    options.covers && recap.ranked[0]
      ? await loadCover(recap.ranked[0].cover)
      : null;
  rounded(c, margin, heroY, coverW, coverH, 22, p.panel);
  if (cover) {
    c.save();
    c.beginPath();
    c.roundRect(margin, heroY, coverW, coverH, 22);
    c.clip();
    const scale = Math.min(coverW / cover.width, coverH / cover.height);
    const w = cover.width * scale,
      h = cover.height * scale;
    c.drawImage(
      cover,
      margin + (coverW - w) / 2,
      heroY + (coverH - h) / 2,
      w,
      h,
    );
    c.restore();
  } else {
    book(
      c,
      margin + (coverW - 104) / 2,
      heroY + coverH / 2 - 66,
      104,
      p.accent,
    );
    font(c, 17, 600);
    c.fillStyle = p.muted;
    c.textAlign = "center";
    c.fillText("READTRACK", margin + coverW / 2, heroY + coverH - 39);
    c.textAlign = "left";
  }
  const listX = margin + coverW + 40,
    listWidth = 1000 - listX,
    rowHeight = story ? 71 : 60;
  font(c, 18, 600);
  c.fillStyle = p.muted;
  c.fillText("LEITURAS EM DESTAQUE", listX, heroY - 16);
  if (!recap.ranked.length) {
    font(c, story ? 36 : 30, 400, serif);
    c.fillStyle = p.ink;
    wrap(c, "Seu próximo capítulo.", listX, heroY + 65, listWidth, 2, 42);
    font(c, 24);
    c.fillStyle = p.muted;
    wrap(
      c,
      `Ainda não há leituras registradas neste ${recap.period === "year" ? "ano" : "mês"}.`,
      listX,
      heroY + 170,
      listWidth,
      3,
      32,
    );
  }
  recap.ranked.forEach((item, i) => {
    const y = heroY + 27 + i * rowHeight;
    c.fillStyle = p.accent;
    font(c, 20, 600);
    c.fillText(String(i + 1).padStart(2, "0"), listX, y);
    const tx = listX + 42;
    c.fillStyle = p.ink;
    font(c, story ? 26 : 23, 600);
    line(c, item.title, tx, y, listWidth - 42);
    c.fillStyle = p.muted;
    font(c, story ? 20 : 18);
    const activity = item.pages
      ? formatCount(item.pages) + " pág."
      : item.duration
        ? formatReadingTime(item.duration)
        : item.completed
          ? "Concluído"
          : "";
    line(
      c,
      [item.author, activity].filter(Boolean).join(" · "),
      tx,
      y + (story ? 30 : 27),
      listWidth - 42,
    );
  });
  const metricY = story ? 836 : 655,
    metricH = story ? 270 : 210;
  rounded(c, margin, metricY, width, metricH, 36, p.ink);
  const onInk = inkFor(p.ink);
  c.fillStyle = onInk;
  let numberSize = story ? 116 : 96;
  const pagesText = formatCount(recap.pages);
  font(c, numberSize, 600);
  while (c.measureText(pagesText).width > 830 && numberSize > 36)
    font(c, --numberSize, 600);
  c.fillText(pagesText, margin + 40, metricY + (story ? 132 : 110));
  font(c, 28);
  c.fillText("páginas registradas", margin + 42, metricY + (story ? 181 : 144));
  const bookLabel = `${recap.bookCount} ${recap.bookCount === 1 ? "livro" : "livros"} no ${recap.period === "year" ? "ano" : "mês"}${recap.articleCount ? " · " + recap.articleCount + " " + (recap.articleCount === 1 ? "artigo" : "artigos") : ""}`;
  font(c, 23);
  line(c, bookLabel, margin + 42, metricY + metricH - 31, 600);
  c.textAlign = "right";
  c.fillText(
    new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(
      recap.average,
    ) + " pág./dia",
    margin + width - 40,
    metricY + metricH - 31,
  );
  c.textAlign = "left";
  const statY = metricY + metricH + (story ? 44 : 28),
    statH = story ? 128 : 100,
    gap = 16,
    statW = (width - 2 * gap) / 3;
  const stats = [
    [formatReadingTime(recap.duration), "tempo de leitura"],
    [String(recap.activeDays), "dias com atividade"],
    [String(recap.completedCount), "livros concluídos"],
  ];
  stats.forEach(([v, label], i) => {
    const x = margin + i * (statW + gap);
    rounded(c, x, statY, statW, statH, 24, p.panel);
    c.fillStyle = p.ink;
    font(c, story ? 40 : 34, 600);
    line(c, v, x + 24, statY + (story ? 58 : 46), statW - 48);
    font(c, 19);
    c.fillStyle = p.muted;
    line(c, label, x + 24, statY + statH - 25, statW - 48);
  });
  const favoriteY = statY + statH + (story ? 48 : 28),
    favoriteH = story ? 190 : 164;
  const favorites = [
    ["AUTORIA EM DESTAQUE", recap.favoriteAuthor || "Não informada"],
    ["CATEGORIA MAIS LIDA", recap.favoriteCategory || "Não informada"],
  ];
  favorites.forEach(([label, value], i) => {
    const x = margin + i * 472;
    rounded(c, x, favoriteY, 448, favoriteH, 28, p.panel);
    c.fillStyle = p.muted;
    font(c, 18, 600);
    c.fillText(label, x + 26, favoriteY + 39);
    c.fillStyle = p.ink;
    font(c, story ? 36 : 32, 400, serif);
    wrap(c, value, x + 26, favoriteY + (story ? 93 : 83), 396, 2, 42);
  });
  if(options.branding===true){
  const footer = story ? 1690 : 1254;
  c.strokeStyle = p.rule;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(margin, footer - 34);
  c.lineTo(1000, footer - 34);
  c.stroke();
  book(c, margin, footer - 6, 40, p.accent);
  c.fillStyle = p.ink;
  font(c, 30, 600);
  c.fillText("ReadTrack", margin + 56, footer + 22);
  c.textAlign = "right";
  font(c, 18);
  c.fillStyle = p.muted;
  c.fillText("d3m0l1d0r.github.io/Readtrack.github.io", 1000, footer + 19);
  c.textAlign = "left";
  font(c, 21);
  c.fillText("Um capítulo de cada vez.", margin, footer + 66);
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(Error("Não foi possível gerar a imagem.")),
      "image/png",
    ),
  );
}
