# Competitive data policy and competitor benchmark (2026-11-29)
## Source hierarchy
- YGOPRODeck tournament archive https://ygoprodeck.com/tournaments/ uses public results and community curation. Its documented v7 card API is not treated as a licensed tournament feed.
- Master Duel Meta https://www.masterduelmeta.com/tier-list uses recent community topping lists; Duel Links Meta https://www.duellinksmeta.com/tier-list separates formats. Do not reproduce their ranking or infer win rates from selected lists.
- Historical formats: https://beta.goatformat.com/decks and https://www.formatlibrary.com/events/ .
- Chain Link 3 https://chainlink3.com/ shows the usefulness of source-linked tournament aggregations. This does not establish redistribution permission for competitor databases.
- TopDeck.gg https://topdeck.gg/api/docs/ documents a currently free key-based API with Yu-Gi-Oh formats including Edison and Genesys. Public coverage examples: https://topdeck.gg/bracket/tvb-ligan-2-genesys and https://ppg.topdeck.gg/metagame/yu-gi-oh/edison . A developer key and full terms review are prerequisites; no key or authenticated access tested. Do not bypass restrictions or collect private decklists.
## Current delivery
Keep two categories distinct: full local official deck lists validated by exact card ID and section counts; source-linked public event evidence only (no fabricated YDK). A reference to a format archive is not a full decklist or tournament result. Record format, event, date if confirmed, placement category, archetype and source URL. Event date on competitor listing can differ from publication date on official coverage.
## Update path
Prefer official published lists or user-authorized data import; collect facts without copying guides, images or unrelated profiles. For a permitted API, fetch server-side in a bounded scheduled workflow and cache normalized JSON, never ship credentials. Check date, format, duplicates, card IDs, counts, provenance and snapshot age. Separate historical legality from current legality. On unavailable sources retain last valid snapshot with date. No fabricated coverage or metagame ranking. Do not label TCG and Genesys interchangeable. Only compute sample share with a disclosed complete denominator; do not claim match win rate from top cuts.
No new pages or fixed-cost dependencies. Automated ingestion is not yet active; public reference index is manually curated and must be checked before refresh.

## Commercial use clarification
TopDeck developer terms https://topdeck.gg/developer-terms restrict commercialization and advertising uses of API data; free access alone is insufficient for this ad-supported project. No TopDeck API calls or automated scraping, storage or republication until intended use is confirmed permitted. Use official published factual lists and source links first. Keep full competitive archives on directory/theme pages, not the compact general builder.

## Card identity reconciliation
Official names Arrow of Regulus (Konami cid 22322) and Empire of Endymion (cid 22321) correspond to YGOPRODeck legacy names Regulus' Arrow and Endymion Empire. Source URLs are recorded in eventNameAliases. Keep the published input immutable; apply only explicit aliases if the exact official name is absent, then run the same exact-name/structure/count tests. No generic approximate matching.

## Additional event lists (November 29)
North America Genesys Championship, official July 12, 2026 published lists: HERO position 14 (40/15/15), Chimera Hecahands position 15 (41/15/15). Cross-reference: https://ygoprodeck.com/tournament/north-america-wcq-genesys-2026-4749 . Branded mixed ritual build, YCS Houston Advanced, official October 18 published list position 21 (41/15/15). Preserve original event counts and label mixed builds; do not claim pure archetype builds. The July Branded source excerpt did not show a clean full list, so it was not imported. All new records must pass catalog matching, structural checks and browser loading/export before merge. The current local snapshot has seven candidate lists; not a complete tournament database or live feed.
