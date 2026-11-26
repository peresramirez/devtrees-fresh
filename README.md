# devtrees-fresh
A small personal reading list web app: add books, mark them read, filter read/unread; kept in the browser.

## Run it
Needs Node 20.19 or newer.

- `npm install` installs the dev tools.
- `npm start` serves the app on 127.0.0.1 only, port 3000 (set `PORT` to change it). Open the address
  printed on the `Accepting connections at` line. If 3000 is busy, `serve` picks another port; books are
  saved per address, so keep 3000 free to see the same list each time.
- `npm test` runs the unit tests (`node --test`).
- `npm run lint` runs ESLint.
