// Storage contract.
// Saved data: localStorage["readingList.v1"] holds a JSON array of Books
//   Book = {id: string, title: string, author: string, read: boolean}
// This is the only module that reads or writes storage. Its functions take a
// Storage-like object (getItem, setItem) as the first argument and never read the global.
// Real signatures: loadBooks(storage) -> Book[], saveBooks(storage, books).

export const STORAGE_KEY = "readingList.v1";

export function loadBooks() {
  return [];
}

export function saveBooks() {}
