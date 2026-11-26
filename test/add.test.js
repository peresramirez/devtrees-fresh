import { test } from "node:test";
import assert from "node:assert/strict";
import { addBook } from "../src/books.js";

const old = { id: "o", title: "Old", author: "Au", read: false };

test("adds the book first, unread, trimmed, with an id", () => {
  const input = [old];
  const r = addBook(input, { title: "  New  ", author: " Me " });
  assert.equal(r.error, undefined);
  assert.equal(r.books.length, 2);
  assert.equal(r.books[0].title, "New");
  assert.equal(r.books[0].author, "Me");
  assert.equal(r.books[0].read, false);
  assert.equal(typeof r.books[0].id, "string");
  assert.equal(r.books[1], old);
  assert.deepEqual(input, [old]);
});

test("blank or whitespace title or author is refused", () => {
  for (const input of [
    { title: "", author: "A" },
    { title: "   ", author: "A" },
    { title: "T", author: "" },
    { title: "T", author: " \t " },
    {},
  ]) {
    const r = addBook([old], input);
    assert.ok(r.error, JSON.stringify(input));
    assert.equal(r.books, undefined);
  }
});
