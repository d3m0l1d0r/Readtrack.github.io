import test from "node:test";
import assert from "node:assert/strict";
import { normalizeWorkspace, safeWallpaper } from "../src/workspace-model.mjs";
import { activityLevel } from "../src/activity-scale.mjs";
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
  assert.equal(s.surface, "solid");
  assert.equal(s.background, "none");
  assert.equal(s.image, "");
  assert.equal(s.transparency, 0);
  assert.equal(s.shade, 78);
  assert.equal(s.layout, "blocks");
  assert.equal(s.calendar, "squares");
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
  assert.equal(year.days.find((d) => d.date === "2024-03-02").level, 4);
  assert.equal(year.days.find((d) => d.date === "2024-03-03").level, 1);
  assert.equal(year.days[0].level, 0);
  assert.throws(() => activityYear([], 2025, now));
});

test("overview preferences migrate dot calendars and validate layout and widget switches", () => {
  const prefs=normalizeWorkspace({calendar:"dots",calendarPosition:"bottom",calendarPalette:"mono",showCalendar:false,showWeek:false,showMetrics:false,showClock:true,showDate:true,showTime:true});
  assert.equal(prefs.calendar,"squares");assert.equal(prefs.calendarPosition,"bottom");assert.equal(prefs.calendarPalette,"mono");
  assert.equal(normalizeWorkspace({showMetrics:true}).showMetrics,false);
  assert.equal(prefs.showCalendar,false);assert.equal(prefs.showWeek,false);assert.equal(prefs.showMetrics,false);
  assert.equal(prefs.showClock,true);assert.equal(prefs.showDate,true);assert.equal(prefs.showTime,true);
  assert.equal(normalizeWorkspace({calendarPosition:"injected",calendarPalette:"remote"}).calendarPosition,"right");
});

test("five activity shades have exact shared boundaries and a neutral no-reading day", () => {
  assert.deepEqual([0,14,15,29,30,59,60,119,120,300].map(minutes=>activityLevel(minutes*60000)),[0,1,2,2,3,3,4,4,5,5]);
  assert.equal(activityLevel(0,1),1);assert.equal(activityLevel(-1,-1),0);
});

test("legacy decorative preferences migrate to an opaque surface without changing library view",()=>{
 assert.equal(normalizeWorkspace({surface:"soft"}).surface,"solid");
 assert.equal(normalizeWorkspace({version:2,surface:"soft"}).surface,"solid");
 assert.equal(normalizeWorkspace({surface:"solid"}).surface,"solid");
 assert.equal(normalizeWorkspace({libraryView:"cards"}).libraryView,"cards");
 assert.equal(normalizeWorkspace({libraryView:"bad"}).libraryView,"shelves");
});
test('obsolete visual settings migrate without changing functional widgets',()=>{
 const old={version:2,surface:'glass',background:'custom',image:'data:image/png;base64,aGVsbG8=',transparency:40,shade:95,showGoals:false,showCalendar:false,calendarPosition:'left',libraryView:'cards'};
 const next=normalizeWorkspace(old);
 assert.equal(next.surface,'solid');assert.equal(next.background,'none');assert.equal(next.image,'');assert.equal(next.transparency,0);
 assert.equal(next.showGoals,false);assert.equal(next.showCalendar,false);assert.equal(next.calendarPosition,'left');assert.equal(next.libraryView,'cards');
 assert.equal(old.image,'data:image/png;base64,aGVsbG8=');
 assert.deepEqual(normalizeWorkspace(next),next);
});
