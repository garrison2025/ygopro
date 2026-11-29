# Release state contract

A commit, green CI, PR merge, Cloudflare deployment, HTTP 200, Google indexing and AI citation are distinct states.

| State | Claim allowed | Required evidence |
|---|---|---|
| IMPLEMENTED | Code exists | Exact branch/commit and diff |
| CI_VERIFIED | Applicable automated tests passed | Workflow URL, exact head SHA, totals and exclusions |
| PREVIEW_VERIFIED | Correct preview artifact works and is noindex | Deployment identity, live HTTP headers, browser task check |
| PRODUCTION_VERIFIED | Custom-domain artifact matches intended SHA | Deploy ID, build-info SHA, live HTTP and task tests |
| SEARCH_VERIFIED | Search property and indexation observed | Verified GSC/Bing property, sitemap result and dated query/index report |
| AI_REFERRAL_VERIFIED | Identifiable AI citation/referral observed | Prompt/model/date/cited URL or identifiable referral and attribution limits |

Report each state independently. A production site can be verified while search and AI evidence remain NOT RUN.

## Current project state
- V2 core scope: implemented across the existing 75 tool routes; latest code changes require exact-head CI verification.
- Preview safeguards: implemented in build policy; live Cloudflare HTTP verification has not been obtained in this session.
- Production: BLOCKED by owner-supplied custom domain, public contact email and source-review approval.
- Search: NOT RUN; no GSC property/sitemap evidence supplied.
- AI referral/citations: NOT RUN.
- Ads/GA4: disabled; separate owner approval and privacy/consent work required.

Never turn NOT RUN into PASS because a script exists or a prior commit passed.
