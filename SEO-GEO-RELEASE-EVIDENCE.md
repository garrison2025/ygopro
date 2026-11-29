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
