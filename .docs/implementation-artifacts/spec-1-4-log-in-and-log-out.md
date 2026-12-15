---
title: 'Story 1.4: Log in and log out'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
baseline_commit: '9608693e2a5505ce6f006e7b868036e3361dc23c'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A student can create an account but cannot log in, stay logged in or log out; there are no sessions, no `current_user`, no `/logg-inn` screen and no guard on logged-in pages. Story 1.4 in `.docs/planning-artifacts/epics.md` is the binding acceptance list.

**Approach:** Add the `sessions` table and the AD-11 cookie session to the `identity` slice (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`, `current_user`), log in right after sign-up, build `/logg-inn` from the shared components, protect pages with `src/proxy.ts` plus a client `/api/me` check, and handle `401` once in `client.ts`.

## Boundaries & Constraints

**Always:**
- Token: `secrets.token_urlsafe(32)` (32 random bytes); DB keeps only `sha256(token).hexdigest()` and `expires_at = clock.now() + 30 days`. Cookie `session`: HttpOnly, SameSite=Lax, Path=/, Max-Age 2592000.
- Log-in calls `normalize_username` / `username_key` and `normalize_password` before `bcrypt.checkpw`. Unknown user still runs one `checkpw` against a fixed dummy hash, so both failures take about the same time. Both give the identical `401 invalid_credentials` body.
- `GET /api/me` → `Me`; missing, unknown or expired (`expires_at <= now`) cookie → `401 not_authenticated`. Log-out deletes the row (if any) and clears the cookie; answers `204` even without a session.
- Every `401` from the backend carries a `Set-Cookie` that deletes `session` (AD-11 "any 401 also clears the cookie"), set in the one error handler in `core`.
- Frontend: any `401` on a request other than `POST /auth/login` sends the browser to `/logg-inn?utlopt=1`, except calls made with `{ redirectOn401: false }`.
- Delegated decision (guest check): `/logg-inn` and `/registrer` call `GET /api/me` with `redirectOn401: false`; otherwise a fresh visitor would be sent to `/logg-inn?utlopt=1` with «Du er logget ut». AD-11 gets this exception written in.
- Delegated decision (start page): `/` becomes the protected home page. The start page's logo, pitch and chips move to `/logg-inn` (mockup 01). Until Story 1.5 adds the empty state, home shows the shared app header with «Logg ut», `<h1>` «Hjem» and «Du er logget inn som {username}.» (plain text). Content renders only after `GET /api/me` answers 200, and again on `pageshow` with `persisted`.
- Delegated decision (proxy): every page except `/logg-inn` and `/registrer` is protected when the `session` cookie is absent; Story 1.5 may refine this for its logged-out not-found page.
- Delegated decision (M4 rest, 403/429): no own codes. Rate limiting is out of scope in the spine ("Rate limiting … local, single-user scale"), and nothing answers 403. Recorded as a decision; deferred-work entry stays.
- UI copy exactly as EXPERIENCE.md; log-in busy «Logger inn …»; «Ny her? Lag en konto» text link with ≥ 44 px hit area; sign-up gets «Du blir logget inn med en gang.» under the button and a back link «Logg inn» at the top (mockup 02).

**Never:**
- No username or desktop top bar in the header (Story 1.5), no HUD, no rate limiting, no JWT or auth secret, no new npm or Python dependency.
- No client-side credential rules beyond "both fields filled".

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Log in | right name in other case, NFD password | 200 `Me`, cookie set, row with hash only, browser to `/` | N/A |
| Wrong password / unknown user | either | identical 401 `invalid_credentials`, field null | message above button, both fields `aria-invalid`, focus username |
| Empty field | `""` either field | no request | «Skriv inn brukernavn og passord.» same pattern |
| Expired session | `fake_clock` 30 days + 1 s | `GET /api/me` 401 `not_authenticated`, cookie cleared | client → `/logg-inn?utlopt=1` with session-ended text |
| Log out | logged in | row gone, cookie cleared, `/logg-inn`; `/api/me` 401 | browser back shows no username |
| Visit guest page logged in | `/logg-inn` with session | redirect `/` | none |
| Sign up | valid | 201 + cookie, lands on `/` logged in | as Story 1.3 |

</frozen-after-approval>

## Code Map

- `backend/app/modules/identity/` -- `models.py` add `Session` (`id` UUID, `user_id` FK users ON DELETE CASCADE, `token_hash` String(64) unique, `expires_at` UtcDateTime); `repo.py` session add/find/delete; `service.py` reuse `normalize_*`, `username_key`; `routes.py` add login/logout/me and `current_user` (in new `deps.py` so later slices import it). `register` route also starts a session.
- `backend/app/core/errors.py` -- add `INVALID_CREDENTIALS`; `_app_error`/`_http_error` delete the `session` cookie on 401 (`SESSION_COOKIE = "session"` constant in core).
- `backend/migrations/versions/0003_sessions.py` -- down_revision `0002`. `test_ad3_first_migrations_create_only_the_users_table` must change to "users + sessions".
- `frontend/src/lib/api/client.ts` -- 401 rule with `redirectOn401` option; `window.location.assign`.
- `frontend/src/lib/errors.ts` -- `invalid_credentials` text; `emptyLoginText` constant.
- `frontend/src/components/ui/` -- new `AppHeader` (+css, «Logg ut» button with utility style, `onLogOut`, busy); `ChevronLeftIcon`; reuse `PageFrame`, `TextField`, `PasswordField`, `PrimaryButton`, `UtilityLink`.
- `frontend/src/modules/identity/` -- `api.ts` (login, logout, me); `logInState.ts`, `LogInForm.tsx`, `LogInView.tsx` (+css) following the sign-up split; `LoggedInShell.tsx` (me check, pageshow, log-out); `useGuestRedirect.ts`; sign-up note and back link.
- `frontend/src/app/` -- `page.tsx` becomes home (shell); new `logg-inn/page.tsx`; `page.module.css` moves to the log-in view; `src/proxy.ts` new.
- `e2e/tests/start-page.spec.ts` -- becomes `log-in.spec.ts` (start page is gone); `sign-up.spec.ts` expects home logged in.

## Tasks & Acceptance

**Execution:**
- [x] backend identity + core + migration -- sessions, endpoints, `current_user`, 401 clears cookie -- FR-1, FR-2, NFR-7, AD-11, AD-14.
- [x] `backend/tests/test_identity_session.py` -- cookie flags and hash only, identical 401s, NFD password, no cookie / expired (`fake_clock`) 401, log-out deletes row then 401, sign-up sets a session, migration adds only `sessions` -- FR-1, FR-2, NFR-7.
- [x] `openapi.json`, `schema.d.ts`, `errors.ts` -- regenerate, new text -- AD-14.
- [x] frontend client, identity views, header, proxy, pages -- FR-1, FR-2, UX-DR9/33/35/36/53/61.
- [x] Vitest -- client 401 handling (redirect vs log-in vs opt-out), `logInState`, `LogInForm` markup (shared error tied to both fields) -- FR-2, NFR-9.
- [x] e2e -- log in, wrong and empty, log out + back shows no data, `?utlopt=1` text, sign-up lands logged in, guest redirect, axe + screenshots 360/1280 -- FR-1, FR-2, NFR-8, NFR-9.
- [x] README, spine AD-11/AD-14, PRD if needed, epics note, manual test log rows -- docs.

**Acceptance Criteria:**
- Given both test commands, when they run without key or network, then they exit 0.
- Given the e2e run, then `.screenshots/1-4-*.png` at 360 and 1280 px show no overlap or cut-off text.

## Implementation Notes

- **Implemented directly** in the build session (delegated decision, as in Stories 1.2 and 1.3: the session held the full context; the review uses separate subagents).
- **Backend:** `core/cookies.py` (cookie name, 30-day lifetime, set/clear helpers) so `core/errors.py` can clear the cookie on every 401 without importing a slice. `current_user` and `session_token` in `identity/deps.py`. `GET /api/me` is on its own `me_router` (prefix `/api`). Log-in refuses a password over 72 bytes with `invalid_credentials` before bcrypt, since bcrypt 5 raises on it. Migration test of Story 1.3 now upgrades to `0002` only; a new test checks that `0003` adds only `sessions`.
- **Tests had to change for sign-up sessions:** sign-up now starts a session too, so the first session tests that counted one row failed (2 rows); they now look up the row by the token hash. A failed log-in answers 401 and so also clears the cookie (AD-11), which a log-test first missed.
- **Frontend:** the client router kept the proxy's redirect to `/logg-inn` from before the cookie existed, so after log-in `router.replace("/")` stayed on `/logg-inn` (5 e2e failures). Fixed with full page loads (`window.location`) after log-in, sign-up, guest redirect, log-out and 401; recorded in spine AD-11.
- **Shared header:** `PageFrame` got a `headerActions` slot instead of a second header component; `UtilityButton` (CSS Module composes the `UtilityLink` style). `TextField` now draws the rose border when a caller marks it invalid (screenshot showed the shared log-in error without red borders).
- **Tests:** Vitest markup helpers moved to `src/test/markup.ts` (shared by sign-up and log-in tests). `e2e/tests/start-page.spec.ts` became `log-in.spec.ts`; `newUsername()` and `createAccount()` moved to `helpers.ts`. The sign-up keyboard-order test now includes the new back link.
- **Docs:** README (status, screenshot of the log-in page, how to log in and out), PRD FR-1 note, spine AD-11 (built rules and two deviations) and AD-14 (`invalid_credentials`, no 403/429), epics note, epic context, manual test log rows for Steffen.

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0.
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: exit 0; then `docker compose -f compose.e2e.yml down -v`.
