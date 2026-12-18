import { activityLevel } from "./activity-scale.mjs";
export const activityDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const positive = (value) =>
  Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
export function activityYear(sessions, year, now = new Date()) {
  if (!Number.isInteger(year) || year < 1900 || year > now.getFullYear())
    throw Error("Ano inválido.");
  const start = new Date(year, 0, 1),
    end = new Date(year + 1, 0, 1),
    map = {},
    seen = new Set();
  let pages = 0,
    duration = 0;
  for (const s of sessions || []) {
    const time = Number(s.startTime);
    if (!Number.isFinite(time) || time < +start || time >= +end || time > +now)
      continue;
    if (s.id && seen.has(s.id)) continue;
    if (s.id) seen.add(s.id);
    const p = Math.floor(positive(s.pagesRead)),
      ms = positive(s.duration);
    if (!p && !ms) continue;
    const key = activityDate(new Date(time)),
      day =
        map[key] ||
        (map[key] = { pages: 0, duration: 0, sessions: 0, pomodoroSessions: 0, level: 0 });
    day.pages += p;
    day.duration += ms;
    day.sessions++;
    if (s.source !== "manual") day.pomodoroSessions++;
    pages += p;
    duration += ms;
  }
  for (const day of Object.values(map)) {
    day.level = activityLevel(day.duration, day.pages);
  }
  const days = [];
  for (
    let date = new Date(start);
    date < end;
    date.setDate(date.getDate() + 1)
  ) {
    const key = activityDate(date);
    days.push({
      date: key,
      future: date > now,
      ...(map[key] || { pages: 0, duration: 0, sessions: 0, pomodoroSessions: 0, level: 0 }),
    });
  }
  return {
    year,
    days,
    pages,
    duration,
    activeDays: Object.keys(map).length,
    offset: (start.getDay() + 6) % 7,
    weeks: Math.ceil((((start.getDay() + 6) % 7) + days.length) / 7),
  };
}
