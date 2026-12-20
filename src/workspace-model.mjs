export const WORKSPACE_KEY = "readtrack.workspace.v1";
export const defaults = Object.freeze({
  version: 3,
  surface: "solid",
  libraryView: "shelves",
  background: "none",
  image: "",
  transparency: 0,
  shade: 78,
  layout: "blocks",
  calendar: "squares",
  calendarPosition: "right",
  calendarPalette: "theme",
  showCalendar: true,
  showDate: false,
  showClock: false,
  showTime: false,
  showWeek: true,
  showMetrics: false,
  showGoals: true,
  showLast: true,
  showContinue: true,
  heatmap: true,
  recapInvitations: true,
});
const one = (value, values, fallback) =>
  values.includes(value) ? value : fallback;
const clamp = (value, min, max, fallback) =>
  Number.isFinite(Number(value))
    ? Math.min(max, Math.max(min, Number(value)))
    : fallback;
export const safeWallpaper = (value) =>
  typeof value === "string" &&
  value.length <= 3 * 1024 * 1024 &&
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
    ? value
    : "";
export function normalizeWorkspace(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  return {
    version: 3,
    surface: "solid",
    libraryView: one(input.libraryView,["shelves","cards"],"shelves"),
    background: "none",
    image: "",
    transparency: 0,
    shade: 78,
    layout: one(input.layout, ["blocks", "classic"], "blocks"),
    calendar: "squares",
    calendarPosition: one(input.calendarPosition, ["left", "right", "bottom"], "right"),
    calendarPalette: one(input.calendarPalette, ["theme", "mono"], "theme"),
    ...Object.fromEntries(["showCalendar", "showWeek", "showGoals", "showLast", "showContinue"].map(key => [key, input[key] !== false])),
    showMetrics: false,
    showDate: input.showDate === true,
    showClock: input.showClock === true,
    showTime: input.showTime === true,
    heatmap: input.heatmap !== false,
    recapInvitations: input.recapInvitations !== false,
  };
}
