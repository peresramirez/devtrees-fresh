import { test } from "node:test";
import assert from "node:assert/strict";
import { renderApp, buildRow } from "../src/render.js";

function el(tag) {
  const node = {
    tag,
    children: [],
    attrs: {},
    textContent: "",
    className: "",
    setAttribute(k, v) { this.attrs[k] = v; },
    append(...c) { this.children.push(...c); },
    replaceChildren(...c) { this.children = c; },
  };
  Object.defineProperty(node, "innerHTML", {
    set() { throw new Error("innerHTML must not be used"); },
  });
  return node;
}
const doc = { createElement: el };
const mkRoot = () => ({ status: el("p"), list: el("ul") });

test("a title with HTML is written through textContent", () => {
  const evil = "<img src=x onerror=alert(1)>";
  const row = buildRow(doc, { id: "1", title: evil, author: "<b>a</b>", read: false });
  assert.equal(row.attrs["data-id"], "1");
  assert.equal(row.children[0].textContent, evil);
  assert.equal(row.children[1].textContent, "<b>a</b>");
  assert.equal(row.children.length, 4); // title, author, read toggle, remove button
});

test("renderApp draws one row per book, in order", () => {
  const root = mkRoot();
  const books = [
    { id: "1", title: "A", author: "x", read: false },
    { id: "2", title: "B", author: "y", read: false },
  ];
  renderApp(doc, root, { books, filter: "all" });
  assert.deepEqual(root.list.children.map((li) => li.attrs["data-id"]), ["1", "2"]);
});

test("an empty list says it is empty", () => {
  const root = mkRoot();
  renderApp(doc, root, { books: [], filter: "all" });
  assert.equal(root.list.children.length, 1);
  assert.match(root.list.children[0].textContent, /empty/i);
});

test("status text is written as text", () => {
  const root = mkRoot();
  renderApp(doc, root, { books: [], filter: "all" }, "<i>Not saved</i>");
  assert.equal(root.status.textContent, "<i>Not saved</i>");
});
