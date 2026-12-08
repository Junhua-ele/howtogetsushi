# Site events host

POST /api/_site/events and the shipsite_events table cannot be implemented in this repository. Cloudflare Worker and D1 are absent, so /api/_site/events stays unimplemented here.

This task is read-only analysis. It does not add a route, a table, a migration, a page-load beacon, or any client call to /api/_site/events.

## Files checked

Contents reviewed from the pinned snapshot (base ca96f64dbb5098f51632cad1e9b276647d1ef15c):

- `.openai/hosting.json` — static hosting only. `static.directory` is `dist`. No Worker, no routes, no D1 binding.
- `package.json` — scripts are `build`, `pretest`, `start` (`node preview.cjs`), and `test`. No wrangler dependency, no Worker script, no migration command.
- `preview.cjs` — local static file server for `dist/`. Unknown paths, including `/api/_site/events`, resolve to 404. It has no POST handler and no database.
- `dist/app.js` — browser calculator. `track()` only appends an in-memory log, writes `console.info`, and dispatches `howsushi-analytics`. It does not `fetch` `/api/_site/events`. The existing `track('visit', { path: '/' })` call is local only and was left unchanged.
- `.github/workflows/shipsite-check.yml` — ShipSite build-check and session workflow. It does not define a Worker, a wrangler config, a D1 binding, or a migrations step. It never deploys from the check job.

`README.md` appeared in the matched file index but its body was not included in this snapshot, so it was not used as evidence.

No `wrangler.toml`, `wrangler.jsonc`, Worker entrypoint, `migrations/` directory, or D1 binding named `DB` is present in the files above.

## Why the route stays unimplemented

The live host for this repo, as declared here, publishes the static `dist` directory. `preview.cjs` is the same model: it serves files and returns 404 for anything else. There is nowhere in this tree to register `POST /api/_site/events` or to create `shipsite_events`.

Adding a fake route in `preview.cjs`, a SQL file that nothing applies, or a page-load POST from `dist/app.js` would not create a Worker or a D1 database, and this task forbids those stand-ins.

## Host artifact a later plan needs

A later plan has to add a real host, not a stub in this static tree:

- A Cloudflare Worker that accepts `POST /api/_site/events` and inserts one row per accepted event.
- Wrangler config that binds that Worker to D1 as `DB`.
- A migration under `migrations/` that creates `shipsite_events` with `id` (`evt_` plus 16 hex), `name`, `path`, `props`, and `occurred_at`, applied to both preview and production D1.
- Deployment of that Worker so the production host routes `/api/_site/events` to it. Static `dist` hosting alone cannot answer the POST.

Until that host exists, key events and `page_view` must not be reported from this repo, and must not be sent on page load.
