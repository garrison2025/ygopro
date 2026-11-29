# SEO/GEO release evidence — implementation stage

Based on the approved 75-route and 328-keyword mapping and Website-Starter-Standard technical SEO, GEO growth, trust and release-state contracts. No new independent search intents added.

- 75 route-specific initial HTML contexts: task, steps, method/example, limitations and data link. Long-tail descriptions use actual snapshot counts; generated lists are explicitly practice only.
- 79 HTML pages including home and trust pages; unique title, description and H1 and local links checked in CI.
- Preview stays noindex (meta/header), robots Disallow, no sitemap or canonical to unconfirmed domain. This is not an access-control mechanism. If a URL was indexed previously, robots blocking may prevent crawlers from reading noindex.
- Production build requires RELEASE_MODE=production and explicit reviewed policy (approved HTTPS custom origin and exact allowlist). Default policy blocks production. Sitemap and canonical are produced only for a configured release; only allowlisted pages indexable. Production branch deployment alone is not release approval.
- /build-info.json reports the platform commit variable when available, not a fabricated SHA.
- No invented authors, reviews, organization, contact, schema claims or AI citations. No llms.txt requirement. Optional truthful structured data can be added when final origin is confirmed.
- GEO candidate prompts (hypotheses): build a Yu-Gi-Oh deck online; calculate 3 copies in a 40-card deck; compare Genesys points with TCG limits; test an Edison deck; simulate opening a named set. Target existing pages only. Actual AI citation, referral and search metrics NOT RUN. Distribution: relevant game forums/resource lists only with disclosed affiliation, no bulk spam; not submitted.
- Source/rights review, production origin and operator contact remain outstanding. Actual Cloudflare HTTP, crawler policy, Search Console, Lighthouse and field CWV NOT RUN. Browser regression and static audit must pass on exact PR head before merge. No fixed paid dependencies.

- Independent preview audit: `node scripts/verify-preview.mjs https://ygopro.pages.dev <expected-main-sha>` checks the deployed SHA, preview policy, all 76 application/home routes, noindex headers and meta, robots, sitemap absence and frame protection. The separate Actions workflow checks the live base commit on a PR, not the PR build itself. Actual results must be read from the run; a failed probe is not proof of a broken deployment without diagnosis. This does not measure CWV or verify production indexing.
