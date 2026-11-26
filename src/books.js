// Books contract.
// Book = {id: string, title: string, author: string, read: boolean}
// Pure functions only: take a book array, return a new one. No DOM, no storage, no mutation.
// addBook(books, {title, author}) -> {books} (new book first, unread) | {error} (message to show)

export function addBook(books, input) {
  const title = String((input && input.title) ?? "").trim();
  const author = String((input && input.author) ?? "").trim();
  if (!title) return { error: "Please enter a title." };
  if (!author) return { error: "Please enter an author." };
  const book = { id: crypto.randomUUID(), title, author, read: false };
  return { books: [book, ...books] };
}

// toggleRead(books, id) -> new list with that book's `read` flipped; an unknown id changes nothing
export function toggleRead(books, id) {
  return books.map((b) => (b.id === id ? { ...b, read: !b.read } : b));
}

// removeBook(books, id) -> new list without that book; an unknown id changes nothing
export function removeBook(books, id) {
  return books.filter((b) => b.id !== id);
}
