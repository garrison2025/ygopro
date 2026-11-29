# Agent and contributor instructions

## Product boundary
- Treat the approved V2.0 PRD as the product source of truth.
- Preserve exactly 20 core tool routes and 55 initial long-tail routes (40 theme guides + 15 set pages). Public trust pages are supporting pages, not additional tools.
- Do not add new tool routes, keyword clusters, monetization features, accounts, online duels or paid services without an explicit product decision.
- The exact 328-keyword register is in `research/keyword-content-audit.json`; retain original classifications and source evidence. Do not invent volume, KD, CPC, rank or traffic.

## Data and rights
- Factual API fields, official rules and community snapshots must remain separately attributed and versioned.
- API access, public display, competitor practice, attribution and a disclaimer are not a commercial redistribution licence.
- Do not bundle official card art, full effect text, logos or card backs unless the exact asset and use are independently cleared. Keep original emblems and user-selected local artwork.
- Never fabricate pull odds, legality, craftability, tournament results, author identities, reviews, rankings or AI citations.
- Distinguish verified, community-sourced, user-imported, unknown and unsupported data. Unknown is not equivalent to unrestricted or zero.

## Engineering
- Work on a feature branch and PR; do not push directly to `main`.
- Node 22; Cloudflare Pages static build; `npm run build` to `dist`; no server runtime or paid dependency.
- Keep `release-policy.json` in preview mode until the owner confirms the custom domain, public contact and source review.
- Never enable indexing, ads or analytics by changing defaults without the corresponding owner approval and release evidence.
- Keep CSP, file-size limits, local-only deck/image handling, route-specific data loading and the 15,000-file / 20 MiB internal budgets.

## Project-specific standard files
Read and preserve: `BUILD-INTAKE-CONTRACT.md`, `DESIGN.md`, `SEO-GEO-PROJECT-BRIEF.md`, `SEO-GEO-QUALITY-GATE.md`, `SEO-GEO-RELEASE-EVIDENCE.md`, `GEO-GROWTH-STANDARD.md`, `TRUST-AND-STRUCTURED-DATA-GATE.md`, `RELEASE-STATE-CONTRACT.md`, `CALCULATION-QUALITY-GATE.md`, `TASTE-UI-PROTOCOL.md`, `IMPECCABLE-UI-QUALITY-GATE.md`, `MOTION-SHOWCASE-PROTOCOL.md`, `UI-RELEASE-EVIDENCE.md`, `QA-CHECKLIST.md` and `CLOUDFLARE.md`. `OPC-BUSINESS-GATE.md` is a legacy pointer; new-opportunity research is not repeated for this already approved site repair.

## Required checks
Run `npm test`, `npm run build`, `node scripts/check-dist.mjs`, `node scripts/browser-ui.mjs`, `node scripts/browser-compatibility.mjs` and `node scripts/lighthouse-release.mjs` when the relevant workflow dependencies are available. Record exact commit SHA and actual results. Do not lower thresholds or delete tests to make a build pass.

## Reporting
Separate implemented code, automated test evidence, live external verification and owner-dependent decisions. Never describe a preview as production or a plan as completed work.
