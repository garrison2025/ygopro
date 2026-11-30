# UI release evidence

## Current code-level evidence
- Original dark-first design tokens and responsive three-panel workspace are in `src/style.css`.
- Desktop and mobile browser checks are implemented in `scripts/browser-ui.mjs` and `scripts/browser-compatibility.mjs`.
- The browser suite now requests all 75 tool routes on both desktop and mobile. Verify actual results on the current exact head.
- Local user artwork is browser-only; no publisher card images are bundled.
- Homepage decorative motion is disabled to reduce unnecessary main-thread work.

## Remaining evidence
- The latest worker-based catalog performance run must pass the existing Lighthouse guard.
- Actual screenshot comparison with current live competitors has not been completed in this work session.
- Real-device field CWV and assistive-technology manual review remain outstanding.
- Cloudflare preview live deployment has not been fetched/verified in this environment.

Do not infer a visual pass from successful unit tests alone.

## Verified baseline (main dfe119c, 2026-11-30)
- PR #50 exact-head Lighthouse 46348602000 passed all 24 mobile lab samples under existing median and severe regression gates; performance 99–100, accessibility 100, median LCP 0.90–1.37 s.
- Main 46349045024 static checks passed (119 tests); main 46349045012 browser suite passed; deployment audit 46349044994 confirmed exact main SHA and 124 manifest files at https://ygopro.pages.dev/.
- This supersedes older pending worker / deployment notes above. Real-device field data and independent live visual comparison are still not certified.

## 2026-11-30 supplementary visual inspection
Reviewed six actual screenshots from main f58782a (workflow 46352443971 artifact 15346439777): desktop home/builder/pack/tester and mobile home/builder (390 px). No obvious overlapping content or inaccessible primary workspace entry in these captured states. Mobile catalog information tiles are compact; absent official artwork is deliberate. PR #53 compatibility test 46352664790 passed 242/242 automated scenarios (Chromium 360/390/768/1024/1440, Firefox/WebKit 360/768/1440). This is not an independent real-device or live competitor screenshot comparison.

## Practical device closeout, 2026-11-30
PR #55 exact-head d9f7d17 passed cross-browser 242/242 (46356010020) and Lighthouse (46356010017), static 127/127 (46356010012), and browser workflows (46356010011). Main ad45111 deployment audit 46356810546 and browser 46356810513 passed. Keep these thresholds unchanged. No evidence that comparable fan tools require a paid physical-device certification before launch. Physical iOS Safari and Android Chrome smoke checks remain recommended using the operator's own phone or an optional free trial (https://www.browserstack.com/users/sign_up); not falsely marked complete, and not a new paid release dependency. See docs/COMPETITOR-LAUNCH-CLOSEOUT.md.
