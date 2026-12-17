import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
const result = await build({
  entryPoints: ["src/reading-recap-canvas.js"],
  bundle: true,
  format: "esm",
  write: false,
});
const { recapPalette } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].text).toString("base64")
);
const lum = (hex) =>
  hex
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .reduce(
      (n, c, i) =>
        n +
        (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) *
          [0.2126, 0.7152, 0.0722][i],
      0,
    );
const contrast = (a, b) =>
  (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
test("recap labels and accent remain legible across app colors and three share styles", () => {
  const themes = [
    "#000000",
    "#0f172a",
    "#141e1b",
    "#f5efe6",
    "#f8fafc",
    "#ffffff",
    "#f7f4ed",
    "#eee3cf",
    "#1b1e20",
  ];
  for (const background of themes)
    for (const accent of [
      "#60A5FA",
      "#4ADE80",
      "#C4B5FD",
      "#FBBF24",
      "#FDA4AF",
      "#18181B",
    ])
      for (const style of ["theme", "paper", "night"]) {
        const p = recapPalette(style, accent, {
          background,
          dark: lum(background) < 0.25,
        });
        assert(contrast(p.ink, p.bg) >= 4.5);
        assert(contrast(p.muted, p.panel) >= 4.5);
        assert(contrast(p.accent, p.bg) >= 4.5);
      }
});
