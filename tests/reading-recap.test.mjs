import test from "node:test";
import assert from "node:assert/strict";
import {
  monthlyRecap,
  recapCaption,
  monthBounds,
} from "../src/reading-recap-model.mjs";
const now = new Date(2026, 11, 15, 12);
const library = () => ({
  books: [
    {
      id: "a",
      title: "Livro A",
      author: "Autora A",
      category: "História",
      status: "done",
      finishDate: "2026-12-10",
    },
    { id: "b", title: "Livro B", author: "Autor B", category: "Ciências" },
  ],
  articles: [
    { id: "c", title: "Artigo C", author: "Autora C", category: "Ciências" },
  ],
  sessions: [],
});
const session = (id, bookId, day, pages, minutes) => ({
  id,
  bookId,
  startTime: new Date(2026, 11, day, 10).getTime(),
  pagesRead: pages,
  duration: minutes * 60000,
});
test("monthly recap uses local month boundaries and ignores future and invalid activity", () => {
  const s = library();
  s.sessions = [
    session("old", "a", 0, 900, 500),
    session("first", "a", 1, 20, 30),
    session("last", "b", 15, 40, 60),
    session("future", "b", 16, 900, 500),
    { id: "invalid", startTime: "invalid", pagesRead: 999 },
    session("negative", "b", 2, -10, -10),
  ];
  const r = monthlyRecap(s, "2026-12", now);
  assert.equal(r.pages, 60);
  assert.equal(r.duration, 90 * 60000);
  assert.equal(r.activeDays, 2);
  assert.equal(r.bookCount, 2);
  assert.equal(r.completedCount, 1);
  assert.equal(r.average, 4);
  assert.equal(r.ranked[0].id, "b");
  assert.equal(r.favoriteCategory, "Ciências");
  assert.throws(() => monthlyRecap(s, "2027-01", now));
  assert.throws(() => monthlyRecap(s, "2026-13", now));
  assert.throws(() => monthBounds("0000-12"));
});
test("repeated session IDs are counted once and articles are not labeled as books", () => {
  const s = library();
  s.sessions = [session("one", "c", 2, 50, 20), session("one", "c", 2, 50, 20)];
  const r = monthlyRecap(s, "2026-12", now);
  assert.equal(r.pages, 50);
  assert.equal(r.sessions, 1);
  assert.equal(r.articleCount, 1);
  assert.equal(r.bookCount, 1);
  assert.equal(r.ranked[0].kind, "article");
  assert.equal(r.ranked[1].completed, true);
});
test("historical averages use all days and unknown books retain only their recorded totals", () => {
  const s = library();
  s.sessions = [
    {
      id: "nov",
      bookId: "removed",
      startTime: new Date(2026, 10, 15, 10).getTime(),
      pagesRead: 90,
      duration: 600000,
    },
  ];
  const r = monthlyRecap(s, "2026-11", now);
  assert.equal(r.average, 3);
  assert.equal(r.elapsedDays, 30);
  assert.equal(r.pages, 90);
  assert.equal(r.ranked.length, 0);
  assert.equal(r.completedCount, 0);
  assert.equal(monthBounds("2024-02").days, 29);
});
test("empty months have no invented achievements, captions contain actual titles and no private notes", () => {
  const s = library();
  s.sessions = [
    { ...session("one", "a", 1, 10, 20), comment: "PRIVATE_COMMENT" },
  ];
  const r = monthlyRecap(s, "2026-12", now),
    caption = recapCaption(r);
  assert(caption.includes("Livro A"));
  assert(caption.includes("#MeuMesNoReadTrack"));
  assert(!caption.includes("PRIVATE_COMMENT"));
  const empty = monthlyRecap({}, "2026-11", now);
  assert.equal(empty.pages, 0);
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.favoriteAuthor, "");
});

test("social captions stay within Instagram length with unusually long metadata", () => {
  const data = {
    books: Array.from({ length: 5 }, (_, i) => ({
      id: "long" + i,
      title: "Long title ".repeat(500),
      author: "Author ".repeat(500),
      status: "done",
      finishDate: "2026-11-05",
    })),
    sessions: [],
  };
  const caption = recapCaption(monthlyRecap(data, "2026-11", now));
  assert(caption.length <= 2200);
  assert(caption.includes("…"));
});
