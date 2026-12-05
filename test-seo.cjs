'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const q = String.fromCharCode(34);
const root = __dirname;
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('dist/index.html');
const seo = read('SEO.md');
let checks = 0;
function check(name, fn) {
  try {
    fn();
    checks += 1;
    console.log('ok ' + checks + ' - ' + name);
  } catch (error) {
    console.error('not ok - ' + name);
    throw error;
  }
}
const count = (needle, text = html) => text.split(needle).length - 1;
function attr(tag, name) {
  const needle = name + '=' + q;
  const at = tag.indexOf(needle);
  assert.ok(at >= 0, 'missing attribute ' + name);
  const start = at + needle.length;
  const end = tag.indexOf(q, start);
  assert.ok(end > start, 'unterminated attribute ' + name);
  return tag.slice(start, end);
}
function between(text, start, end) {
  const at = text.indexOf(start);
  assert.ok(at >= 0, 'missing ' + start);
  const from = at + start.length;
  const to = text.indexOf(end, from);
  assert.ok(to >= 0, 'missing ' + end);
  return text.slice(from, to);
}
function section(id) {
  const needle = 'id=' + q + id + q;
  const at = html.indexOf(needle);
  assert.ok(at >= 0, 'missing section ' + id);
  const open = html.lastIndexOf('<section', at);
  const close = html.indexOf('</section>', at);
  assert.ok(open >= 0 && close > at, 'section ' + id + ' is not closed');
  return html.slice(open, close + 10);
}
check('the page has exactly one h1', () => {
  assert.equal(count('<h1'), 1);
  assert.equal(count('</h1>'), 1);
  const start = html.indexOf('<h1');
  const openEnd = html.indexOf('>', start) + 1;
  const end = html.indexOf('</h1>', openEnd);
  const text = html.slice(openEnd, end).trim();
  assert.match(text, /sushi rice calculator/i);
});
check('the document has one title, one main and one canonical homepage URL', () => {
  assert.equal(count('<title'), 1);
  assert.equal(count('<main'), 1);
  assert.equal(count('</main>'), 1);
  assert.equal(count('rel=' + q + 'canonical' + q), 1);
  const at = html.indexOf('rel=' + q + 'canonical' + q);
  const start = html.lastIndexOf('<link', at);
  const end = html.indexOf('>', at);
  const tag = html.slice(start, end);
  assert.equal(attr(tag, 'href'), 'https://howtogetsushi.com/');
});
check('the title is accurate and targets the calculator and cooking intent', () => {
  const title = between(html, '<title>', '</title>').trim();
  assert.match(title, /sushi rice calculator/i);
  assert.match(title, /cook/i);
  assert.ok(title.length >= 20 && title.length <= 65, 'title length ' + title.length);
});
check('the meta description covers the calculator and sushi rice how-to wording', () => {
  const at = html.indexOf('name=' + q + 'description' + q);
  assert.ok(at >= 0);
  const start = html.lastIndexOf('<meta', at);
  const end = html.indexOf('>', at);
  const tag = html.slice(start, end);
  const description = attr(tag, 'content').trim();
  assert.match(description, /sushi rice calculator/i);
  assert.match(description, /cook sushi rice/i);
  assert.match(description, /vinegar/i);
  assert.match(description, /fixes/i);
  assert.match(description, /storage/i);
  assert.ok(description.length >= 100 && description.length <= 170, 'description length ' + description.length);
});
check('structured data matches the visible title and description', () => {
  const start = '<script type=' + q + 'application/ld+json' + q + '>';
  const data = JSON.parse(between(html, start, '</script>'));
  const graph = data['@graph'] || [data];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.ok(page);
  assert.equal(page.name, between(html, '<title>', '</title>').trim());
  const at = html.indexOf('name=' + q + 'description' + q);
  const metaStart = html.lastIndexOf('<meta', at);
  const metaEnd = html.indexOf('>', at);
  assert.equal(page.description, attr(html.slice(metaStart, metaEnd), 'content').trim());
  const faq = graph.find(node => node['@type'] === 'FAQPage');
  assert.ok(faq);
  const questions = faq.mainEntity.map(item => item.name.toLowerCase());
  for (const term of ['dry rice', 'vinegar', 'without a rice cooker', 'mushy', 'keep sushi rice']) {
    assert.ok(questions.some(question => question.includes(term)), 'FAQ should cover ' + term);
  }
});
check('the five sushi-rice sections exist with their expected headings', () => {
  const expected = [
    ['rice', ['Choosing the rice', 'short-grain japonica', 'Rinse and drain']],
    ['ratio', ['The vinegar rice ratio', '20 ml', '12 g', '3 g', 'How to season']],
    ['no-cooker', ['Cooking sushi rice without a rice cooker', 'On the hob', 'In a microwave', '12 to 15 minutes']],
    ['fixes', ['Fixing mushy or undercooked rice', 'Too wet or too sticky', 'Crunchy or undercooked', '2 to 3 tablespoons']],
    ['storage', ['Making it ahead and storing it', 'Before the meal', 'Leftovers', 'within 2 hours', '24 hours', 'up to a month']]
  ];
  for (const [id, terms] of expected) {
    const body = section(id).toLowerCase();
    for (const term of terms) {
      assert.ok(body.includes(term.toLowerCase()), 'section ' + id + ' should contain ' + term);
    }
  }
});
check('the page is a single homepage rather than a second route', () => {
  assert.ok(!html.includes('index.html'), 'homepage must not link to index.html as a second route');
  const nav = between(html, '<nav', '</nav>');
  const hrefNeedle = 'href=' + q;
  const hrefs = [];
  let at = 0;
  while ((at = nav.indexOf(hrefNeedle, at)) >= 0) {
    const start = at + hrefNeedle.length;
    const end = nav.indexOf(q, start);
    assert.ok(end > start, 'unterminated navigation href');
    hrefs.push(nav.slice(start, end));
    at = end;
  }
  assert.ok(hrefs.length >= 5, 'expected section navigation links');
  for (const href of hrefs) {
    assert.ok(href.startsWith('#'), 'navigation should use section anchors, found ' + href);
  }
});
check('SEO notes describe one canonical page and a single-page sitemap', () => {
  assert.ok(seo.includes('Canonical origin: https://howtogetsushi.com/'));
  assert.ok(seo.includes('single-page XML sitemap'));
  assert.ok(seo.includes('section anchors are not separate URLs'));
});
console.log('test-seo: ' + checks + ' checks passed');
