import { test } from "node:test";
import assert from "node:assert/strict";
import { toggleRead } from "../src/books.js";
import { loadBooks, saveBooks } from "../src/storage.js";
import { createReadToggle, buildRow } from "../src/render.js";

const a = { id: "a", title: "A", author: "X", read: false };
const b = { id: "b", title: "B", author: "Y", read: false };

test("toggles unread to read and back, only the matching book", () => {
  const input = [a, b];
  const r = toggleRead(input, "a");
  assert.notEqual(r, input);
  assert.equal(r[0].read, true);
  assert.equal(r[1], b);
  assert.equal(toggleRead(r, "a")[0].read, false);
  assert.equal(a.read, false);
});

test("an unknown id changes nothing", () => {
  assert.deepEqual(toggleRead([a, b], "zzz"), [a, b]);
});

test("the read flag survives a save and a load", () => {
  const data = {};
  const storage = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  assert.deepEqual(saveBooks(storage, toggleRead([a, b], "b")), { ok: true });
  assert.deepEqual(loadBooks(storage).books.map((x) => x.read), [false, true]);
});

function fakeDoc() {
  return {
    createElement: () => {
      const attrs = {};
      const el = {
        attrs, children: [], 
        setAttribute: (k, v) => { attrs[k] = v; },
        append: (...c) => { el.children.push(...c); },
      };
      return el;
    },
  };
}

test("the checkbox is named by its book and reflects read", () => {
  const box = createReadToggle(fakeDoc(), { ...a, title: "<b>Dune</b>", read: true });
  assert.equal(box.type, "checkbox");
  assert.equal(box.checked, true);
  assert.equal(box.attrs["data-action"], "toggle-read");
  assert.match(box.attrs["aria-label"], /<b>Dune<\/b>/);
  const row = buildRow(fakeDoc(), a);
  assert.ok(row.children.some((c) => c.attrs && c.attrs["data-action"] === "toggle-read"));
});
