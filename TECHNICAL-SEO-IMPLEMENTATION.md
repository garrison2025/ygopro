# Technical SEO implementation — Card Workshop

## Static page contract
- Generate initial HTML for all 75 tool routes and public pages.
- Every route has one title, H1 and unique description; useful task instructions, examples, limitations and sources are present before the interactive workspace.
- Core tools may hydrate locally; SEO-critical content and links must not depend solely on client JavaScript.
- Internal links are ordinary crawlable anchors. Search/filter/share parameters are not indexable pages.

## Preview and production
- Preview default: noindex meta and header, robots Disallow, no sitemap and no production canonical.
- Production: exact verified HTTPS custom origin, explicit page allowlist, self-canonical, index/follow only for approved pages, sitemap only for approved routes.
- 404 must return a true 404 at the host. Redirect/canonical/host normalization must be verified by live HTTP, not inferred from static source.
- Never use a fixture domain or invented commit SHA.

## Structured data
Use `TRUST-AND-STRUCTURED-DATA-GATE.md`. Schema describes visible content only. Do not add Article to tool pages or invent Organization/ratings/authors.

## Performance and accessibility
- Tool modules and data load only when needed.
- Catalog parsing/index construction runs in a module worker.
- Keep local user data out of URLs and analytics.
- Test keyboard, focus, contrast, mobile overflow and reduced motion.
- Lighthouse lab results and real-user field CWV are different; label each correctly.

## L1 / L2 / L3
- L1: deterministic build, route, HTML metadata, link, sitemap, schema and unit checks.
- L2: full browser, accessibility, performance, release preview and production-domain verification.
- L3: after production data exists, review GSC queries/indexation, field CWV, AI referrals and traffic changes. Do not invent L3 evidence before launch.
