# SEO configuration

Canonical origin: https://howtogetsushi.com/

The homepage targets sushi rice calculator, sushi rice per person, and mixed sushi rice quantities. Keep its title, H1, portion guide and calculator consistent. The visible brand remains “how to make sushi”. All page and social metadata is English.

The page contains WebSite, WebPage, WebApplication and FAQPage JSON-LD. FAQ schema is descriptive and does not guarantee a Google rich result. Do not add invented reviews, ratings, credentials or recipe nutrition. Keep FAQ answers in the schema identical to the visible text.

robots.txt permits crawling and links the single-page XML sitemap. Only actual canonical pages belong in that sitemap; section anchors are not separate URLs. Update lastmod only when page content changes. The social preview is a local 1200 × 630 PNG generated from social-preview.svg. Font requests use display=swap and preconnect; calculator scripts are deferred.

Validation: `node test-seo.cjs` and `node test-calculator.cjs`.

After deployment, confirm the canonical domain and SEO assets return HTTP 200 without authentication or X-Robots-Tag: noindex. Search Console ownership verification requires the property owner's Google account; submit https://howtogetsushi.com/sitemap.xml there after verification. Do not invent verification tokens. Search engines control crawl timing and ranking.
