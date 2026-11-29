# UI quality gate

- [ ] Home first viewport leads with actual tools and does not waste space.
- [ ] All core tool workspaces fit desktop information density without a long, unstructured page.
- [ ] Mobile 360/390px has no horizontal overflow or obscured fixed controls.
- [ ] Keyboard navigation reaches every action; touch alternatives exist for drag/drop.
- [ ] Focus, labels, live status and errors are visible and accessible.
- [ ] Contrast meets WCAG AA where applicable; colour is not the only status signal.
- [ ] Reduced-motion preference suppresses nonessential animation.
- [ ] Result pools scroll inside the intended panel; cards retain consistent proportions.
- [ ] Loading, empty, offline, failure, no-result and success states are implemented.
- [ ] Local artwork and deck state remain local.
- [ ] Screenshot review compares equivalent tasks and viewport sizes.
- [ ] Browser and Lighthouse checks pass without relaxing existing thresholds.

A check is complete only with a screenshot, test result or direct source evidence.\n\n## Severity and status contract\n- P0: broken core tool, exposed local user data, materially false privacy/rights claim, unusable primary workflow — blocks release.\n- P1: serious responsive/accessibility issue, incorrect rules output, broken navigation, production SEO/consent defect — blocks affected release.\n- P2: visual inconsistency or secondary workflow friction — fix or document owner-approved deferral.\n- P3: optional aesthetic refinement — does not block release.\n- Every applicable item is PASS, FAIL, NOT RUN or N/A with a reason. A scanner score, successful build or prior commit is not a UI pass.
