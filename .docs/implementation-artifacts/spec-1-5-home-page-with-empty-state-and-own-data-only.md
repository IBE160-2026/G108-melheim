---
title: 'Story 1.5: Home page with empty state, and own data only'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_commit: 'da9197e57adddf3ebba3df2cb060d8dd6283edf6'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Home only says «Hjem» and who is logged in; there is no empty state, no username in a desktop top bar, no not-found or crash page, and no reusable two-student test fixture for own-data checks. Story 1.5 in `.docs/planning-artifacts/epics.md` is the binding acceptance list.

**Approach:** Build the empty-state home view in `src/modules/study_sets/`, add the username to the shared header on desktop, add a not-found page and a crash fallback (route `error.tsx` and the failed `/api/me` state), let logged-out visitors reach the not-found page, and add the `two_students` pytest fixture with its first test.

## Boundaries & Constraints

**Always:**
- Copy exactly as the epics AC and EXPERIENCE.md. Steps are an ordered list; the number markers are `aria-hidden` (the list already says the order).
- Username only from `GET /api/me`, plain text, `muted`, shown at ≥ 1024 px only (mockup 03 shows no username on phone).
- Not-found and crash views are client components; focus moves to their `<h1>` (`tabIndex={-1}`) in a `useEffect`. Neither shows a code, trace or path.
- Delegated decision (titles): «Fant ikke siden – AI Study Buddy» and «Noe gikk galt – AI Study Buddy».
- Delegated decision (proxy): `src/proxy.ts` protects a list of logged-in pages (`/` now) instead of "everything except guest pages", so an unknown address reaches not-found when logged out. A Vitest test fails if a `page.tsx` under `src/app/` is neither a guest page nor in the protected list.
- Delegated decision (not-found button): the page asks `GET /api/me` with `redirectOn401: false`; 200 → «Til hjem», 401 → «Til innlogging», other failure → «Til hjem» (the proxy or shell sends a logged-out student on). The button appears after the answer. Frame without HUD or «Logg ut».
- Delegated decision (failed `/api/me` on logged-in pages): show the crash fallback in the shell with «Prøv igjen» (runs the check again) and «Til hjem». A lost connection uses the same layout with `networkErrorText` split into title «Fikk ikke kontakt med nettstedet.» and body «Sjekk nettet og prøv igjen.».
- Delegated decision (deep links): no `next` parameter after log-in; only `/` is protected so far. Stays in deferred work.

**Never:** no «Legg til notater» button, no HUD, no numbers, no new dependency, no `global-error.tsx` (root layout has no logic that can fail).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Home, no sets | logged in | h1 «Hjem», empty state heading, body, three steps | N/A |
| Unknown address, logged in | `/finnes-ikke` | not-found, «Til hjem» goes to `/` | N/A |
| Unknown address, logged out | no cookie | not-found, «Til innlogging» | N/A |
| `/` logged out | no cookie | proxy → `/logg-inn` | N/A |
| `/api/me` 500 on home | server error | crash fallback, no username | «Prøv igjen» re-checks and shows home |
| Two students | A and B logged in | `GET /api/me` gives each only their own username | N/A |

</frozen-after-approval>

## Code Map

- `backend/tests/conftest.py` -- add `two_students` fixture: two `TestClient`s on the same `app`, each signed up and logged in (own cookie jar); docstring says how to use it for every owned route (B gets `404 not_found` for A's data).
- `backend/tests/test_identity_own_data.py` -- FR-4 `/api/me` per student; log-out of A leaves B logged in; unknown API path gives `404 not_found`.
- `frontend/src/lib/errors.ts` -- `crashPage`, `notFoundPage`, `networkPage` title/body constants; `errorTexts.server_error` and `not_found` built from them (text unchanged).
- `frontend/src/lib/routes.ts` (+test) -- `GUEST_PAGES`, `PROTECTED_PAGES`, `isProtectedPage(path)`; the test scans `src/app` for `page.tsx`.
- `frontend/src/proxy.ts` -- use `isProtectedPage`.
- `frontend/src/components/ui/MessageView.tsx` (+css, test) -- h1 focus, body, actions slot. `PrimaryLink` (link with primary button look, CSS composes `PrimaryButton.module.css`).
- `frontend/src/modules/identity/LoggedInShell.tsx` -- children `ReactNode | (me) => ReactNode`; username span in `headerActions` (hidden < 1024 px); failed state renders crash `MessageView` with retry.
- `frontend/src/modules/identity/HomeView.*` -- delete; `useSessionState.ts` new (for not-found).
- `frontend/src/modules/study_sets/HomeView.tsx`, `EmptyState.tsx` (+css, test) -- h1 «Hjem» + empty state (mockup 03).
- `frontend/src/app/page.tsx` -- `<LoggedInShell><HomeView/></LoggedInShell>`; `app/not-found.tsx` (metadata + `NotFoundView` client in `src/app/`), `app/error.tsx` (client, `retry`, React `<title>`).
- `e2e/tests/home.spec.ts` -- new; `log-in.spec.ts`, `sign-up.spec.ts` -- replace «Du er logget inn som» checks.

## Tasks & Acceptance

**Execution:**
- [x] backend fixture + tests -- FR-4, AD-10.
- [x] frontend errors, routes, proxy, shared views -- NFR-11, AD-11.
- [x] study_sets home view, shell username, pages -- FR-28, UX-DR7/13/37/52.
- [x] Vitest -- empty-state text, not-found and crash markup, route list -- FR-28, NFR-11.
- [x] e2e -- log in → empty state → unknown address → home; logged-out not-found; `/api/me` 500 → crash → «Prøv igjen»; axe + screenshots 360/1280 -- NFR-8, NFR-9.
- [x] README, spine AD-10/AD-11, epics note, epic context, manual test log, deferred work, sprint status (story and epic-1 done).

**Acceptance Criteria:**
- Given both test commands, when they run without key or network, then they exit 0.
- Given `.screenshots/1-5-*.png` at 360 and 1280 px, then no overlap, cut-off text or sideways scroll.

## Implementation Notes

- **Implemented directly** in the build session (delegated, as in Stories 1.2–1.4: the session held the full context; the review used four separate subagents).
- **Names differ from the Code Map:** the not-found hook is `useLoggedIn.ts` (it answers one question: logged in or not), not `useSessionState.ts`. The "unknown API path gives `404 not_found`" check already exists as `test_ad14_unknown_route_gives_not_found` in `backend/tests/test_errors.py`, so `test_identity_own_data.py` does not repeat it.
- **Next 16 error prop:** `error.tsx` gets `retry` (checked in `node_modules/next/dist/docs/app/api-reference/file-conventions/error.md` inside the test image); `reset` is the older name. A Vitest test renders the page.
- **Shared pieces:** `MessageView` (h1 focus, body, actions), `PrimaryLink` (CSS `composes` the primary button), `UtilityLink fullLoad` (plain `<a>`, so «Til hjem» from the crash page on `/` really reloads). `LoggedInShell` children may be a node, so the server route file `page.tsx` can pass `<HomeView />`.
- **Before review, the tools caught:** ruff format on the new backend test; an unused ESLint directive; a test in a shared folder that imported a route file (moved to `src/app/NotFoundView.test.tsx`). The first e2e run passed; the screenshots showed the expected layout. The focus ring on the programmatically focused `<h1>` is visible in Playwright screenshots; it is kept, since the ring is never removed (EXPERIENCE.md, Focus ring).

## Spec Change Log

## Review Triage Log

Review pass 1 (bmad-code-review, 2026-12-15; layers: blind-hunter BH, edge-case-hunter EC, verification-gap VG, acceptance-auditor AA). All four layers reported. Decisions taken unattended and logged as delegated.

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | AA | Crash fallback in `LoggedInShell` kept the title «Hjem – AI Study Buddy» | medium | only `error.tsx` set a title; patch: React `<title>` in the failed branch, e2e checks it |
| 2 | BH+EC | After «Prøv igjen» succeeds, the pressed button unmounts and focus falls to `<body>` | medium | patch: focus moves to `main h1` after a retry; e2e checks it |
| 3 | VG+BH+EC+AA | `error.tsx` (and its `retry` prop) never rendered by a test | medium | `retry` is right for Next 16 (docs in the installed package), so the crash claim is false; the test gap is real; patch: Vitest test renders `ErrorPage` |
| 4 | VG | Crash page «Til hjem» only checked as visible; `fullLoad` untested | medium | patch: e2e checks `href="/"` and clicks it to a fresh home |
| 5 | VG | `useLoggedIn` "non-401 failure → logged in" branch untested | medium | patch: e2e with `/api/me` 500 on `/finnes-ikke` expects «Til hjem» |
| 6 | BH+EC+VG | `/*` entry did not cover its base page; wildcard branch untested | low | direct fix: base page matches too; `isProtectedPage` takes the list, unit test for `/studiesett/*` |
| 7 | BH+EC | `UtilityLink fullLoad` accepted any Link prop and an object href | low | patch: discriminated union type, `href: string` |
| 8 | BH | Dotted step path can cut through a marker when step text wraps | low | patch: `align-items: flex-start`, path starts under the marker |
| 9 | AA | Step title and detail read together without a space | low | direct fix: a space between the spans; Vitest expects it |
| 10 | VG | Wording test compared constants with themselves | low | patch: literal approved strings |
| 11 | AA | Fixture docstring used `/api/sets` | low | direct fix: `/api/study-sets` (epics, spine) |
| 12 | BH+AA+EC | Code Map names `useSessionState.ts` and an unknown-path test in the new file | false | test exists in `test_errors.py`; name change recorded in Implementation Notes; fix would edit the frozen plan sections; reject |
| 13 | BH+AA+EC | README says Epic 1 done while sprint status says review | false | story and epic-1 are set to done on this branch before merge, as the build run requires |
| 14 | BH | Spec checkboxes and logs empty, no session log | false | filled at this step; session log follows before push |
| 15 | BH | Story 1.4 deferred entry not marked half-done | low | deferred-work rule forbids editing old entries; the new entry says what 1.5 resolved; reject |
| 16 | EC | Stale `verify()` can overwrite a newer retry | low | «Prøv igjen» only shows after the first check ended; needs a bfcache restore during a failure; fix adds a counter; reject |
| 17 | EC | Route scan ignores `page.ts`/`.jsx`, `@slot` and `[[...x]]` folders | low | the project uses `page.tsx` only and no parallel routes; reject |
| 18 | BH | `HomeView` and `MessageView` repeat the page-title CSS | low | cosmetic duplication of 3 token lines; reject |

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0; then `docker compose -f compose.test.yml down`.
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: exit 0; then `docker compose -f compose.e2e.yml down -v`.
