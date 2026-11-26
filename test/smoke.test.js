import { test } from "node:test";
import assert from "node:assert/strict";
import * as books from "../src/books.js";
import * as storage from "../src/storage.js";
import * as render from "../src/render.js";

test("modules import", () => {
  assert.equal(typeof books, "object");
  assert.equal(typeof storage, "object");
  assert.equal(typeof render, "object");
});

test("storage key is versioned", () => {
  assert.equal(storage.STORAGE_KEY, "readingList.v1");
});

test("stubs are functions", () => {
  assert.equal(typeof storage.loadBooks, "function");
  assert.equal(typeof storage.saveBooks, "function");
  assert.equal(typeof render.renderApp, "function");
});
