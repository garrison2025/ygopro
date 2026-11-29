# Release QA checklist

## Scope and content
- [ ] Exactly 20 core tool routes and 55 initial long-tail routes retained.
- [ ] 328 keyword rows preserved; one owner path per keyword.
- [ ] Terms, Privacy, About, Credits, Sources, Contact and Changelog are present.
- [ ] Unknown rules, odds, historical data and rights status are labelled honestly.

## Automated tests
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `node scripts/check-dist.mjs`
- [ ] `node scripts/browser-ui.mjs`
- [ ] `node scripts/browser-compatibility.mjs`
- [ ] `node scripts/lighthouse-release.mjs`
- [ ] Exact PR head SHA recorded; all required CI workflows green.

## Deployment
- [ ] Preview noindex, robots Disallow, no sitemap/canonical.
- [ ] Build info and release manifest match the deployed commit.
- [ ] Domain DNS, HTTPS, canonical host and redirects verified over HTTP.
- [ ] Production allowlist, sitemap and 301s verified.
- [ ] Rollback tested against a complete matching build and data manifest.

## Rights and operations
- [ ] Source-specific reuse review recorded.
- [ ] Public contact email verified and approved.
- [ ] No unlicensed publisher art/effect text in the distributed build.
- [ ] GA4/Search Console setup owner-approved; privacy and consent text accurate.
- [ ] Advertising approval, publisher ID, ads.txt and applicable CMP verified before enabling ads.
