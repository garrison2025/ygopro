# Design system and interaction specification

## Product feel
Professional, compact card-workshop interface. The UI is original and must not imitate official game branding, official card frames or competitors' protected visual assets.

## Implemented visual tokens
- Dark-first palette: background `#0b101c`, panel `#141e2d`, line `#29384d`, muted text `#a5b4c8`, accent `#73e2c2`, gold `#e7b86d`, main text `#f2f6fb`.
- System font stack; fluid page headings; 8–14px panel radii; compact form controls.
- Original category emblems replace official card art. Optional user-supplied artwork stays in browser IndexedDB.

## Layout
- Desktop: compact top navigation and side rail; workspace uses flexible search/card/result panels. Do not let card lists force the whole document to become excessively long; use internal scrolling for long result pools.
- Mobile: collapse multi-column workspace into task tabs/drawers; use touch controls and visible focus states; no horizontal overflow at 360px.
- Home: concise task entry points, not a large decorative marketing landing page.
- Trust pages: static HTML and no workspace JavaScript.

## Interaction
- Keyboard and touch alternatives must exist for drag operations.
- Controls have labels, focus indicators and status messages; errors must not rely on colour alone.
- Use reduced-motion preferences. Motion must never delay calculations or block bulk operations.
- Local deck/collection/artwork content must not be sent to analytics or URL query strings.

## Acceptance viewport set
1440×900, 1024px, 768px, 390px and 360px. Capture actual screenshots on the current release candidate. This file is a design specification; screenshots and comparison evidence are recorded in `UI-RELEASE-EVIDENCE.md`.
