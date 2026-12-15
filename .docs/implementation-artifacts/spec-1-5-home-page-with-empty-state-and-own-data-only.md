---
title: 'Story 1.5: Home page with empty state, and own data only'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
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
- [ ] backend fixture + tests -- FR-4, AD-10.
- [ ] frontend errors, routes, proxy, shared views -- NFR-11, AD-11.
- [ ] study_sets home view, shell username, pages -- FR-28, UX-DR7/13/37/52.
- [ ] Vitest -- empty-state text, not-found and crash markup, route list -- FR-28, NFR-11.
- [ ] e2e -- log in → empty state → unknown address → home; logged-out not-found; `/api/me` 500 → crash → «Prøv igjen»; axe + screenshots 360/1280 -- NFR-8, NFR-9.
- [ ] README, spine AD-10/AD-11, epics note, epic context, manual test log, deferred work, sprint status (story and epic-1 done).

**Acceptance Criteria:**
- Given both test commands, when they run without key or network, then they exit 0.
- Given `.screenshots/1-5-*.png` at 360 and 1280 px, then no overlap, cut-off text or sideways scroll.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0; then `docker compose -f compose.test.yml down`.
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: exit 0; then `docker compose -f compose.e2e.yml down -v`.
