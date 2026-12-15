---
title: 'Story 1.2: Styled start page with accessibility checks'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_commit: '9b39b900fbcab068d102ebbf0315df127d09408e'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-1-context.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The start page from Story 1.1 is unstyled, there are no design tokens or fonts for later screens to reuse, and nothing checks accessibility in a real browser.

**Approach:** Add `tokens.css` (all DESIGN.md tokens), self-hosted Rubik and Source Serif 4 WOFF2 files, global base styles with the focus ring, a styled start page, and a Playwright + axe e2e tier that runs in the official Playwright image against its own compose project with one README command. Story 1.2 in `.docs/planning-artifacts/epics.md` is the binding acceptance list.

## Boundaries & Constraints

**Always:**
- Token values exactly as the DESIGN.md frontmatter; sizes in `rem` (px / 16); heights used as `min-height`; dark only; no `min-width` on `html`/`body`.
- Fonts: static latin WOFF2 files (Rubik 500/600/700/800, Source Serif 4 400) from Fontsource, OFL licence committed next to them, `font-display: swap`, DESIGN.md fallback stacks, no CDN call.
- Global `:focus-visible` ring: 3 px `focus`, `outline-offset` 4 px.
- Start page copy is Bokmål; the pitch is the log-in pitch from EXPERIENCE.md («Notatene dine blir kort og quiz. Øv fem minutter, samle XP.»).
- Delegated decision (e2e mechanism, AD-15): `compose.e2e.yml`, own project `ai-study-buddy-e2e` with `db`, `backend`, `frontend` (empty key, no `.env`, no published ports) on an `internal: true` network, plus an `e2e` service built from `mcr.microsoft.com/playwright:v1.66.0-noble` with `e2e/` (`@playwright/test` 1.66.0, `@axe-core/playwright` 4.14). One command: `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`. Screenshots are written to the gitignored `.screenshots/` via a bind mount.
- Delegated decision (start page content): one `<header>` with the logo mark (inline SVG, `aria-hidden`) and the product name as a link to `/`; `<main>` with the `<h1>`, the pitch and the three `aria-hidden` intro chips from mockup 01. No button or form yet (auth is Stories 1.3/1.4).

**Never:**
- No auth, shared form components, top bar with username, or HUD (later stories).
- No Tailwind, UI library, Google Fonts, `next/font/google`, or `prefers-color-scheme`.
- E2E never reaches the internet and never reads the real `.env`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Phone | viewport 360 px | one column, 20 px margin, no sideways scroll, axe 0 violations | N/A |
| Reflow | viewport 320 px | no sideways scroll | N/A |
| 200 % zoom | 1280 px at zoom 2 (≈ 640 CSS px) | no sideways scroll, text not cut | N/A |
| Desktop | viewport 1280 px | centred content, axe 0 violations | N/A |
| Keyboard | Tab once | link shows 3 px `#8FD3FF` outline, offset 4 px | N/A |
| Fonts offline | all requests logged | only same-origin requests; Rubik 800 loaded | N/A |

</frozen-after-approval>

## Code Map

- `frontend/src/app/layout.tsx` -- root layout; import `@/styles/tokens.css` and `@/styles/global.css` here.
- `frontend/src/app/page.tsx` -- plain start page from 1.1 (title metadata stays «Start – AI Study Buddy»); restyle with `page.module.css`.
- `frontend/src/components/ui/` -- empty; add `Logo.tsx` (inline SVG from mockup 01, three cards + coin).
- `frontend/vitest.config.ts` -- `include: src/**/*.test.ts`, node env; new tests read CSS files from disk.
- `frontend/.prettierignore`, `eslint.config.mjs` -- keep; the `e2e/` folder is outside `frontend/` and has its own prettier/tsc check inside its image.
- `compose.test.yml` -- unchanged mechanism; frontend-test runs `npm run check`.
- `.gitignore` -- already has `.screenshots/`, `test-results/`, `playwright-report/`.
- Font source: `npm pack @fontsource/rubik@5.3.1 @fontsource/source-serif-4@5.3.2`, files `files/<family>-latin-<w>-normal.woff2`.

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/src/styles/tokens.css` -- 19 colours, type ramp, spacing/size, radius tokens -- UX-DR1–4.
- [ ] `frontend/public/fonts/*.woff2`, `OFL-*.txt`, `frontend/src/styles/global.css` -- @font-face, base body styles, focus ring, reduced motion -- UX-DR2, UX-DR58.
- [ ] `frontend/src/components/ui/Logo.tsx`, `frontend/src/app/page.tsx`, `page.module.css`, `layout.tsx` -- styled start page -- NFR-8, NFR-12, UX-DR7, UX-DR34.
- [ ] `frontend/src/styles/tokens.test.ts`, `fonts.test.ts` -- Vitest: 19 colour values (listed in the test); every @font-face is local `/fonts/*.woff2`, exists, `font-display: swap`; no `min-width` on html/body, no `prefers-color-scheme` -- UX-DR1, UX-DR2, UX-DR6.
- [ ] `e2e/` (`package.json`, lockfile, `Dockerfile`, `playwright.config.ts`, `tsconfig.json`, `tests/start-page.spec.ts`) and `compose.e2e.yml` -- smoke test covering the I/O matrix, axe tags `wcag2a/wcag2aa/wcag21a/wcag21aa`, screenshots 360 + 1280 -- NFR-9, UX-DR65, AD-15.
- [ ] `README.md`, `.docs/testing/manual-test-log.md` -- e2e command, cleanup, screenshot folder; manual keyboard and 360 px rows for Steffen.

**Acceptance Criteria:**
- Given the e2e command with no `.env`, when it runs, then it exits 0, all specs pass and `.screenshots/1-2-start-360.png` and `1-2-start-1280.png` exist; a failing spec makes it exit non-zero.
- Given the one test command, when it runs, then the new Vitest checks pass with no key and no network.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0.
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: exit 0; then `docker compose -f compose.e2e.yml down -v`.
