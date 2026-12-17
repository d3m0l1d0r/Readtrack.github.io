export const WORKSPACE_KEY = "readtrack.workspace.v1";
export const defaults = Object.freeze({
  surface: "soft",
  background: "none",
  image: "",
  transparency: 24,
  shade: 78,
  layout: "blocks",
  calendar: "squares",
  heatmap: true,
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
  const image = safeWallpaper(input.image),
    background = one(
      input.background,
      ["none", "mountains", "forest", "light", "custom"],
      "none",
    );
  return {
    surface: one(input.surface, ["soft", "solid", "glass"], "soft"),
    background: background === "custom" && !image ? "none" : background,
    image,
    transparency: clamp(input.transparency, 0, 40, 24),
    shade: clamp(input.shade, 70, 95, 78),
    layout: one(input.layout, ["blocks", "classic"], "blocks"),
    calendar: one(input.calendar, ["squares", "dots"], "squares"),
    heatmap: input.heatmap !== false,
  };
}
