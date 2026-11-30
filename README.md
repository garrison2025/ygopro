# Duel Card Tools — independent Yu-Gi-Oh! browser toolkit

English-first, free, local-first fan tools. Not affiliated with or endorsed by Konami. No ads, paid backend, account system or bundled official artwork are enabled.

## Build and test

- Runtime/build: Node 22; `npm run build` writes static output to `dist`.
- Core checks: `npm test`, `node scripts/check-dist.mjs`.
- Browser/performance checks: `node scripts/browser-ui.mjs`, `node scripts/browser-compatibility.mjs`, `node scripts/lighthouse-release.mjs` (CI installs the test-only browser tooling).
- Cloudflare Pages: production branch `main`, build command `npm run build`, output `dist`.
- The static runtime has no paid services or server functions. `npm run sync:data` explicitly fetches YGOPRODeck API data into the local development snapshot; validate source terms and the exact distributed fields before a production release.

## Approved product scope

- 20 core tool pages.
- 40 archetype/theme practice pages.
- 15 card-set checklist pages.
- 7 supporting public pages: About, Privacy, Sources, Terms, Credits, Contact and Changelog; plus home and 404.
- 328 mapped keywords: 156 core and 172 long-tail. See `research/keyword-content-audit.json` and `research/page-seo.json`.

No additional tool routes or keyword clusters are added without an explicit product decision. Long-tail pages stay noindex unless their own entity, data, content, source and quality gates pass.

## Current capabilities and limits

The project includes shared deck building, YDK/YDKE import/export, undo/redo, local deck slots/backups, format-specific structural checks, probability calculations, seeded hand testing, manual test zones, virtual training packs/draft, card search, local collection, custom restriction lists, original canvas fan-card creation, set checklists and user-selected local artwork.

GOAT and Edison references are source-labelled. The Edison list is a community transcription and is not independently verified against the original registration. GOAT rules are separated from modern 15-card extra-deck limits. Pack simulation is a labelled training model when actual product odds are not established; it is not a claim about real pull rates. Duel Links full skill/unlock rules, some digital legality states and real-time tournament rankings remain incomplete or unknown.

The factual catalog snapshot is API-derived and not independently certified official data. API access is not a licence to redistribute publisher artwork or full card text. No official card images, logos or full effect text are bundled. User-selected images remain local in IndexedDB; deck and preference state use browser storage. Deck contents, local artwork and imported files are not sent to analytics.

## SEO/GEO and release state

- 75 tool routes have route-specific static HTML and unique metadata.
- 328 keyword records are validated for unique ownership and valid paths; live current US rankings for all terms have not been measured.
- Preview stays noindex, disallows crawling, and emits no production sitemap or canonical.
- Visible breadcrumbs and index-gated truthful structured data are generated from the same route configuration.
- The bundled catalog is parsed and indexed in a module worker to reduce main-thread blocking.
- Search Console, GA4, AI citation/referral metrics and field Core Web Vitals are not yet verified.

Do not enable production indexing until the real custom domain, public contact email, source-review decision, page allowlist and production rehearsal are complete. Ads and analytics remain disabled pending separate owner approval. See `CLOUDFLARE.md`, `docs/PRODUCTION-RELEASE-CHECKLIST.md`, `OPC-BUSINESS-GATE.md` and `SEO-GEO-QUALITY-GATE.md`.

## Data snapshot notes

The dated 2026-11-29 snapshot recorded 14,727 card records, 1,036 set labels and 675 archetype labels in the latest verified main build. Run `node scripts/check-coverage.mjs` for current exact counts and product-size discrepancies; CI publishes the generated report. Those are API-derived counts, not a claim of complete official coverage or commercial redistribution rights. The Edison, Master Duel, Duel Links and Genesys data sources, effective dates and gaps are recorded in `research/release-evidence.md`.

## Release evidence

Always read the CI results for the exact PR head SHA. A planned check, a previous run or a passing unit test does not substitute for the latest browser, Lighthouse, Cloudflare HTTP and source-review evidence.
