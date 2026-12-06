const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8'),origin='https://howtogetsushi.com/';
assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
assert.match(html,/<h1>Sushi rice calculator/);
assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
assert.ok(html.includes('rel="canonical" href="'+origin+'"'));
assert.match(html,/<html lang="en">/);
assert.match(html,/<meta name="robots" content="index, follow, max-image-preview:large">/);
assert.ok(!/noindex|nofollow|codex-preview/.test(html));
const title=html.match(/<title>(.*?)<\/title>/)[1],description=html.match(/name="description" content="([^"]+)"/)[1];
assert.ok(title.length<65);assert.ok(description.length>=100&&description.length<=165);
for(const prop of ['og:title','og:description','og:url','og:image','og:image:alt','og:image:width','og:image:height'])assert.ok(html.includes('property="'+prop+'"'));
assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(schema['@context'],'https://schema.org');
const graph=schema['@graph'];assert.deepEqual(graph.map(s=>s['@type']),['WebSite','WebPage','WebApplication','FAQPage']);
for(const s of graph)assert.ok(s['@id'].startsWith(origin));
assert.equal(graph[2].offers.price,'0');
const faq=graph[3].mainEntity;assert.equal(faq.length,5);
for(const q of faq){assert.ok(html.includes(q.name));assert.ok(html.includes(q.acceptedAnswer.text));}
assert.match(html,/<table>/);for(const number of ['36 g','50 g','23 g','8 g','7 g'])assert.ok(html.includes('<td>'+number+'</td>'));
const robots=fs.readFileSync('dist/robots.txt','utf8');assert.ok(robots.includes('Allow: /'));assert.ok(robots.includes('Sitemap: '+origin+'sitemap.xml'));assert.ok(!robots.includes('Disallow: /'));
const guideUrl='https://howtogetsushi.com/how-much-sushi-rice-per-person',guideLastmod='2026-10-19';
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');assert.ok(sitemap.includes('<loc>'+origin+'</loc>'));assert.ok(sitemap.includes('<loc>'+guideUrl+'</loc>'));assert.equal((sitemap.match(/<loc>/g)||[]).length,2);
assert.match(sitemap,/<loc>https:\/\/howtogetsushi\.com\/how-much-sushi-rice-per-person<\/loc>\s*<lastmod>2026-10-19<\/lastmod>/);
const guideHtml=fs.readFileSync('dist/how-much-sushi-rice-per-person/index.html','utf8');
assert.equal((guideHtml.match(/<h1[ >]/g)||[]).length,1);
assert.match(guideHtml,/<h1[^>]*>How much sushi rice per person\?<\/h1>/);
assert.match(guideHtml,/<title>[^<]*how much sushi rice per person[^<]*<\/title>/i);
assert.ok(guideHtml.includes("rel='canonical' href='"+guideUrl+"'"));
assert.ok(guideHtml.includes('240 g cooked'));
assert.ok(guideHtml.includes("href='/#calculator'"));
for(const file of ['social-preview.png','favicon-32.png','apple-touch-icon.png']){const buf=fs.readFileSync('dist/'+file);assert.equal(buf.subarray(1,4).toString(),'PNG');}
const image=fs.readFileSync('dist/social-preview.png');assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),630);
for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const href=m[1];if(href.startsWith('https:')||href==='./')continue;assert.ok(fs.existsSync('dist/'+href.replace(/^\//,'')),href+' exists');}
for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+m[1]+'"'));
assert.ok(!html.includes('appetite appetite'));
assert.ok(fs.readFileSync('dist/style.css','utf8').startsWith(':root{'));
console.log('SEO checks passed: canonical, metadata, single H1, schema, FAQ consistency, reference table, robots, sitemap, PNG dimensions and links.');
