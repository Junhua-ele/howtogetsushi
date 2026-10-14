# HowSushi Rice Planner

A responsive, buildless calculator. Defaults to four guests having sushi as a main meal. Supports appetite and meal adjustments, five mixed sushi types, a 10% cushion, and a shopping checklist with copy, text download and print actions. State is saved in the visitor’s browser.

Preview: `node preview.cjs` then open http://127.0.0.1:4173 . Check calculations: `node test-calculator.cjs` . No dependency installation or build is needed.

`dist/index.html`: page structure. `dist/style.css`: responsive and print styling. `dist/calculator.js`: pure calculation module. `dist/app.js`: UI, local storage and shopping list.

The shopping list covers rice, seasoning and nori, not unspecified fish or vegetable fillings. Ratios are estimates; rice packaging and equipment instructions take precedence. All user-facing text is English.
