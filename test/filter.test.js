import { test } from "node:test";
import assert from "node:assert/strict";
import { filterBooks, countBooks, filterForNewBook } from "../src/filter.js";

const books = [
  { id: "1", title: "A", author: "x", read: true },
  { id: "2", title: "B", author: "y", read: false },
  { id: "3", title: "C", author: "z", read: true },
];
const ids = (list) => list.map((b) => b.id);

test("a mixed list is filtered three ways", () => {
  assert.deepEqual(ids(filterBooks(books, "all")), ["1", "2", "3"]);
  assert.deepEqual(ids(filterBooks(books, "read")), ["1", "3"]);
  assert.deepEqual(ids(filterBooks(books, "unread")), ["2"]);
});

test("an unknown filter is treated as all", () => {
  assert.deepEqual(ids(filterBooks(books, "bogus")), ["1", "2", "3"]);
  assert.deepEqual(ids(filterBooks(books, undefined)), ["1", "2", "3"]);
});

test("counts for the mixed list", () => {
  assert.deepEqual(countBooks(books), { all: 3, read: 2, unread: 1 });
  assert.deepEqual(countBooks([]), { all: 0, read: 0, unread: 0 });
});

test("counts follow the list: flipping one book moves one between Read and Unread", () => {
  const before = countBooks(books);
  const flipped = books.map((b) => (b.id === "2" ? { ...b, read: true } : b));
  const after = countBooks(flipped);
  assert.equal(after.read - before.read, 1);
  assert.equal(before.unread - after.unread, 1);
  assert.equal(after.all, before.all);
});

test("filtering does not change the input", () => {
  const copy = JSON.stringify(books);
  filterBooks(books, "read");
  assert.equal(JSON.stringify(books), copy);
});

test("filterForNewBook: Read would hide a new unread book, so All; All and Unread stay", () => {
  const unreadBook = { id: "9", title: "N", author: "q", read: false };
  assert.equal(filterForNewBook("read", unreadBook), "all");
  assert.equal(filterForNewBook("unread", unreadBook), "unread");
  assert.equal(filterForNewBook("all", unreadBook), "all");
});

import { renderApp, renderFilters } from "../src/render.js";

function el(tag) {
  return {
    tag, children: [], attrs: {}, textContent: "", className: "",
    setAttribute(k, v) { this.attrs[k] = v; },
    append(...c) { this.children.push(...c); },
    replaceChildren(...c) { this.children = c; },
  };
}
const doc = { createElement: el };
const mkRoot = () => ({ status: el("p"), list: el("ul") });


test("renderApp lists only the filtered books and marks the pressed filter", () => {
  const root = { ...mkRoot(), filters: el("div") };
  const books = [
    { id: "1", title: "A", author: "x", read: true },
    { id: "2", title: "B", author: "y", read: false },
  ];
  renderApp(doc, root, { books, filter: "unread" });
  assert.deepEqual(root.list.children.map((li) => li.attrs["data-id"]), ["2"]);
  assert.deepEqual(root.filters.children.map((b) => b.attrs["aria-pressed"]), ["false", "false", "true"]);
  assert.deepEqual(root.filters.children.map((b) => b.textContent), ["All (2)", "Read (1)", "Unread (1)"]);
});

test("renderFilters treats an unknown filter as all", () => {
  const root = { filters: el("div") };
  renderFilters(doc, root, { filter: "x" }, { all: 0, read: 0, unread: 0 });
  assert.equal(root.filters.children[0].attrs["aria-pressed"], "true");
});
