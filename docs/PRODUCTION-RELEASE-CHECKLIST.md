# Production release checklist

## Owner inputs required
- Purchased custom domain (exact hostname, e.g. `www.example.com` or apex).
- Public contact email that the owner explicitly authorizes for publication.
- Explicit approval of the source reuse review and initial index allowlist.
- Separate approval for GA4 and advertising; neither is enabled by default.

## Cloudflare Pages
- Project: `ygopro`; production branch: `main`.
- Build command: `npm run build`; output directory: `dist`; Node 22.
- Keep `RELEASE_MODE=preview` on branch previews.
- Add and verify the custom domain in Cloudflare Pages > Custom domains.
- Configure the canonical hostname and redirect alternate hosts only after DNS/HTTPS is active.

## Production policy
Update `release-policy.json` only after the owner decisions above:
- `mode`: `production`
- `productionOrigin`: exact verified HTTPS origin
- `contactEmail`: approved public email
- `sourceReview`: `operator-reviewed` only after actual source review
- `approvalNote`: concise record of the decision and scope
- `approvedIndexPaths`: explicit list of pages that passed SEO/content/rights gates

The initial allowlist should be reviewed individually. Keep all other routes noindex until they qualify.

## Post-deploy verification
- Fetch `/build-info.json` and compare the commit with the expected merge SHA.
- Verify the release manifest, robots.txt, sitemap.xml, canonicals, redirects, CSP and contact details.
- Run `node scripts/verify-preview.mjs https://ygopro.pages.dev EXPECTED_SHA` for the preview. For production, use the exact production origin and an equivalent explicit production verifier.
- Submit the sitemap in Search Console only after the property is verified.
- Check GA4 only after a measurement ID and consent/privacy implementation are approved.
- Ads remain off until provider review, publisher ID, ads.txt, CMP and ad isolation are approved.

## Rollback
Restore the entire known-good Pages deployment and its matching static data manifest. Never mix JS and data files from different builds.

## Competitor-based practical closeout (2026-11-30)
For this already-built site, exhaustive pre-launch US ranking collection and paid physical-device certification are **not** additional release gates. Preserve all existing functional, responsive, Lighthouse, source-review and explicit owner approval gates. Do not describe unmeasured ranks or physical-device tests as completed. See [launch closeout](COMPETITOR-LAUNCH-CLOSEOUT.md). Domain, authorized contact, source-specific decision and index allowlist remain required; ads remain separately gated. No fixed-cost service is required for the recommended workflow.

## Owner-confirmed domain (2026-11-30)
Brand: Duel Card Tools. Owner confirmed purchase and binding of https://duelcardtools.com and public contact contact@duelcardtools.com. Preview mode remains noindex until the source review and index allowlist are approved. Both Pages preview origin and configured custom domain must pass exact-commit verification. DNS/TLS and actual email receipt are separate operational checks. Existing local backup schemas and storage keys remain unchanged; browsers do not share storage across origins, so export a backup before changing origin. Configure www and pages.dev canonical redirects at Cloudflare only after production launch is approved.

### Custom-domain edge correction
The first custom-domain audit reached the expected build but failed six contact-link checks while pages.dev passed. Public contact anchors are explicitly excluded from Cloudflare email obfuscation using email_off comments. Do not weaken CSP or manifest checks. If Cloudflare still transforms HTML, disable Email Address Obfuscation and any HTML-transforming settings for this host through the zone dashboard. DNS MX/SPF and www entry are logged as diagnostics, not a claim of mailbox receipt. No production indexing or advertising is enabled.

The d600a26 live run confirmed all 90 functional checks on the custom domain, but 6 contact-bearing HTML hashes still differed. Cloudflare documents Cache-Control: no-transform as an opt-out of email address obfuscation and supported response-body transformations. Add it to static response headers; retain byte-exact verification and normal CDN caching. See https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/ . The same audit confirmed Cloudflare MX/SPF; www did not resolve. Add www as an alias and permanent redirect to the apex in the zone dashboard (no worker or extra site required). Receipt of the separate test email is still pending.

## SEO/GEO release preparation — 2026-11-30
The custom domain passed 90 HTTP checks and 123 public manifest hashes at commit 66c3eff (run 46389479390). The initial proposed allowlist is 28 existing URLs (home, 20 core tools, seven trust pages); 55 long-tail practice/checklist URLs remain staged for individual content and source review. The isolated production rehearsal exercises that candidate set, not live indexing. Preserve all 328 original terms, including 33 conditional and 67 data-limited classifications; no measured current US ranking claim. Source-fact sections are static HTML, with visible citations, exact dates and data limitations; schema citations reference those visible sources. Production robots allow standard search crawlers, including OAI-SearchBot under the generic group; check Cloudflare bot controls after approval. No special AI markup, fake FAQ rich results, invented freshness dates or llms.txt dependency. Google Search Console / Bing verification and sitemap submission require actual account access and source-approved launch. See https://developers.google.com/search/docs/appearance/ai-features and https://developers.google.com/search/docs/fundamentals/ai-optimization-guide .

## Independent static build gate — 2026-11-30
GitHub email confirmed 100% of this private account's included monthly Actions minutes used; PR #71 jobs failed before runner steps. Do not purchase extra minutes or expose the private repository. Cloudflare's existing Git-integrated Pages build now executes unit tests, isolated production rehearsal (while preview policy is active), HTML/manifest checks, catalog and coverage audits; any failure prevents deployment. On success the manifest includes a build-info staticGate record. This is not a browser/Lighthouse or actual deployed HTTP test; retain the separate GitHub suites. No new scheduled job, Worker or service. See https://developers.cloudflare.com/pages/configuration/build-configuration/ .

### Production policy transition regression
The isolated release rehearsal now tests a synthetic blocked preview, an approved synthetic production fixture and the actual repository policy separately, without overwriting the real dist directory. This prevents the old preview-only assertion from failing when the reviewed policy eventually changes to production. The existing Pages gate executes this rehearsal for both modes. No authorization, indexing or advertising is enabled by this change.

## Owner-directed nonmonetized index release (2026-11-30)
Owner explicitly directed immediate indexing. The live policy enables the 28 prepared URLs, canonical and sitemap on https://duelcardtools.com. The remaining 55 pages stay noindex. Commercial reuse is still pending, adsEnabled=false, approvedAutomaticSources remains empty. No permission or license is implied. Branch previews remain noindex; Cloudflare main follows repository policy. The existing static gate and isolated actual-policy rehearsal remain mandatory. Confirm the deployed commit and HTTP robots, sitemap, canonical and headers before claiming live verification.

## Long-tail index review (2026-11-30)
Reviewed all 55 existing long-tail routes against the original keyword task audit and the validated static templates/checklists. 53 are approved for the nonmonetized launch, for 81 total indexed URLs. Buster Blader, Gladiator Beast and Legendary Modern Decks target their supported generic practice/checklist queries, not unverified year-specific or exact sealed composition claims. Gagaga and Infernity retain noindex because the original inventory supplies only unsupported year-specific intent. Historical Darklord and Hecahands references remain dated, not current rankings. The build gate checks all 55 explicit decisions against actual content coverage and the original 328 keyword rows. Commercial source review remains pending; no ad or automatic-source approval added. This is editorial/technical review, not fresh US SERP verification or a license grant.
