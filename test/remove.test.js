import { test } from "node:test";
import assert from "node:assert/strict";
import { removeBook } from "../src/books.js";
import { loadBooks, saveBooks } from "../src/storage.js";
import { createRemoveButton, buildRow } from "../src/render.js";

const a = { id: "a", title: "A", author: "X", read: false };
const b = { id: "b", title: "B", author: "Y", read: true };
const c = { id: "c", title: "C", author: "Z", read: false };

test("removes only the matching book and returns a new list", () => {
  const input = [a, b, c];
  const r = removeBook(input, "b");
  assert.notEqual(r, input);
  assert.deepEqual(r, [a, c]);
  assert.equal(input.length, 3);
});

test("an unknown id changes nothing", () => {
  assert.deepEqual(removeBook([a, b, c], "zzz"), [a, b, c]);
});

test("the other two books are saved and loaded back", () => {
  const data = {};
  const storage = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  assert.deepEqual(saveBooks(storage, removeBook([a, b, c], "b")), { ok: true });
  assert.deepEqual(loadBooks(storage).books.map((x) => x.id), ["a", "c"]);
});

function fakeDoc() {
  return {
    createElement: () => {
      const attrs = {};
      const el = {
        attrs, children: [],
        setAttribute: (k, v) => { attrs[k] = v; },
        append: (...x) => { el.children.push(...x); },
      };
      return el;
    },
  };
}

test("the Remove button is named by its book and set up as text", () => {
  const button = createRemoveButton(fakeDoc(), { ...a, title: "<b>Dune</b>" });
  assert.equal(button.attrs["data-action"], "remove");
  assert.equal(button.textContent, "Remove");
  assert.equal(button.attrs["aria-label"], 'Remove "<b>Dune</b>"');
  const row = buildRow(fakeDoc(), a);
  assert.ok(row.children.some((x) => x.attrs && x.attrs["data-action"] === "remove"));
});
