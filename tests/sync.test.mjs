import test from "node:test";
import assert from "node:assert/strict";
import { reconcile, shared } from "../src/merge.mjs";
const lib = (books) => ({ readtrack_v1: JSON.stringify({ books }) });
test("merge independent fields and delete unchanged records", () => {
  const book = { id: "1", title: "A", currentPage: 1 };
  const { data, conflict } = reconcile(
    lib([book, { id: "2" }]),
    lib([{ ...book, currentPage: 5 }]),
    lib([{ ...book, title: "B" }, { id: "2" }]),
  );
  assert.deepEqual(data, lib([{ id: "1", title: "B", currentPage: 5 }]));
  assert.equal(conflict, false);
});
test("same field conflict uses server and signals recovery copy", () => {
  const values = ["A", "B", "C"].map((title) => lib([{ id: "1", title }]));
  const merged = reconcile(...values);
  assert.equal(merged.conflict, true);
  assert.deepEqual(merged.data, values[2]);
});
test("disjoint bookmarks converge; reject unshared keys", () => {
  const marks = (v) => ({ "bookmarks.abc": JSON.stringify(v) });
  assert.deepEqual(
    reconcile(marks([1]), marks([2]), marks([1, 3])).data,
    marks([3, 2]),
  );
  assert.equal(shared("readtrack_timer"), false);
  assert.throws(() => reconcile({}, {}, { schema: "1" }));
});
