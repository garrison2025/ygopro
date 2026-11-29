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
