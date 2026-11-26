import { test } from "node:test";
import assert from "node:assert/strict";
import { loadBooks, saveBooks, STORAGE_KEY } from "../src/storage.js";

function fake(initial, { throwOnSet = false } = {}) {
  const map = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]]);
  const calls = { setItem: 0 };
  return {
    map,
    calls,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      calls.setItem++;
      if (throwOnSet) throw new Error("QuotaExceededError");
      map.set(k, v);
    },
  };
}

const book = { id: "a", title: "T", author: "A", read: false };

test("missing key is an empty list with no problem", () => {
  assert.deepEqual(loadBooks(fake()), { books: [] });
});

test("loads a saved v1 entry", () => {
  assert.deepEqual(loadBooks(fake(JSON.stringify([book]))), { books: [book] });
});

test("bad JSON gives a problem and no setItem call", () => {
  const s = fake("{not json");
  const r = loadBooks(s);
  assert.deepEqual(r.books, []);
  assert.ok(r.problem);
  assert.equal(s.calls.setItem, 0);
});

test("a non-array gives a problem and no setItem call", () => {
  for (const raw of ['{"a":1}', '"x"', "[1,2]", '[{"id":"a"}]']) {
    const s = fake(raw);
    const r = loadBooks(s);
    assert.deepEqual(r.books, []);
    assert.ok(r.problem, raw);
    assert.equal(s.calls.setItem, 0);
  }
});

test("saves under readingList.v1", () => {
  const s = fake();
  assert.deepEqual(saveBooks(s, [book]), { ok: true });
  assert.equal(STORAGE_KEY, "readingList.v1");
  assert.deepEqual(JSON.parse(s.map.get("readingList.v1")), [book]);
});

test("a throwing setItem gives ok: false and does not throw", () => {
  const r = saveBooks(fake(undefined, { throwOnSet: true }), [book]);
  assert.equal(r.ok, false);
  assert.match(r.error, /Quota/);
});
