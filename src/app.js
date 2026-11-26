// App contract.
// The only file that touches `document` and `window.localStorage`; it passes them to the
// other modules. No test imports it. State: {books: Book[], filter: "all" | "read" | "unread"}.
import { renderApp } from "./render.js";

const state = { books: [], filter: "all" };

const root = {
  form: document.getElementById("add-form"),
  filters: document.getElementById("filters"),
  status: document.getElementById("status"),
  list: document.getElementById("book-list"),
};

renderApp(document, root, state);
