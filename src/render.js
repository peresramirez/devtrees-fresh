// Render contract.
// The only module that builds DOM. Every function takes `doc` (the document) as its first argument.
// All text goes through textContent, never innerHTML.
// renderApp(doc, root, state, status = "") draws the list (or the empty message) and the status line.
// buildRow(doc, book) -> li[data-id]; each control is appended on its own line.
// renderFilters(doc, root, state, counts) -> three buttons in root.filters, data-filter all|read|unread,
// aria-pressed on the one matching state.filter, each labelled with its count.
// createReadToggle(doc, book) -> the row's checkbox, named by the title, data-action "toggle-read".

import { filterBooks, countBooks } from "./filter.js";

export function createReadToggle(doc, book) {
  const box = doc.createElement("input");
  box.type = "checkbox";
  box.className = "read-toggle";
  box.checked = book.read;
  box.setAttribute("data-action", "toggle-read");
  box.setAttribute("aria-label", `Mark "${book.title}" as read`);
  return box;
}

// createRemoveButton(doc, book) -> the row's Remove button, named by the title, data-action "remove".
export function createRemoveButton(doc, book) {
  const button = doc.createElement("button");
  button.type = "button";
  button.className = "remove-button";
  button.setAttribute("data-action", "remove");
  button.setAttribute("aria-label", `Remove "${book.title}"`);
  button.textContent = "Remove";
  return button;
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
  li.append(createRemoveButton(doc, book));
  return li;
}

const FILTERS = [
  ["all", "All"],
  ["read", "Read"],
  ["unread", "Unread"],
];

export function renderFilters(doc, root, state, counts) {
  const current = FILTERS.some(([key]) => key === state.filter) ? state.filter : "all";
  root.filters.replaceChildren(
    ...FILTERS.map(([key, label]) => {
      const button = doc.createElement("button");
      button.type = "button";
      button.setAttribute("data-filter", key);
      button.setAttribute("aria-pressed", String(key === current));
      button.textContent = `${label} (${counts[key]})`;
      return button;
    }),
  );
}

export function renderApp(doc, root, state, status = "") {
  root.status.textContent = status;
  if (root.filters) renderFilters(doc, root, state, countBooks(state.books));
  if (state.books.length === 0) {
    const empty = doc.createElement("li");
    empty.className = "empty";
    empty.textContent = "Your reading list is empty. Add a book above.";
    root.list.replaceChildren(empty);
    return;
  }
  const shown = filterBooks(state.books, state.filter);
  if (shown.length === 0) {
    const none = doc.createElement("li");
    none.className = "empty";
    none.textContent = `No ${state.filter} books.`;
    root.list.replaceChildren(none);
    return;
  }
  root.list.replaceChildren(...shown.map((book) => buildRow(doc, book)));
}
