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
// The homepage copy is pinned: the title must answer the per-person query and the
// description must state the plan plus the copy/print/download actions.
assert.equal(title,'How much sushi rice per person? Sushi Rice Calculator','homepage title answers the per-person query');
assert.equal(description,'Plan dry rice, water, vinegar and nori by guests or by rolls, then copy, print or download your shopping list. Free sushi rice calculator.','homepage description states the plan and the list actions');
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
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const sitemapEntries=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>({loc:m[1].match(/<loc[^>]*>([\s\S]*?)<\/loc>/)[1].trim(),lastmod:(m[1].match(/<lastmod[^>]*>([\s\S]*?)<\/lastmod>/)||[,''])[1].trim()}));
assert.ok(sitemapEntries.length>=3,'sitemap lists every canonical page');
assert.equal(new Set(sitemapEntries.map(e=>e.loc)).size,sitemapEntries.length,'sitemap has no duplicate URLs');
assert.ok(sitemapEntries.some(e=>e.loc===origin),'sitemap lists the homepage');
const perPersonUrl=origin+'how-much-sushi-rice-per-person';
const perPersonSitemap=sitemapEntries.filter(e=>e.loc===perPersonUrl||e.loc===perPersonUrl+'/');
assert.equal(perPersonSitemap.length,1,'sitemap has a single per-person guide URL');
assert.equal(perPersonSitemap[0].loc,perPersonUrl,'sitemap per-person URL matches the guide canonical path');
assert.equal((sitemap.match(/how-much-sushi-rice-per-person/g)||[]).length,1,'sitemap mentions the per-person path once');
for(const entry of sitemapEntries){
  if(!entry.lastmod)assert.equal(entry.loc,perPersonUrl,'sitemap lastmod missing for '+entry.loc);
  else assert.match(entry.lastmod,/^\d{4}-\d{2}-\d{2}$/,'sitemap lastmod for '+entry.loc);
}
for(const file of ['social-preview.png','favicon-32.png','apple-touch-icon.png']){const buf=fs.readFileSync('dist/'+file);assert.equal(buf.subarray(1,4).toString(),'PNG');}
const image=fs.readFileSync('dist/social-preview.png');assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),630);
for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const href=m[1];if(href.startsWith('https:')||href==='./')continue;assert.ok(fs.existsSync('dist/'+href.replace(/^\//,'')),href+' exists');}
for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+m[1]+'"'));
assert.ok(!html.includes('appetite appetite'));
assert.ok(fs.readFileSync('dist/style.css','utf8').startsWith(':root{'));
const guideDir='dist/guides/how-much-sushi-rice-for-4-people/';
const guideUrl=origin+'guides/how-much-sushi-rice-for-4-people/';
assert.ok(fs.existsSync(guideDir+'index.html'),'4-person guide page is built');
assert.ok(fs.existsSync(guideDir+'styles.css'),'4-person guide stylesheet is built');
assert.ok(fs.readFileSync(guideDir+'styles.css','utf8').startsWith(':root{'),'4-person guide stylesheet is valid');
const guide=fs.readFileSync(guideDir+'index.html','utf8');
assert.equal((guide.match(/<h1[ >]/g)||[]).length,1,'4-person guide has exactly one H1');
const guideTitle=guide.match(/<title>(.*?)<\/title>/)[1].trim();
const guideH1=(guide.match(/<h1[ >][\s\S]*?<\/h1>/)||[''])[0].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const guideQuery='how much sushi rice for 4 people';
assert.ok(guideTitle.toLowerCase().includes(guideQuery),'4-person guide title targets the query');
assert.ok(guideH1.toLowerCase().includes(guideQuery),'4-person guide H1 targets the query');
assert.ok(guideTitle.length<65,'4-person guide title length');
assert.ok(guide.includes('rel="canonical" href="'+guideUrl+'"'),'4-person guide canonical');
assert.ok(guide.includes('<html lang="en">'));
assert.ok(guide.includes('<meta name="viewport" content="width=device-width, initial-scale=1">'),'4-person guide viewport meta');
assert.ok(guide.includes('<meta name="robots" content="index, follow, max-image-preview:large">'));
assert.ok(!/noindex|nofollow/.test(guide),'4-person guide is indexable');
const guideDescription=guide.match(/name="description" content="([^"]+)"/)[1];
assert.ok(guideDescription.length>=100&&guideDescription.length<=165,'4-person guide description length');
for(const prop of ['og:title','og:description','og:url'])assert.ok(guide.includes('property="'+prop+'"'),'4-person guide has '+prop);
assert.ok(guide.includes('property="og:url" content="'+guideUrl+'"'),'4-person guide og:url matches canonical');
for(const number of ['400 g','2 US cups','960 g'])assert.ok(guide.includes(number),'4-person guide states '+number);
assert.match(guide,/8[\u2013-]10/,'4-person guide states an 8-10 roll range');
assert.ok(guide.includes('about 100 g'),'4-person guide states rice per roll');
assert.ok(guide.includes('100 g dry \u2248 240 g cooked'),'4-person guide states the dry-to-cooked conversion');
assert.match(guide,/2\.4/,'4-person guide states the 2.4x conversion factor');
assert.ok(guide.includes('href="/#calculator"'),'4-person guide links back to the calculator');
assert.ok(guide.includes('href="/how-much-sushi-rice-per-person"'),'4-person guide links to the per-person guide');
assert.ok(!guide.includes('id="calculator"'),'4-person guide does not duplicate the calculator');
assert.ok(guide.includes('<script src="/analytics.js" defer></script>'),'4-person guide includes the shared analytics loader');
assert.equal((guide.match(/<script/g)||[]).length,1,'4-person guide ships only the shared analytics loader');
assert.ok(html.includes('<a href="/guides/how-much-sushi-rice-for-4-people/">'),'homepage links to the 4-person guide');
const guideEntry=sitemapEntries.find(e=>e.loc===guideUrl);
assert.ok(guideEntry,'sitemap lists the 4-person guide');
assert.match(guideEntry.lastmod,/^\d{4}-\d{2}-\d{2}$/,'4-person guide lastmod format');
assert.ok(!Number.isNaN(Date.parse(guideEntry.lastmod)),'4-person guide lastmod is a real date');
const perPersonDir='dist/how-much-sushi-rice-per-person/';
assert.ok(fs.existsSync(perPersonDir+'index.html'),'per-person guide page is built');
const perPerson=fs.readFileSync(perPersonDir+'index.html','utf8');
assert.equal((perPerson.match(/<h1[ >]/g)||[]).length,1,'per-person guide has exactly one H1');
const perPersonTitle=perPerson.match(/<title>(.*?)<\/title>/)[1].trim();
const perPersonH1=(perPerson.match(/<h1[ >][\s\S]*?<\/h1>/)||[''])[0].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const perPersonQuery='how much sushi rice per person';
assert.ok(perPersonTitle.toLowerCase().includes(perPersonQuery),'per-person guide title targets the query');
assert.ok(perPersonH1.toLowerCase().includes(perPersonQuery),'per-person guide H1 targets the query');
const perPersonOpening=perPerson.slice(0,perPerson.search(/<h2[\s>]/i));
assert.ok(perPersonOpening.includes('125 g')&&perPersonOpening.includes('300 g'),'opening states 125 g dry and about 300 g cooked');
assert.ok(perPersonOpening.includes('75 g')&&perPersonOpening.includes('180 g'),'opening states 75 g dry and about 180 g cooked');
assert.ok(perPerson.includes('2 × 125 g')&&perPerson.includes('250 g'),'per-person guide has a 2-person worked example');
assert.ok(perPerson.includes('4 × 125 g')&&perPerson.includes('500 g'),'per-person guide has a 4-person worked example');
assert.match(perPerson,/2\.4/,'per-person guide states the 2.4x conversion');
assert.ok(perPerson.includes('100 g dry rice')&&perPerson.includes('240 g cooked'),'per-person guide states 100 g dry ≈ 240 g cooked');
assert.ok(perPerson.includes('href="/#calculator"'),'per-person guide links back to the calculator');
assert.ok(perPerson.includes('href="/guides/how-much-sushi-rice-for-4-people/"'),'per-person guide links to the 4-person guide');
assert.ok(html.includes('<a href="/how-much-sushi-rice-per-person">'),'homepage links to the per-person guide');
const riceRollSections=[['rice-per-roll-type','How much rice per sushi roll, by roll type'],['rice-for-10-and-24','How much sushi rice for 10 rolls (and 24)'],['plan-by-rolls','Plan by rolls in the calculator'],['rice-per-roll-faq','Rice-per-roll FAQ']];
riceRollSections.forEach(([id,heading],i)=>{assert.ok(html.includes('id="'+id+'"'),'homepage keeps section #'+id);assert.ok(html.includes('<h2 id="'+id+'-title">'+heading+'</h2>'),'homepage keeps heading: '+heading);if(i)assert.ok(html.indexOf('id="'+id+'"')>html.indexOf('id="'+riceRollSections[i-1][0]+'"'),'rice-per-roll sections stay in order');});
const app=fs.readFileSync('dist/app.js','utf8');
for(const eventName of ['visit','tool_used','result_received','export'])assert.match(app,new RegExp("track\\('"+eventName+"'"),'homepage funnel event '+eventName+' is recorded in app.js');
const analyticsJs=fs.readFileSync('dist/analytics.js','utf8');
assert.match(analyticsJs,/analyticsTags/,'dist/analytics.js reads analyticsTags from config');
const analyticsLoader='<script src="/analytics.js" defer></script>';
assert.ok(html.includes(analyticsLoader),'homepage includes the shared analytics loader');
assert.ok(guide.includes(analyticsLoader),'4-person guide includes the shared analytics loader');
assert.ok(perPerson.includes(analyticsLoader),'per-person guide includes the shared analytics loader');
const answerCopy='Per person: 125 g dry rice (about 300 g cooked). 4 people: 500 g dry rice (about 1,200 g cooked). 10 thin rolls (hosomaki): 360 g dry rice. 10 inside-out rolls (uramaki): 500 g dry rice.';
assert.equal((html.split(answerCopy).length-1),1,'homepage has one answer line for per person, 4 people, 10 thin rolls and 10 inside-out rolls');
assert.ok(html.indexOf(answerCopy)<html.indexOf('id="calculator"'),'answer line sits above the calculator');
const fourPersonContrast='4-person main meal: 500 g raw rice → 1,200 g cooked rice → 100 ml vinegar, 60 g sugar, 15 g salt, and 600 ml water.';
assert.equal((html.split(fourPersonContrast).length-1),1,'homepage has a single 4-person seasoning contrast matching the calculator default main meal');
function tablesIn(doc){
  const found=[];
  const open='<table';
  const close='</table>';
  let from=0;
  while(from<doc.length){
    const start=doc.toLowerCase().indexOf(open,from);
    if(start<0)break;
    const end=doc.toLowerCase().indexOf(close,start);
    assert.ok(end>start,'table markup is closed');
    found.push(doc.slice(start,end+close.length));
    from=end+close.length;
  }
  return found;
}
const tables=tablesIn(html);
const portionTables=tables.filter(t=>t.includes('Per person, main meal')&&t.includes('4 people, main meal')&&t.includes('10 thin rolls'));
assert.equal(portionTables.length,1,'homepage keeps a single portion table and does not repeat those guest counts in a second comparison table');
for(const cell of ['<td>125 g</td>','<td>about 300 g</td>','<td>500 g</td>','<td>about 1,200 g</td>','<td>360 g</td>','<td>about 864 g</td>'])assert.ok(portionTables[0].includes(cell),'portion table includes '+cell);
assert.equal(tables.filter(t=>t.includes('100 ml')&&t.includes('60 g')&&t.includes('15 g')&&t.includes('600 ml')).length,0,'4-person seasoning contrast is not repeated as a second table');
const guideStart=html.indexOf('id="guide"');
const guideEnd=html.indexOf('id="faq"');
assert.ok(guideStart>=0&&guideEnd>guideStart,'homepage keeps the compact guide section');
const guideSection=html.slice(guideStart,guideEnd);
assert.equal((guideSection.split('Wash, cook, season, cool, and roll.').length-1),1,'homepage keeps one compact wash, cook, season, cool, and roll method');
assert.equal((guideSection.match(/<li[ >]/g)||[]).length,0,'method is one compact line, not a step list');
assert.ok(html.includes('<a href="/#calculator">Plan your sushi night</a>'),'page end Plan your sushi night links back to the homepage calculator');
assert.ok(html.lastIndexOf('<a href="/#calculator">Plan your sushi night</a>')>guideEnd,'Plan your sushi night link is at the page end');
for(const [doc,label] of [[html,'homepage'],[guide,'4-person guide'],[perPerson,'per-person guide']]){
  for(const m of doc.matchAll(/href="([^"]+)"/g)){
    const href=m[1];
    if(href.toLowerCase().indexOf('calculator')<0&&href.toLowerCase().indexOf('how-much-sushi-rice')<0&&href.indexOf('/guides/')<0)continue;
    assert.ok(href.toLowerCase().indexOf('github.com')<0,label+' guide/calculator link is an on-site path, not a GitHub file URL: '+href);
  }
}
assert.ok(html.includes('id="rice-per-roll-type"')&&html.includes('id="rice-for-10-and-24"')&&html.includes('id="plan-by-rolls"')&&html.includes('id="rice-per-roll-faq"'),'homepage keeps the roll-based rice sections');
assert.ok(html.includes('<script src="/analytics.js" defer></script>'),'homepage keeps the analytics include');
console.log('SEO checks passed: homepage metadata/schema, sitemap entries with lastmod, 4-person and per-person guide metadata, core numbers, internal links, answer-first copy, single portion table, compact method, Plan your sushi night, on-site guide/calculator links, rice-per-roll sections, funnel events, and analyticsTags loader.');
