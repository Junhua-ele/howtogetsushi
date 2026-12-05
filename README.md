# HowSushi Rice Planner

**[Try the free sushi rice calculator online](https://howtogetsushi.com/)**

Plan how much dry rice, water, seasoning, and nori you need for homemade sushi. The calculator also estimates how much cooked rice you’ll get and creates a shopping checklist.

## Features

- **Plan by guest count.** Adjust for appetite and whether sushi is the main meal or served alongside other dishes.
- **Plan by sushi type.** Enter quantities for hosomaki, uramaki, temaki, nigiri, and gunkan.
- **Add a 10% buffer.** Make extra rice and allow for extra nori.
- **Take your list shopping.** Check off ingredients, copy the list, download it as a text file, or print it. Your plan and checklist are saved in your browser.

The checklist covers rice, seasoning, and nori. Add fillings from your recipes. Follow the instructions on your rice packaging and cooking equipment when they differ from the calculator’s estimates.

## Run locally

The site uses plain HTML, CSS, and JavaScript. Node.js runs the preview server and tests. There are no dependencies to install or build steps to run.

```sh
git clone https://github.com/Junhua-ele/howtogetsushi.git
cd howtogetsushi
node preview.cjs
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/) in your browser.

## Run checks

Run both commands from the repository root.

```sh
node test-calculator.cjs
node test-seo.cjs
```

## Project files

- [`dist/index.html`](dist/index.html) contains the calculator page, portion guide, and FAQ.
- [`dist/style.css`](dist/style.css) contains the responsive layout and print styles.
- [`dist/calculator.js`](dist/calculator.js) implements the portion and ingredient calculations.
- [`dist/app.js`](dist/app.js) connects the calculator to the page, browser storage, and shopping checklist.
- [`SEO.md`](SEO.md) documents the canonical URL, metadata, sitemap, and deployment checks.
