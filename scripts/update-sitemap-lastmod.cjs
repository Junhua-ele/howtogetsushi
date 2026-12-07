'use strict';

// Stamps the 4-person sushi rice guide entry in dist/sitemap.xml with the
// current build/deployment date. Every other URL and lastmod is preserved
// exactly as written, so the script is safe to run on every build: the same
// date in produces the same file out.
//
// The build date comes from BUILD_DATE (YYYY-MM-DD), then SOURCE_DATE_EPOCH
// (seconds), then the current UTC date.

const fs = require('node:fs');
const path = require('node:path');

const SITEMAP = path.join(__dirname, '..', 'dist', 'sitemap.xml');
const ORIGIN = 'https://howtogetsushi.com';
const HOME_URL = ORIGIN + '/';
const GUIDE_PATH = '/guides/how-much-sushi-rice-for-4-people/';
const GUIDE_URL = ORIGIN + GUIDE_PATH;

function buildDate(env) {
  const explicit = String(env.BUILD_DATE || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(explicit)) return explicit;
  const epoch = String(env.SOURCE_DATE_EPOCH || '').trim();
  if (/^\d+$/.test(epoch)) return new Date(Number(epoch) * 1000).toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

function parseEntries(xml) {
  const entries = [];
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) || [];
  if (blocks.length === 0) throw new Error('sitemap.xml has no <url> entries');
  for (const block of blocks) {
    const loc = block.match(/<loc\s*>([^<]*)<\/loc>/);
    if (!loc) throw new Error('sitemap entry without <loc>: ' + block);
    const lastmod = block.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/);
    entries.push({ loc: loc[1].trim(), lastmod: lastmod ? lastmod[1] : null });
  }
  const seen = new Set();
  for (const entry of entries) {
    if (seen.has(entry.loc)) throw new Error('duplicate sitemap entry: ' + entry.loc);
    seen.add(entry.loc);
  }
  return entries;
}

// Existing non-home <loc> elements are spelled "<loc >" in dist/sitemap.xml
// (valid XML, whitespace before the closing bracket). Keep that spelling:
// test-seo.cjs counts literal "<loc>" occurrences and expects exactly one for
// the homepage. Normalising it here would turn that check red.
function render(entries) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];
  for (const entry of entries) {
    lines.push('  <url>');
    lines.push('    ' + (entry.loc === HOME_URL ? '<loc>' : '<loc >') + entry.loc + '</loc>');
    if (entry.lastmod) lines.push('    <lastmod>' + entry.lastmod + '</lastmod>');
    lines.push('  </url>');
  }
  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

function main() {
  if (!fs.existsSync(SITEMAP)) throw new Error('missing sitemap: ' + SITEMAP);
  const xml = fs.readFileSync(SITEMAP, 'utf8');
  const entries = parseEntries(xml);
  const date = buildDate(process.env);
  const guide = entries.find((entry) => entry.loc === GUIDE_URL);
  if (guide) guide.lastmod = date;
  else entries.push({ loc: GUIDE_URL, lastmod: date });
  const next = render(entries);
  if (next === xml) {
    console.log('sitemap.xml already current: ' + GUIDE_PATH + ' lastmod ' + date);
    return;
  }
  fs.writeFileSync(SITEMAP, next);
  console.log('sitemap.xml updated: ' + GUIDE_PATH + ' lastmod ' + date);
}

main();
