# Repository Guidelines

## Project Structure & Module Organization

`server.js` starts the Express application and mounts the API route modules in `routes/`. Business logic is organized in `lib/` (orders, pricing, inventory, ledger, reports, invoices, and persistence). Browser assets live in `public/` (`index.html`, `css/`, and `js/`). `config.js` holds app settings and fallback business rules; `data/db.json` is the local JSON store. `docs/architecture.svg` illustrates the system. There is no dedicated test directory yet.

## Build, Test, and Development Commands

- `npm install` installs the dependencies listed in `package-lock.json`.
- `npm start` runs `node server.js`; open `http://localhost:3000` by default. Set `PORT` to use another port.
- `npm test` currently exits with “Error: no test specified”; no test framework or build step is configured.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`/`module.exports`) and match nearby files: two-space indentation, semicolons, and single-quoted strings. Keep route handlers in `routes/` and reusable business logic in `lib/`. Use lowercase, descriptive filenames (for example, `reports.js`) and camelCase for functions and variables. Keep API behavior in route modules and calculations or data operations in library modules. No formatter or linter is configured, so follow the surrounding code style.

## Testing Guidelines

There is no established test framework or coverage requirement. For changes, run the app with `npm start` and exercise the affected page or API route. If adding automated tests, first add a test runner and an `npm test` script; use descriptive test names tied to the behavior under test.

## Commit & Pull Request Guidelines

Git history is not present in this checkout, so repository-specific commit conventions cannot be confirmed. Use short, imperative commit subjects (for example, `Fix order total rounding`). Pull requests should explain the behavior changed, note relevant routes or screens, link any related issue, and include screenshots for visible UI changes. Mention the manual checks performed.

## Security & Configuration

`config.js` contains an admin key and shop details; do not add real credentials or personal data there. Keep local data changes in `data/db.json` intentional, and review that file before committing. Prefer environment variables for deployment-specific settings.
