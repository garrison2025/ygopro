# SEO / GEO release evidence

## Current verified implementation
- 75 tool routes with unique page metadata and static task content.
- 328 keyword records are validated for count, unique term ownership and valid target path.
- Preview robots/meta/header controls keep all routes noindex; no sitemap or canonical is emitted without a production origin.
- Visible breadcrumbs and matching index-gated BreadcrumbList data are generated from the same route configuration.
- WebApplication data is emitted only for real free browser tools; no ratings or reviews are fabricated.
- Home and public trust pages are static and do not load the workspace app.
- Four public support pages (Terms, Credits, Contact, Changelog) are part of the release build; their inclusion does not add tool routes.

## Not yet verified
- Current US live SERPs for all 328 terms.
- Search Console property ownership, sitemap submission, indexing and actual query data.
- GA4 property, consent settings or AI referral report.
- AI assistant citations or measurable GEO visibility.
- Production canonical host, redirects, public contact and production sitemap.
- Real-user Core Web Vitals (field p75).

## Current state
Preview remains noindex by design. Do not change `release-policy.json` to production until the custom origin, public contact and source review are confirmed. See `CLOUDFLARE.md` and `docs/PRODUCTION-RELEASE-CHECKLIST.md`.

## Practical SEO closeout, 2026-11-30
328 mapped terms across 75 tools: 69 core-task, 130 practice-task, 25 set-checklist, 4 dated-reference, 67 data-limited, 33 conditional. All 20 primary intents have public competitor samples in research/final-search-intent-evidence.md. Do not make a fresh 328-query US rank export a prerequisite for first indexing: Google Search Essentials describes crawl access, successful HTTP response and indexable content, not a competitor rank report (https://developers.google.com/search/docs/essentials/technical). After approved launch use free Search Console country=United States, query and page reports to prioritize measurable demand; this is site performance, not an exact live SERP or proof that all 328 terms receive impressions. Preserve original US research and never invent positions or search volumes. Current preview remains intentionally noindex.
