// Storage contract.
// Saved data: localStorage["readingList.v1"] holds a JSON array of Books
//   Book = {id: string, title: string, author: string, read: boolean}
// This is the only module that reads or writes storage. Its functions take a
// Storage-like object (getItem, setItem) as the first argument and never read the global.
// loadBooks(storage) -> {books} | {books: [], problem}   (missing key = empty list, no problem;
//   unreadable data is reported as `problem` and is never written over by the caller)
// saveBooks(storage, books) -> {ok: true} | {ok: false, error}   (never throws)

export const STORAGE_KEY = "readingList.v1";

function isBook(b) {
  return (
    b !== null &&
    typeof b === "object" &&
    typeof b.id === "string" &&
    typeof b.title === "string" &&
    typeof b.author === "string" &&
    typeof b.read === "boolean"
  );
}

export function loadBooks(storage) {
  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch (err) {
    return { books: [], problem: `The saved list could not be read (${err.message}).` };
  }
  if (raw === null || raw === undefined) return { books: [] };
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { books: [], problem: "The saved list is not valid JSON." };
  }
  if (!Array.isArray(data) || !data.every(isBook)) {
    return { books: [], problem: "The saved list is not a list of books." };
  }
  return { books: data };
}

export function saveBooks(storage, books) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(books));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
}
