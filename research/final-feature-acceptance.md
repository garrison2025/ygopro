# Final feature acceptance — V2.0 scope, 2026-11-29

This records implementation scope; tests must pass before merge. Keep 75 target routes plus existing homepage and trust pages.

| Requested remaining task | Implemented | Not certified / not promoted |
|---|---|---|
| Regional points and restrictions | Full pagination, sort, source links, selectable dated versions, safe add-to-deck, validated local snapshots; read-only official source audit of AMER TCG Sep 21 and Oct 19, and Genesys official points page | Do not activate a source with unknown effective date; absent rows are unknown. No commercial source authorization inferred. |
| Competitive data | 10 previously reconciled dated official lists, filter TCG/Genesys, exact copy overlap, links to official Orlando lists and Oct/Nov recap, dated Master Duel community event report | No latest universal tier ranking or win rate. Some public event excerpts have inconsistent counts or incomplete sections; do not copy as validated decks. |
| 40 themes | Exact composition, count of theme cards and exact five-card chance; editable seeded practice variants for all themes | Theme membership is not playable combo success, no current meta claim. |
| 15 products | Every recorded card and code/rarity, regional source links and published size where available, local collection | Catalog coverage and alternate prints differ from official set size. No absolute manufacturer odds invented. |
| 328 terms | Preserve exact original map, all content decisions, explicit limits, public query examples for all 20 core families | Public web sample is not geo-controlled US SERP; 33 conditional terms and 67 data-limited terms remain qualified. |
| Generation and assessment | Selected theme and seed, preview, apply/undo, objective composition and reference overlap | No automated competitive optimizer or fake strength score. |
| Card names and effects | Punctuation/diacritics tolerant lookup and previously verified alias pairs, ambiguous aliases rejected; optional local effect search | No default official art or full official card text; no claimed all aliases. |
| Digital draft and Skills | Single-player configurable training draft, history and shared deck; source review of official tournament FAQ and competitor Arena | https://www.yugioh-card.com/en/events/ycs-faqs/ describes character Skills as part of event deck construction; no reliable complete skill constraints obtained. https://ygoprodeck.com/master-duel/arena/draft/009c24d6-bc2e-4188-87ee-41f03a50fdff describes a community-inspired drafting model, not official game Arena rules. Do not label our training as a faithful replication. |

Official rules page: https://www.yugioh-card.com/en/genesys/ (most cards cost zero in the actual rules; no missing-row zero assumption without a complete verified dated list). North American TCG current reference: https://www.yugioh-card.com/en/limited/list_2026-10-19/ (delayed Perfectron change November 11); previous https://www.yugioh-card.com/en/limited/list_2026-09-21/. Official source audit is diagnostic only; official page may lack date or have conflicts. Commercial review remains separately required. No real domain or contact assumed, no indexing/ads enabled.

Validation: static checks all 75 routes and 328 keyword rows; 40 theme generators at two seeds and all 15 sets; unit tests on objective overlap and pagination; browser flows and existing cross-browser and mobile-performance gates. A result marked pending is not a pass.

Independent audit run 46242517190: both AMER pages matched 481/481 rows across two dates; now bundled as official-page-observed references (not builder activation), giving 11 snapshots and 3,627 entries including repeat regional/date observations. Genesys official page matched 747/750 entries and all 747 values agree; 3 ambiguous or unmatched identities retained in research/official-rule-source-audit-2026-11-29.json. Effective date of the official Genesys page is not independently established.
