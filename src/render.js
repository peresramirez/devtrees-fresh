// Render contract.
// The only module that builds DOM. Every function takes `doc` (the document) as its first argument.
// All text goes through textContent, never innerHTML.
// renderApp(doc, root, state, status = "") draws the list (or the empty message) and the status line.
// buildRow(doc, book) -> li[data-id]; each control is appended on its own line.
// createReadToggle(doc, book) -> the row's checkbox, named by the title, data-action "toggle-read".

export function createReadToggle(doc, book) {
  const box = doc.createElement("input");
  box.type = "checkbox";
  box.className = "read-toggle";
  box.checked = book.read;
  box.setAttribute("data-action", "toggle-read");
  box.setAttribute("aria-label", `Mark "${book.title}" as read`);
  return box;
}

export function buildRow(doc, book) {
  const li = doc.createElement("li");
  li.setAttribute("data-id", book.id);
  if (book.read) li.className = "read";
  const title = doc.createElement("span");
  title.className = "book-title";
  title.textContent = book.title;
  li.append(title);
  const author = doc.createElement("span");
  author.className = "book-author";
  author.textContent = book.author;
  li.append(author);
  li.append(createReadToggle(doc, book));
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
