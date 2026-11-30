# Practical launch closeout — 2026-11-30

Scope: Card Workshop / ygopro; 20 core tools, 55 long-tail tools, 328 mapped terms. This records actual competitor evidence and a zero-fixed-cost release path, not a grant of rights, a real-device test report, or a new approval to index or monetize.

| Item | Evidence | Decision |
|---|---|---|
| Search intent | 20 core intent families reviewed; all 328 terms mapped and classified. | No mandatory full fresh 328-query US rank export before first indexing. Keep unresolved ranks marked unknown. |
| Actual device | 242/242 automated browser/viewport scenarios; 150 route checks; Lighthouse gate; latest deployed preview audited. | Keep existing gates. Optional physical-device smoke test; no paid certification dependency. |
| Rights | Free public API with local cache instructions; competitor precedent; API commercial redistribution scope not explicit. | Field-level review, minimal factual records and attribution. Resolve specific conflicting terms before affected commercial distribution. No blanket manufacturer letter requirement or permission claim. |

## Source precedent and decision tree
- Yugioh Decks: https://www.yugiohdecks.net/about/ — public explanation of periodic free API snapshot and bundled data, unofficial fan project.
- YGO-Decklab: https://ygo-decklab.com/en/terms and https://ygo-decklab.com/en/pricing — declared public API source and commercial offerings. No inference of its private license.
- YGOPRODeck: https://ygoprodeck.com/api-guide/ — public access, caching and rate limit; https://ygoprodeck.com/card-database.php?archetype=Live+Twin — website-use restrictions must be reconciled with API reuse.
- YAML Yugi data is not licensed by its software AGPL merely because it is public. Keep separate source review; do not mirror text/art. YgoMaster historical data is user-import only. See research/commercial-source-review.md.

1. Retain independent UI and minimal factual metadata; exclude official artwork, logos, card backs, complete effect prose, copied website layout and proprietary competitor extracts.
2. Review the relevant source terms and exact fields, including separate community source data. An applicable clear permission or other justified legal basis is sufficient; do not require every rights holder to send a general letter.
3. If API-specific terms conflict with website restrictions or are unclear, use the official support channel (https://app.ygoprodeck.com/help/) for a narrow clarification. Do not assume a reply or silence authorizes use. If not resolved, exclude or replace that affected distributed source; re-run functional checks before claiming parity.
4. Owner confirms source-specific decision and index allowlist; first release without ads on verified custom origin. Ads need a separate actual provider and privacy review. Preserve current preview until prerequisites met.

### Original draft retained for context (superseded by sent inquiry)
Subject: YGOPRODeck API v7 factual-data use in an independent free deck tool

Hi Alan, we operate an independent Yu-Gi-Oh! fan utility at https://ygopro.pages.dev/. We use the documented v7 API with periodic local caching, rate limits and attribution. We distribute only normalized factual fields (names, IDs, types, stats, set codes/rarities and format labels), not official artwork or full card effect text, and do not scrape your website. The tool will remain free, with possible display advertising on a future custom domain. Does your API policy permit this specific cached factual-data use on a public ad-supported website, and are there additional attribution or redistribution conditions we should follow? Thank you.

## Search operations, no paid SERP service required
- Preserve original research/keyword-content-audit.json and all 328 keyword owners; 33 conditional and 67 data-limited terms are not guaranteed intent matches.
- Initial quality gate: page-by-page primary intent, real functionality, unique static explanation, source/date, canonical and internal links. Google technical requirements: https://developers.google.com/search/docs/essentials/technical.
- After verified domain and approved indexing, submit sitemap, inspect canonical/index status, then use Search Console Performance, country United States, web search, query + landing page; compare 28-day periods once sufficient data exists. https://developers.google.com/search/docs/monitor-debug/google-analytics-search-console and https://support.google.com/webmasters/answer/10268906. Report actual impressions, clicks, CTR and average position; not a competitor top-10 SERP export. No rank claimed for absent query rows. Exact rank export optional only for specific later decisions.

## Optional physical-device smoke check (not yet run)
Use the live site https://ygopro.pages.dev/ on Android Chrome or iOS Safari, no paid account required if a physical phone is available. Record date, device model, OS/browser, build-info commit, pass/fail and screenshots. A free BrowserStack trial is an alternative if available (https://www.browserstack.com/users/sign_up); no enrollment or paid plan has been created. Do not report desktop viewport emulation as physical hardware.

| Test | Expected |
|---|---|
| Home and navigation | No horizontal scroll; tools can be reached using touch |
| Deck Builder | Search a card, add/remove, undo, refresh to verify saved copy |
| Deck Tester | Draw a hand, move a card, undo |
| Pack Simulator | Open a set, view pulls and export |
| Card Database | Open detail and return to results |
| Genesys | Search points and add eligible card; no unknown-value zero assumption |
| Master Duel | Open crafting panel, edit owned copies; preserve local data |
| Card Maker | Export original PNG locally |

For physical-device feedback, report only reproducible issues; ordinary improvements after launch can use real-user evidence. Never claim field CWV or device certification from automated tests.

## Current evidence
Main ad45111 exact deployment audit 46356810546; static 46356810518; browser 46356810513. PR #55 exact head d9f7d17 static 127/127, compatibility 242/242, Lighthouse and browser all passed. Final domain, approved contact, source decision and initial index allowlist are still pending. No change to release-policy.json; no ads, tracking or paid dependency.

## Outreach status — 2026-11-30
The project owner and prior project record report that the focused API inquiry was sent to admin@ygoprodeck.com, subject “YGOPRODeck API v7 – cached factual data use on a free ad-supported tool”. Do not send again. No reply or grant has been verified in this change. Public distribution, indexing and advertising remain subject to the existing source-specific release gate.

### Format coverage audit — 2026-11-30
- Genesys bundled API pool: 14,709 IDs and 14,709 explicit point values (13,936 zero, 773 positive); these raw counts include ineligible card types and are not a certified current legal-pool size. All 750 rows of the pinned 2026-11-28 region-unconfirmed TCG community snapshot agree by ID and value with the API; 23 additional positive API records are not in that reference. The previously captured English official source observation lacked verified effective date, so do not activate it, erase the extra values, or infer missing zero values. The UI exposes actual eligible coverage and unknown entries, including when a local partial list is selected.
- Duel Links October 8 snapshot: 208 pool-matched records, 61 unique catalog identities outside the format pool, four without local ID (Unsinkable Titanica, Imitation, Synch Realm (Duel Links), Kiteroid). Source names can be linked for review; no invented passcodes or pool membership. The dated list is not a complete current Speed Duel pool.

## Dated TCG announcement reconciliation — 2026-11-30
The official Magnificent Maestros announcement identifies 23 initial values effective 2026-11-13 (https://yugiohblog.konami.com/2026/genesys/magnificent-maestros-points-update/). A regression test compares the 23 API-only positive records against the announcement by catalog name and value, rather than assuming equal counts prove identity. The official Glorious Victors announcement (https://yugiohblog.konami.com/2026/genesys/glorious-victors-points-update/) supplies 12 initial values effective 2026-12-04; shown separately as a dated reference, never automatically applied to current points or imported lists. No future eligibility inferred. The four Duel Links names are reference-only; community evidence identifies video-game-only cards (https://yugipedia.com/wiki/Duel_Links), but no compatible local ID or full eligibility evidence has been confirmed. Do not create synthetic passcodes. Gmail recheck on 2026-11-30 located the sent API inquiry and no matching incoming response. Candidate domain registration and ownership remain unverified. No release policy change.

## Duel Links practical coverage — 2026-11-30
11 Speed Duel changes effective December 1, reported by https://www.ygocombo.com/news/duel-links-banlist-december-2026/ and https://ygorganization.com/duel-links-forbidden-limited-list-and-skill-changes-for-november . Reconcile against October 8 baseline by exact names and previous status; future dated comparison is read-only, date-based automatic default does not imply exact server rollout time. No Rush cards, synthetic IDs, or inferred availability. Exact name restrictions also apply to local catalog records, even for four digital-only names. Four selected activation prerequisite profiles added: Precious Cards of Dark/Light, Icejade Ripple, Eye of United Dragon (local text required for mentions). Initial Extra Deck 6–9 slots based on https://www.duellinksmeta.com/articles/quick-news/september-09-2024/extra-deck-slot and https://ftp.yugipedia.com/wiki/Speed_Duel; Skill-generated in-duel cards not counted as initial slots. No complete skill engine or full card availability claim.

Digital-only supplementary name/quantity checks now combine additional copies of the four reference names with the current deck shared groups, without assigning or exporting fake passcodes. Selected skills also include Starlight Drive, Stardust Acceleration, and Shooting Star Road (13 profiles total); source links accompany every profile. Session-only supplementary counts do not change deck size, card availability, saved deck or YDK. Local effect import refreshes text-dependent skills. No claim of complete official Skill engine.

## Duel Links release-pool reconciliation — 2026-11-30
All 61 historical October restriction names with one exact catalog identity outside the API pool were individually reviewed against Duel Links Meta card release records (source URLs and dates pinned in src/digital-rules.mjs). The raw 8,355 API IDs remain unchanged; a dated, name-checked supplement yields 8,416 distinct known IDs, 269/273 October restriction mappings, and 4 name-only records. Three of the 61 supplemental cards are Forbidden in October and remain excluded from the builder search. No acquisition/ownership claim or artwork/effect redistribution. Examples: https://www.duellinksmeta.com/cards/Snake-Eye%20Ash ; https://www.duellinksmeta.com/cards/Aromaseraphy%20Jasmine ; https://www.duellinksmeta.com/cards/Knightmare%20Corruptor%20Iblee . Kiteroid has a community release record (2019-11-16), but no verified compatible YDK ID; use existing name-only checker. These are community release facts, not a complete or official current game pool. Source-specific commercial review remains pending.
