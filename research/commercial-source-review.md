# Commercial source review — 2026-11-29

Purpose: an ad-supported independent browser tool, no official artwork or card effect text shipped by default. This is a source and engineering risk review, not a license grant or legal opinion.

| Asset / data | Public evidence | Site treatment | Remaining limitation |
|---|---|---|---|
| YGOPRODeck v7 card metadata | https://ygoprodeck.com/api-guide/ — public free API; requests local caching and rate limit (20/s); prohibits continual image hotlinking | Normalized local factual fields; source attribution; bounded sync; no direct browser API traffic | Public API terms are not an express blanket commercial redistribution license for underlying IP or database rights |
| Official card illustrations / logos / text | https://www.konami.com/yugioh/information/22081 — warns against unauthorized reposting of official site and database imagery | Original information-card emblems and original fan-card layout; user-selected art remains local; official database links; no default artwork or effect text | No blanket official asset permission established; keep excluded unless applicable rights confirmed |
| YAML Yugi limit regulation data | https://github.com/DawnbrandBots/yaml-yugi-limit-regulation — source code outside data is AGPL-3.0-or-later; distinguishes effective/current and upcoming lists | Reference normalized restriction facts, maintain attribution and date; no pipeline code copied | Code license must not be assumed to cover data. Regional source differences and upstream database rights remain; no full Duel Links list in API |
| YAML Yugi card text | https://github.com/DawnbrandBots/yaml-yugi — explicitly attributes most card text to the original rights holders | Not bundled | Do not infer commercial reuse rights from AGPL code license |
| Historical tournament deck composition | Dated Konami event pages recorded individually in src/event-decks.mjs | Minimal card names and quantities, event/date/position and links; no copied articles, images or player profiles; exact ID and count validation | Factual reconstruction reduces risk but database/collection rights and source terms may vary by jurisdiction. No claim of blanket permission |
| Competitor event indexes | Source links in src/competitive-references.mjs | Selected factual result references; external archives link out | Not a competitor database mirror, no inferred rankings, no automated scraping |
| TopDeck.gg | https://topdeck.gg/developer-terms | Not integrated, no credentials or imported API data | Intended ad-supported use requires terms compatibility |
| Original site code and visual assets | src/style.css, src/shell.mjs, src/app.mjs | Independent Card Workshop brand and abstract card emblems; no affiliation claim | Do not imply Konami endorsement |

## Practical release decision
Retain the existing data-minimized architecture rather than adding official artwork or effect text. Do not require a separate publisher letter as the only possible path for every factual field, but do not represent API availability or competitors' operation as proof of rights. Verify applicable source terms for commercial distribution and document operator decision; seek targeted permission or substitute local user imports / source links if a specific source cannot be justified. No new paid dependencies.

## Ads and local user data
Current production-like and deployed preview policy restricts scripts and connections to same origin. User decks, local art and backup data stay in the browser. No advertising/analytics scripts are installed. A future ad integration needs a separate review: third-party scripts running in the same document can read same-origin storage, and CSP alone does not sandbox an allowed script. Prefer isolation on a distinct origin or sandboxed frame where supported, or place ads on content-only pages on a distinct origin. Do not relax CSP globally without testing. Actual ad-provider compatibility, consent requirements, and isolation remain unverified.

## Release boundary
This review is not authorization to open indexing. Confirm actual domain and operator contact; verify source/rights decision and updated deployment; then use reviewed allowlist release configuration. No claim of field CWV, search indexing or AdSense approval.

## Added data after the initial review (PRs 28–34)

The bundled regional rule references contain 3,146 mapped records across nine dated community versions. Master Duel rarity groups contain 13,993 passcodes and digital rarity labels from the documented YGOPRODeck API, with craftability unverified. Duel Links contains 273 historical name/status facts from https://yugipedia.com/wiki/October_8,_2026_Lists ; 208 match the existing API pool and 65 do not. Retain original source links and source dates, exclude page prose, illustrations and official effect text. Source-specific commercial database and reuse rights remain subject to operator review; technical mapping and public availability do not grant permission. Pack-model probabilities are original calculations under stated independent-draw assumptions, not official odds. No additional remote browser requests, ad scripts or paid dependencies have been introduced.
