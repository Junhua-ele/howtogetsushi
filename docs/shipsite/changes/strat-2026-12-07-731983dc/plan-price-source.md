# Plan contract price source

Status: no site plan price contract is present in this repository snapshot.

## Paths checked

- `.openai/hosting.json` — hosting metadata only (`project_id`, `static.directory`). No plan catalog, price fields, currency fields, or billing contract.
- `dist/index.html` — homepage markup and JSON-LD. The WebApplication `offers` block is a free-tool schema offer, not a paid site plan contract, and app scripts do not read it.
- `dist/app.js` — calculator, storage, and export handlers (`copy`, `download`, `print`). No plan fetch, no price fields, no paid-offer render.
- `README.md` — product description and local run notes. No plan prices.
- `package.json` — package metadata and scripts. No plan prices.

## Read path and fields the export paid offer must use

None. There is no contract file, endpoint, or in-page field the export offer can read for a paid plan price, currency, interval, or plan id.

## Rule for the export paid offer

Do not hardcode a price, currency amount, or invented plan price on the export offer. Do not copy the free-tool schema offer into a paid export offer. Until a plan contract is added to the repo and this note is updated with its exact read path and fields, the export surface may describe that a paid option is unavailable or that price comes only from a future contract — it must not display a made-up number.
