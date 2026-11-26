// Filter contract.
// Pure functions only. filter is "all" | "read" | "unread"; anything else is treated as "all".
// filterBooks(books, filter) -> new array of the matching books, order kept
// countBooks(books) -> {all, read, unread}
// filterForNewBook(filter, book) -> the filter to use after adding book: the same one if it keeps the book, else "all"

export function filterBooks(books, filter) {
  if (filter === "read") return books.filter((b) => b.read);
  if (filter === "unread") return books.filter((b) => !b.read);
  return [...books];
}

export function countBooks(books) {
  const read = books.filter((b) => b.read).length;
  return { all: books.length, read, unread: books.length - read };
}

export function filterForNewBook(filter, book) {
  return filterBooks([book], filter).length ? filter : "all";
}
