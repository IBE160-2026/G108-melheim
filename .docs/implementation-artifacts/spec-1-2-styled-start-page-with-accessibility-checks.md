---
title: 'Story 1.2: Styled start page with accessibility checks'
type: 'feature'
created: '2026-12-15'
status: 'done'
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
- [x] `frontend/src/styles/tokens.css` -- 19 colours, type ramp, spacing/size, radius tokens -- UX-DR1–4.
- [x] `frontend/public/fonts/*.woff2`, `OFL-*.txt`, `frontend/src/styles/global.css` -- @font-face, base body styles, focus ring, reduced motion -- UX-DR2, UX-DR58.
- [x] `frontend/src/components/ui/Logo.tsx`, `frontend/src/app/page.tsx`, `page.module.css`, `layout.tsx` -- styled start page -- NFR-8, NFR-12, UX-DR7, UX-DR34.
- [x] `frontend/src/styles/tokens.test.ts`, `fonts.test.ts` -- Vitest: 19 colour values (listed in the test); every @font-face is local `/fonts/*.woff2`, exists, `font-display: swap`; no `min-width` on html/body, no `prefers-color-scheme` -- UX-DR1, UX-DR2, UX-DR6.
- [x] `e2e/` (`package.json`, lockfile, `Dockerfile`, `playwright.config.ts`, `tsconfig.json`, `tests/start-page.spec.ts`) and `compose.e2e.yml` -- smoke test covering the I/O matrix, axe tags `wcag2a/wcag2aa/wcag21a/wcag21aa`, screenshots 360 + 1280 -- NFR-9, UX-DR65, AD-15.
- [x] `README.md`, `.docs/testing/manual-test-log.md` -- e2e command, cleanup, screenshot folder; manual keyboard and 360 px rows for Steffen.

**Acceptance Criteria:**
- Given the e2e command with no `.env`, when it runs, then it exits 0, all specs pass and `.screenshots/1-2-start-360.png` and `1-2-start-1280.png` exist; a failing spec makes it exit non-zero.
- Given the one test command, when it runs, then the new Vitest checks pass with no key and no network.

## Implementation Notes

- **Implemented directly** in the build session instead of a fresh implementation subagent (delegated decision: the session already held the full context, and the review uses separate subagents).
- **Fonts:** `npm pack @fontsource/rubik@5.3.1 @fontsource/source-serif-4@5.3.2`, latin `*-normal.woff2` for Rubik 500/600/700/800 and Source Serif 4 400 (about 19–20 KB each), OFL licences as `public/fonts/OFL-*.txt`. No `unicode-range`: the latin subset covers æ, ø, å, «» and –.
- **Token names:** `--color-*`, `--type-<style>-size|weight|line`, `--space-*`, `--radius-*`, layout sizes by their DESIGN.md names. One extra token `--inner-content` (40rem = the 640 px inner-page column from DESIGN.md Layout, which has no frontmatter token).
- **Shared UI:** `Logo.tsx` (mockup 01 mark) and `Icons.tsx` (`CoinIcon`, `FlameIcon`, `FlagIcon`), all `aria-hidden`.
- **E2E:** `compose.e2e.yml` + `e2e/` as decided. `shm_size: 1gb` for Chromium instead of `ipc: host`. The e2e image also runs `prettier --check` and `tsc --noEmit` on the e2e code before the browser tests. 200 % zoom is emulated as a 640 × 450 viewport at device scale 2 (the CSS layout a 1280 px window gets at 200 % zoom). A deliberately wrong title made the command exit 1 (checked, then reverted).
- **Extra logo in `<main>`:** a 56 px logo mark sits above the `<h1>`, as on mockup 01 (logo, then title). It is decorative (`aria-hidden`); the header keeps the small mark and the name link.
- **Layout fix from the screenshots:** at 1280 px the pitch left «XP.» alone on the second line; fixed with `text-wrap: balance`.
- **Docs:** README (e2e command, cleanup, screenshots, folder tree, status), spine AD-15 (e2e command), epic-1-context (conventions for later stories), manual test log (keyboard and 360 px rows for Steffen, pending).

## Spec Change Log

## Review Triage Log

Review pass 1 (bmad-code-review, 2026-12-15; layers: blind-hunter BH, edge-case-hunter EC, verification-gap VG, acceptance-auditor AA). All four layers reported.

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | EC | min-width test regex consumed each `}`, so every other rule (incl. `body`) was never checked; rules inside `@media` were missed too | medium | AI-written test was a false guard; patch: split on `{`/`}`, count html+body rules; proved it fails on a `body` min-width inside `@media` |
| 2 | BH | `OFL-source-serif-4.txt` says "Google Inc." instead of Adobe's copyright | medium | OFL condition 2 needs the right notice; Fontsource metadata was wrong; patch |
| 3 | BH | `OFL-rubik.txt` first line repeats the notice with a stray italic file name | low | direct fix; patch |
| 4 | BH+AA | 200 % zoom test checked only the h1, no axe at 320 px / zoom | low | patch: every `<main>` block must end inside the viewport, axe at 320 and 640@2x, zoom screenshot |
| 5 | BH | reduced-motion block untested | low | patch: Vitest rule check |
| 6 | BH+VG | `compose.e2e.yml` copied db/backend/frontend by hand; drift risk | medium | patch: `extends` from `docker-compose.yml` with `!reset` for ports, `env_file`, volumes |
| 7 | VG | e2e tier not part of the documented merge gate | medium | patch: AD-15 and epic-1-context say UI stories merge only when the e2e command passes too |
| 8 | BH | dead `.main` padding rule on desktop; comment promised a tablet breakpoint | low | patch: rule removed, comment fixed |
| 9 | BH | e2e font test demanded the exact loaded set | low | would break when a page uses Rubik 600; patch: `arrayContaining(["Rubik 500","Rubik 800"])` |
| 10 | BH | screenshot widths described differently in docs | low | patch: README and epic context aligned |
| 11 | BH | README exit-code sentence ignored the prettier/tsc step | low | patch |
| 12 | AA | icon strokes 1.8–2 px, below the 2.2–3 px rule | low | patch: 2.2 px |
| 13 | AA | `icons.tsx` breaks `PascalCase.tsx` naming | low | patch: renamed `Icons.tsx` |
| 14 | AA | desktop header `5.25rem` without a token | low | DESIGN.md gives 84 px but no token; patch: comment |
| 15 | AA | extra logo in `<main>` not listed in the spec | low | matches mockup 01; patch: recorded in Implementation Notes |
| 16 | BH | intro chips hidden from screen readers | false | EXPERIENCE.md/epic context require `aria-hidden` intro chips (decorative teaser); reject |
| 17 | BH | product name twice (header link and h1) | false | deliberate: site brand vs screen title (UX-DR34 needs an h1 per screen); reject |
| 18 | BH+EC | `.screenshots/` may be root-owned on Linux hosts | low | dev-only, Docker Desktop on macOS/Windows maps ownership; fix adds user mapping; reject |
| 19 | BH | no review or session log yet | false | written in this pass and the session log before merge; reject |
| 20 | VG | manual keyboard / 360 px rows still pending | false | by design: work for Steffen, tracked in issues.md; reject |

**Errors found in AI-generated code:** #1 (a test that looked like it guarded `body` but never read it), #2/#3 (wrong licence notices copied without reading), #6 (copied compose config that would drift), #12/#13 (design and naming rules not followed).

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0.
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: exit 0; then `docker compose -f compose.e2e.yml down -v`.
