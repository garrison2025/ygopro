# SEO / GEO quality gate

A page can be indexed only when all applicable checks pass:

1. One unique title, H1 and useful description; no keyword stuffing.
2. Correct primary intent and one canonical owner.
3. Static HTML includes real task instructions, an example/method, limitations and a source/version.
4. Interactive task actually works; no fake buttons or empty result states.
5. 200 response, HTTPS, self-canonical on the approved custom origin.
6. Internal links resolve; breadcrumb trail matches visible navigation.
7. Sitemap includes only canonical 200 indexable pages.
8. Noindex preview and query/filter/share states remain excluded.
9. Structured data describes visible content only. No invented Organization, author, review, aggregate rating or unsupported rich-result claim.
10. Data rights/source review is recorded for all distributed content.
11. Long-tail page has an actual entity, distinct search intent, complete data and reviewed English content.
12. Mobile layout has no horizontal overflow; page meets the current performance/accessibility gate.

The release allowlist in `release-policy.json` is the final indexing switch. Passing technical checks does not substitute for owner approval, domain verification or source review.
