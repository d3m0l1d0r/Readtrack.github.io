const number = (value) =>
  Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
const text = (value) => (typeof value === "string" ? value.trim() : "");
const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const currentMonth = (now = new Date()) => dayKey(now).slice(0, 7);
export function monthBounds(month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    throw Error("Escolha um mês válido.");
  const [year, m] = month.split("-").map(Number);
  if (year < 1900 || year > 9998) throw Error("Escolha um mês válido.");
  return {
    start: new Date(year, m - 1, 1).getTime(),
    end: new Date(year, m, 1).getTime(),
    days: new Date(year, m, 0).getDate(),
  };
}
export function yearBounds(year) {
  const value = String(year);
  if (!/^\d{4}$/.test(value) || +value < 1900 || +value > 9998) throw Error("Escolha um ano válido.");
  return {start:new Date(+value,0,1).getTime(),end:new Date(+value+1,0,1).getTime(),days:(Date.UTC(+value+1,0,1)-Date.UTC(+value,0,1))/86400000};
}
export function monthlyRecap(state, month, now = new Date()) {
  const bounds = monthBounds(month);
  if (month > currentMonth(now)) throw Error("Escolha o mês atual ou um mês anterior.");
  return periodRecap(state, month, bounds, false, now);
}
export function yearlyRecap(state, year, now = new Date()) {
  const bounds = yearBounds(year);
  if (+year > now.getFullYear()) throw Error("Escolha o ano atual ou um ano anterior.");
  return periodRecap(state, String(year), bounds, true, now);
}
function periodRecap(state, period, bounds, annual, now) {
  const books = Array.isArray(state.books) ? state.books : [],
    articles = Array.isArray(state.articles) ? state.articles : [];
  const library = new Map(
    [
      ...books.map((b) => ({ ...b, kind: "book" })),
      ...articles.map((b) => ({ ...b, kind: "article" })),
    ].map((b) => [b.id, b]),
  );
  const activity = new Map(),
    days = new Set(),
    seen = new Set();
  let pages = 0,
    duration = 0,
    sessions = 0,
    pomodoros = 0;
  for (const s of state.sessions || []) {
    const time = Number(s.startTime);
    if (
      !Number.isFinite(time) ||
      time < bounds.start ||
      time >= bounds.end ||
      time > now.getTime()
    )
      continue;
    if (s.id && seen.has(s.id)) continue;
    if (s.id) seen.add(s.id);
    const p = Math.floor(number(s.pagesRead)),
      ms = number(s.duration),
      cycles = s.source === "manual" ? 0 : Math.floor(number(s.pomodoroCycles));
    if (!p && !ms && !cycles) continue;
    pages += p;
    duration += ms;
    pomodoros += cycles;
    sessions++;
    days.add(dayKey(new Date(time)));
    if (s.bookId && (p || ms)) {
      const row = activity.get(s.bookId) || {
        id: s.bookId,
        pages: 0,
        duration: 0,
        last: 0,
      };
      row.pages += p;
      row.duration += ms;
      row.last = Math.max(row.last, time);
      activity.set(s.bookId, row);
    }
  }
  const completed = books.filter(
    (b) =>
      b.status === "done" &&
      /^\d{4}-\d{2}-\d{2}$/.test(b.finishDate || "") &&
      (b.finishDate || "").slice(0, annual ? 4 : 7) === period &&
      new Date(b.finishDate + "T12:00:00").getDate() ===
        Number(b.finishDate.slice(-2)) &&
      b.finishDate <= dayKey(now),
  );
  for (const b of completed)
    if (!activity.has(b.id))
      activity.set(b.id, {
        id: b.id,
        pages: 0,
        duration: 0,
        last: new Date(b.finishDate + "T12:00:00").getTime(),
      });
  const ranked = [...activity.values()]
    .filter((row) => library.has(row.id))
    .map((row) => {
      const b = library.get(row.id);
      return {
        ...row,
        title: text(b.title) || "Sem título",
        author: text(b.author),
        category: text(b.category),
        cover: typeof b.cover === "string" ? b.cover : "",
        kind: b.kind,
        completed: completed.some((c) => c.id === b.id),
      };
    })
    .sort(
      (a, b) =>
        b.pages - a.pages ||
        b.duration - a.duration ||
        b.last - a.last ||
        a.title.localeCompare(b.title, "pt-BR"),
    );
  const countKind = (kind) =>
    [...activity.keys()].filter((id) => library.get(id)?.kind === kind).length;
  function favorite(field) {
    const values = new Map();
    for (const r of ranked) {
      const name = r[field];
      if (!name) continue;
      const key = name.toLocaleLowerCase("pt-BR");
      const value = values.get(key) || {
        name,
        pages: 0,
        duration: 0,
        count: 0,
      };
      value.pages += r.pages;
      value.duration += r.duration;
      value.count++;
      values.set(key, value);
    }
    return (
      [...values.values()].sort(
        (a, b) =>
          b.pages - a.pages ||
          b.duration - a.duration ||
          b.count - a.count ||
          a.name.localeCompare(b.name, "pt-BR"),
      )[0]?.name || ""
    );
  }
  const elapsedDays = annual
    ? (+period === now.getFullYear() ? (Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(now.getFullYear(),0,1))/86400000+1 : bounds.days)
    : (period === currentMonth(now) ? now.getDate() : bounds.days);
  return {
    month: annual ? null : period,
    period: annual ? "year" : "month",
    periodKey: period,
    label: annual ? period : new Date(bounds.start).toLocaleDateString("pt-BR", {
      month: "long",
    }),
    year: Number(period.slice(0, 4)),
    pages,
    duration,
    sessions,
    pomodoros,
    activeDays: days.size,
    average: pages / elapsedDays,
    elapsedDays,
    bookCount: countKind("book"),
    articleCount: countKind("article"),
    completedCount: new Set(completed.map((b) => b.id)).size,
    ranked: ranked.slice(0, 5),
    favoriteAuthor: favorite("author"),
    favoriteCategory: favorite("category"),
  };
}
export const formatCount = (n) =>
  new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(n);
export function formatReadingTime(ms) {
  const mins = Math.floor(ms / 60000);
  return mins >= 60
    ? Math.floor(mins / 60) + "h" + (mins % 60 ? " " + (mins % 60) + "min" : "")
    : mins + "min";
}
export function recapCaption(recap) {
  const short = (value, max) => {
    const s = String(value).replace(/\s+/g, " ").trim();
    return s.length > max
      ? s.slice(0, max).replace(/[\uD800-\uDBFF]$/, "") + "…"
      : s;
  };
  const items = recap.ranked.map(
    (b, i) =>
      `${i + 1}. ${short(b.title, 160)}${b.author ? " — " + short(b.author, 100) : ""}`,
  );
  return [
    recap.period === "year" ? `Meu ano de ${recap.year} no ReadTrack.` : `Meu mês de ${recap.label} de ${recap.year} no ReadTrack.`,
    `${formatCount(recap.pages)} páginas registradas · ${formatReadingTime(recap.duration)} de leitura · ${recap.activeDays} dias com atividade.`,
    `${recap.bookCount} ${recap.bookCount === 1 ? "livro" : "livros"} no ${recap.period === "year" ? "ano" : "mês"}${recap.articleCount ? " e " + recap.articleCount + " " + (recap.articleCount === 1 ? "artigo" : "artigos") : ""}.`,
    items.length
      ? "Minhas leituras em destaque\n" + items.join("\n")
      : "Meu próximo capítulo começa aqui.",
    recap.period === "year" ? "Qual leitura marcou o seu ano?" : "Qual leitura marcou o seu mês?",
    "https://d3m0l1d0r.github.io/",
    recap.period === "year" ? "#MeuAnoNoReadTrack #ReadTrack #Leitura" : "#MeuMesNoReadTrack #ReadTrack #Leitura",
  ].join("\n\n");
}
