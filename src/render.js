// Render contract.
// The only module that builds DOM. Every function takes `doc` (the document) as its first argument.
// All text goes through textContent, never innerHTML.
// renderApp(doc, root, state, status = "") draws the list (or the empty message) and the status line.
// buildRow(doc, book) -> li[data-id]; each control is appended on its own line.

export function buildRow(doc, book) {
  const li = doc.createElement("li");
  li.setAttribute("data-id", book.id);
  const title = doc.createElement("span");
  title.className = "book-title";
  title.textContent = book.title;
  li.append(title);
  const author = doc.createElement("span");
  author.className = "book-author";
  author.textContent = book.author;
  li.append(author);
  return li;
}

export function renderApp(doc, root, state, status = "") {
  root.status.textContent = status;
  if (state.books.length === 0) {
    const empty = doc.createElement("li");
    empty.className = "empty";
    empty.textContent = "Your reading list is empty. Add a book above.";
    root.list.replaceChildren(empty);
    return;
  }
  root.list.replaceChildren(...state.books.map((book) => buildRow(doc, book)));
}
