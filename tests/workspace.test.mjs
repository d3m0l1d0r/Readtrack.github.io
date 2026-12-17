import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWorkspace, safeWallpaper } from "../src/workspace-model.mjs";
import { activityYear } from "../src/reading-activity-model.mjs";
test("workspace preferences validate image sources and preserve safe configurable bounds", () => {
  const s = normalizeWorkspace({
    surface: "invalid",
    background: "custom",
    image: "https://tracker.invalid/picture.png",
    transparency: 99,
    shade: 0,
    layout: "injected",
    calendar: "dots",
  });
  assert.equal(s.surface, "soft");
  assert.equal(s.background, "none");
  assert.equal(s.image, "");
  assert.equal(s.transparency, 40);
  assert.equal(s.shade, 70);
  assert.equal(s.layout, "blocks");
  assert.equal(s.calendar, "dots");
  for (const value of [
    "javascript:alert(1)",
    "data:image/svg+xml,<svg/>",
    "url(https://evil.invalid)",
  ])
    assert.equal(safeWallpaper(value), "");
  assert.equal(
    safeWallpaper("data:image/png;base64,aGVsbG8="),
    "data:image/png;base64,aGVsbG8=",
  );
  assert(normalizeWorkspace(null).heatmap);
});
test("annual activity uses complete local calendar dates, duplicate protection and existing intensity thresholds", () => {
  const now = new Date(2024, 11, 31, 23, 59),
    stamp = (m, d) => new Date(2024, m, d, 10).getTime();
  const s = [
    { id: "a", startTime: stamp(1, 29), pagesRead: 10, duration: 14 * 60000 },
    { id: "a", startTime: stamp(1, 29), pagesRead: 10, duration: 14 * 60000 },
    { id: "b", startTime: stamp(2, 1), pagesRead: 20, duration: 15 * 60000 },
    { id: "c", startTime: stamp(2, 2), pagesRead: 30, duration: 60 * 60000 },
    { id: "d", startTime: stamp(2, 3), pagesRead: 5, duration: 0 },
    { id: "bad", startTime: "invalid", pagesRead: 999 },
  ];
  const year = activityYear(s, 2024, now);
  assert.equal(year.days.length, 366);
  assert.equal(year.activeDays, 4);
  assert.equal(year.pages, 65);
  assert.equal(year.days.find((d) => d.date === "2024-02-29").level, 1);
  assert.equal(year.days.find((d) => d.date === "2024-03-01").level, 2);
  assert.equal(year.days.find((d) => d.date === "2024-03-02").level, 3);
  assert.equal(year.days.find((d) => d.date === "2024-03-03").level, 1);
  assert.equal(year.days[0].level, 0);
  assert.throws(() => activityYear([], 2025, now));
});
