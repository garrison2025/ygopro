# Business and commercial launch gate

**Status: BLOCKED — owner-controlled production decisions and rights review remain outstanding.**

## Approved model
- Free browser-based Yu-Gi-Oh! planning, reference and simulation tools.
- English-first, US search intent; other English markets may arrive organically. No India-specific targeting.
- Static Cloudflare Pages, local browser storage and no fixed paid backend/API.
- Advertising is a later optional revenue model, not part of the current preview.

## Evidence already available
- V2 keyword research and 328-term task mapping.
- Five competitor domain exports and seven page-report screenshots described in the V2 PRD. Their Semrush estimates are not publisher revenue or traffic guarantees.
- Public competitor product features and data-source attributions.
- Public YGOPRODeck API technical documentation and the project's factual-only catalog approach.

## Mandatory owner decisions before production
1. Confirm a real custom HTTPS domain has been purchased and can be bound in Cloudflare Pages.
2. Supply a public, working contact email for privacy, corrections and rights notices. Do not publish a private account email without explicit approval.
3. Review the exact distributed data fields and source terms; record a specific decision in `release-policy.json`. Do not treat a disclaimer as a licence.
4. Approve the exact page allowlist. Long-tail pages stay noindex until their individual quality and source gates pass.
5. Approve production release and verify DNS, HTTPS, canonical host, robots, sitemap, build SHA and rollback.
6. Separately approve GA4/Search Console integration and any advertising provider, publisher ID, ads.txt and applicable consent-management configuration.

## Explicitly not approved
- No automatic ad injection, affiliate links, paid subscriptions, external image hotlinking or user-deck analytics.
- No promise of $300–$800 monthly revenue. The PRD RPM table is scenario arithmetic, not a forecast.
- No public indexation while the production origin/contact/source review is missing.

A gate may be marked passed only when evidence and owner approval are attached. Do not mark it complete from code changes alone.
