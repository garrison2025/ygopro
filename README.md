# Card Workshop — V2 development preview

Independent Yu-Gi-Oh! tools, English-first. No affiliation with Konami. No ads, paid backend, or official artwork.

## Build
Node 22. `npm test`, `npm run build`; Cloudflare Pages build command `npm run build`, output `dist`. Serve over HTTP, not file://. No npm dependencies. `npm run sync:data` explicitly fetches the public YGOPRODeck API into data/cards.json; validate data rights and coverage before publishing. A failed sync preserves the previous snapshot. The offline build is intentionally valid without data (catalog import available). Do not turn on indexing or advertising yet.

## Scope and limitations
75 planned routes (20 core, 40 archetype, 15 set), plus home/trust pages. First implementation: YDK import/export, shared editor, undo/redo, structural checks, exact single-category probability, seeded hand simulation with manual zones, uniform training pack/draft, search and local collection, custom banlist and user-provided rule imports, original canvas fan card maker. All preview pages noindex. Full official data coverage review, rule versions, historical pools, Genesys integrated points checks, reviewed deck templates, exact pack odds, original image rights, SEO configuration and end-to-end browser tests are outstanding. No template or official odds are fabricated. Preview uses localStorage, not IndexedDB yet. Page-specific metadata and canonical domain require verified release. A catalog snapshot is not an authorization to redistribute copyrighted text or art.

## Production gate
Do not remove noindex until V2 content and E2E checks pass, rights reviewed, exact keyword manifest incorporated and real production origin configured. Keep within 15k files / 20 MiB per file. Free hosting budget only. No automatic paid services.

## Verified development snapshot (2026-11-29)
GitHub Actions run [46213418603](https://github.com/garrison2025/ygopro/actions/runs/46213418603) imported 14,709 cards, 1,035 unique set names, 675 unique archetype names, 253 TCG restriction labels and 199 OCG restriction labels. These are API-derived factual fields, not independently certified official data. The workflow ran 8 tests (8 passed), built 87 files, and verified all 75 preview routes. No art or effect text included. Snapshot remains rights-unreviewed. Research contains the 75 page configurations and 328 mapped keywords; it is not shipped in dist.

## Edison historical snapshot
The separate `data/edison.json` snapshot was imported successfully: 3,662 pool IDs, 135 official restriction entries matched to 135 unique IDs (45 Forbidden, 70 Limited, 20 Semi-Limited), no unmatched or ambiguous names. The build integrates this frozen snapshot without modifying modern TCG restrictions. Source: YGOPRODeck Edison API and Konami March 1, 2010 Advanced list. This is not a verification of historical errata or rulings. The historical import ran 34 tests successfully; full browser regression on the frozen snapshot is required before merge.

## Digital formats (2026-11-29)
Master Duel snapshot: YAML Yugi limit-regulation API, effective 2026-11-24; 213 records, 112 forbidden, 77 limited, 24 semi-limited. Konami database IDs mapped to passcodes through YGOPRODeck misc fields, zero unmatched or ambiguous IDs. Community snapshot, not official real-time certification. Duel Links Speed Duel has shared Limited 1/2/3 group totals, 20–30 main and at most 9 extra slots, no standard ranked Side Deck; dated user-supplied JSON list is supported for a session. No full current Duel Links restriction list, Skills, account unlocks or Rush Duel legality validated. The import ran 39 tests and a static build successfully.

## SEO/GEO release foundation
Run `npm run build && node scripts/check-dist.mjs` to verify initial HTML, unique metadata, links and preview safeguards. See `research/release-evidence.md`. Production indexation is deliberately blocked by the default release policy until the custom origin and approved index routes are confirmed. Do not change Cloudflare environment variables to production before release review.

## Set checklist and local artwork
Set pages expose actual printing codes, rarity labels, distinct-card ownership progress, CSV export and preselected pack simulator links. Optional user-provided images are converted to compact WebP and stored in local IndexedDB (100-image limit). No official card images are redistributed, and local images are not in JSON backups. Browser regression uses a generated valid PNG plus invalid-file rejection and checks all 75 planned desktop routes and 20 core mobile routes. Results must be read from the latest CI run, not inferred from this description.

## Route-specific data loading
Catalog-dependent pages load only their required snapshot. Deck builders and points tools load one format shard; pack, database and tester pages skip unrelated format pools; card maker and plain directories load neither. Theme directories load only the practice list index. Data requests run concurrently; optional image loading cannot block initialization indefinitely. `reports/data-loading.json` records uncompressed payload sizes by route, not measured network transfer or Core Web Vitals. The existing aggregate format file is retained for verification compatibility. Browser tests assert exact request sets for all 95 page/viewport cases.
