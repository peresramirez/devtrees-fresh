// App contract.
// The only file that touches `document` and `window.localStorage`; it passes them to the
// other modules. No test imports it. State: {books: Book[], filter: "all" | "read" | "unread"}.
// update(fn) is the only way to change the books: state.books = fn(state.books), save, redraw.
import { renderApp } from "./render.js";
import { addBook, toggleRead, removeBook } from "./books.js";
import { filterForNewBook } from "./filter.js";
import { loadBooks, saveBooks } from "./storage.js";

const state = { books: [], filter: "all" };
let status = "";
let locked = ""; // set when saved data is unreadable: nothing is saved over it

const root = {
  form: document.getElementById("add-form"),
  filters: document.getElementById("filters"),
  status: document.getElementById("status"),
  list: document.getElementById("book-list"),
};

function update(fn) {
  state.books = fn(state.books);
  if (locked) {
    status = `Not saved: ${locked} The saved data was left as it was.`;
  } else {
    const result = saveBooks(window.localStorage, state.books);
    status = result.ok ? "" : `Not saved: ${result.error}`;
  }
  renderApp(document, root, state, status);
}

// Put focus back after a redraw that may have removed the row `id` (a tick under a filter; #6 reuses it).
// `rows` are the ids shown before the redraw, in order. The same book's checkbox if it is still there,
// else the checkbox of the book now at its position (the last one if it was last), else the pressed filter.
function restoreFocus(id, rows) {
  const shown = [...root.list.querySelectorAll("li[data-id]")];
  const byId = (bookId) => shown.find((li) => li.dataset.id === bookId);
  let target = byId(id);
  if (!target) {
    const at = rows.indexOf(id);
    for (const nextId of rows.slice(at + 1)) {
      target = target || byId(nextId);
    }
    target = target || byId(rows.slice(0, at).reverse().find((bookId) => byId(bookId)));
  }
  const control = target?.querySelector("[data-action='toggle-read']");
  (control || root.filters.querySelector("[aria-pressed='true']"))?.focus();
}

const actions = {
  // one branch per list action: "toggle-read" (#4, a change event), "remove" (#6, a click)
  "toggle-read": (id) => {
    const rows = [...root.list.querySelectorAll("li[data-id]")].map((li) => li.dataset.id);
    update((books) => toggleRead(books, id));
    restoreFocus(id, rows);
  },
  remove: (id) => {
    const rows = [...root.list.querySelectorAll("li[data-id]")].map((li) => li.dataset.id);
    update((books) => removeBook(books, id));
    restoreFocus(id, rows);
  },
};

root.list.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  const row = event.target.closest("li[data-id]");
  if (!control || !row || control.dataset.action === "toggle-read") return;
  const handler = actions[control.dataset.action];
  if (handler) handler(row.dataset.id);
});

root.list.addEventListener("change", (event) => {
  const control = event.target.closest("[data-action='toggle-read']");
  const row = event.target.closest("li[data-id]");
  if (control && row) actions["toggle-read"](row.dataset.id);
});

root.filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  state.filter = button.dataset.filter; // memory only: never saved
  renderApp(document, root, state, status);
  // the redraw replaced the buttons: put focus back on the pressed one
  root.filters.querySelector(`[data-filter='${state.filter}']`)?.focus();
});

root.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const result = addBook(state.books, {
    title: form.elements.title.value,
    author: form.elements.author.value,
  });
  if (result.error) {
    renderApp(document, root, state, result.error);
    return;
  }
  const nextFilter = filterForNewBook(state.filter, result.books[0]);
  const switched = nextFilter !== state.filter;
  state.filter = nextFilter;
  update(() => result.books);
  if (switched && !status) {
    status = `Showing All: "${result.books[0].title}" is unread, so the Read filter would hide it.`;
    renderApp(document, root, state, status);
  }
  form.reset();
  form.elements.title.focus();
});

let loaded;
try {
  loaded = loadBooks(window.localStorage);
} catch (err) {
  loaded = { books: [], problem: `Saved books are unavailable (${err.message}).` };
}
state.books = loaded.books;
if (loaded.problem) {
  locked = loaded.problem;
  status = `${loaded.problem} Nothing will be saved until it is cleared.`;
}
renderApp(document, root, state, status);
