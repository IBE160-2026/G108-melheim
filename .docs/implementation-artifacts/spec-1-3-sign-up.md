---
title: 'Story 1.3: Sign up'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_commit: '3223420bd1785eb666faa95a0e83c9f7343f23d4'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-1-context.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A visitor cannot create an account: there is no `users` table, no sign-up endpoint, no `/registrer` screen and no shared form components for later screens.

**Approach:** Add the `identity` slice (first real migration, `POST /api/auth/register` with the FR-1 rules and its own error codes), the shared field, password toggle, primary button and utility control in `src/components/ui/`, and the `/registrer` screen in `src/modules/identity/`. Story 1.3 in `.docs/planning-artifacts/epics.md` is the binding acceptance list.

## Boundaries & Constraints

**Always:**
- Username: Unicode NFC, trimmed, `^[A-Za-z0-9ÆØÅæøå_-]{3,30}$` (full match), unique on `username.casefold()`. Password: ≥ 8 characters, ≤ 72 UTF-8 bytes, equal to the confirm field. bcrypt hash only.
- Checks run in field order and return one error: `username_invalid` (422) → `username_taken` (409) → `password_too_short` / `password_too_long` (422) → `passwords_differ` (422, field `confirm_password`). Missing or non-string fields → `invalid_input` with `field`. A unique-index race also gives `username_taken`.
- Response `201` with `Me` (`id`, `username`). Body field names: `username`, `password`, `confirm_password`.
- UI copy exactly as the ACs and EXPERIENCE.md; busy label «Lager konto …»; `aria-disabled` busy, never `disabled`.
- Delegated decision (hints): the hints under the fields are «3–30 tegn: bokstaver, tall, - og _» and «Minst 8 tegn.» as on mockup 02, because the label already names the field; the epics AC is updated to say so.
- Delegated decision (1.4 parts left out): no «Logg inn» back link and no «Du blir logget inn med en gang.» line yet, since `/logg-inn` and auto-login arrive in Story 1.4. The start page gets a «Lag en konto» utility link so `/registrer` is reachable.
- Delegated decision (form-level errors): `server_error`, `invalid_input` without a field, and a lost connection («Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.») show one message above the button in a `role="alert"` container that is always in the page.

**Never:**
- No sessions, cookies, log-in, `GET /api/me` or header username (Story 1.4). No email field. No client-side rule checks that duplicate the backend (validation happens on submit, by the server).
- No new npm dependency for tests: Vitest renders with `react-dom/server`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Happy path | `"  Øystein "`, `hemmelig1` ×2 | 201 `{id, username:"Øystein"}`, bcrypt hash stored, browser goes to `/` | N/A |
| Case clash | `Ola` exists, sign up `ola` | 409 `username_taken`, field `username` | text under username |
| Non-Latin | `Юрий` | 422 `username_invalid` | text under username |
| Too long (bytes) | 37 × `æ` (74 bytes, 37 chars) | 422 `password_too_long` | text under password |
| Empty form | all `""` | 422 `username_invalid` | focus on username |
| Missing field | no `confirm_password` key | 422 `invalid_input`, field `confirm_password` | text under that field |
| Double click | two presses while busy | one request, one account | second press ignored |
| Server down | network error / 500 | message above the button | passwords cleared, username kept |

</frozen-after-approval>

## Code Map

- `backend/app/core/db.py` -- add `UtcDateTime` TypeDecorator (SQLite returns naive datetimes; AD-15 portability).
- `backend/app/core/errors.py` -- add `USERNAME_TAKEN`, `USERNAME_INVALID`, `PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG`, `PASSWORDS_DIFFER`; `AppError(code, status, field)` already exists.
- `backend/app/modules/identity/` -- new: `models.py` (`User`), `repo.py`, `service.py` (rules, bcrypt), `routes.py` (`RegisterIn`, `Me`, router `/api/auth`).
- `backend/app/main.py` -- `include_router` for identity. `migrations/env.py` -- import identity models.
- `backend/migrations/versions/0002_users.py` -- `users` table, down_revision `0001`.
- `backend/tests/conftest.py` -- `engine` fixture uses `create_all` (models must be imported first).
- `frontend/src/lib/errors.ts` + `errors.test.ts` -- five new texts; the "no `_`" check must allow the literal «- og _».
- `frontend/src/lib/api/client.ts` -- reuse `apiFetch`, `ApiError`, `isNetworkError`.
- `frontend/src/components/ui/Icons.tsx` -- add `EyeIcon`, `EyeOffIcon`, `WarningIcon`.
- `frontend/src/app/page.tsx` -- start page; header moves to shared `BrandHeader`; add «Lag en konto» link.
- `frontend/vitest.config.ts` -- include `src/**/*.test.tsx`.
- `e2e/tests/start-page.spec.ts` -- pattern for axe, overflow and screenshot helpers.

## Tasks & Acceptance

**Execution:**
- [x] `backend/pyproject.toml`, `uv.lock` -- add `bcrypt==5.1.*` (pinned) -- AD-11.
- [x] `backend/app/core/db.py`, `errors.py`, `modules/identity/*`, `main.py`, `migrations/*` -- slice, codes, migration -- FR-1, NFR-6, NFR-7, AD-3, AD-14.
- [x] `backend/tests/test_identity_register.py` -- every FR-1 rule from the AC, NFR-7 hash, migration creates only `users` -- FR-1, NFR-7.
- [x] `frontend/src/lib/api/openapi.json`, `schema.d.ts`, `src/lib/errors.ts` -- regenerate, five texts -- AD-14.
- [x] `frontend/src/components/ui/` -- `TextField`, `PasswordField` (with toggle), `PrimaryButton`, `UtilityLink`, `BrandHeader`, icons, each `.module.css` -- UX-DR5/8/9/17/18/54–59/61/63/64.
- [x] `frontend/src/modules/identity/` -- `signUpForm.ts` (pure state: error → field, keep username, clear passwords), `SignUpView.tsx` + css, `api.ts`; `frontend/src/app/registrer/page.tsx` -- FR-1, NFR-11.
- [x] `frontend/src/modules/identity/signUpForm.test.tsx` -- each code's text under the right field (aria-describedby, aria-invalid), username kept -- FR-1, NFR-9.
- [x] `e2e/tests/sign-up.spec.ts` -- sign up, error flow, axe at 360/1280, 320 reflow, 200 % zoom, screenshots -- FR-1, NFR-8, NFR-9.
- [x] `README.md`, PRD FR-1, epics AC hint wording, manual test log -- docs.

**Acceptance Criteria:**
- Given both test commands, when they run without key or network, then they exit 0.
- Given the e2e run, then `.screenshots/1-3-registrer-{360,1280}.png` exist and show no overlap or cut-off text.

## Implementation Notes

- **Implemented directly** in the build session instead of a fresh implementation subagent (delegated decision, as in Story 1.2: the session already held the full context; the review uses separate subagents).
- **Backend:** `bcrypt==5.1.0` added. `UtcDateTime` TypeDecorator in `core/db.py` keeps `created_at` UTC-aware on SQLite too. Request/response models (`RegisterIn`, `Me`) live in `identity/routes.py`. Raw fields are capped at 1000 characters (`invalid_input` beyond that), so a very long username below the cap still gets `username_invalid`. Usernames are NFC-normalised before the check, so «å» typed as a + ring is accepted and matches «å».
- **Frontend:** `TextField`, `PasswordField`, `PrimaryButton`, `UtilityLink`, `PageFrame` (the start page header moved here, so both logged-out pages share it). The sign-up screen is `SignUpView` (state, focus, request) + `SignUpForm` (markup) + `signUpState.ts` (pure rules). The rules file was first named `signUpForm.ts` and clashed with `SignUpForm.tsx` on a case-insensitive file system (tsc TS1149); renamed.
- **Vitest without a DOM:** `SignUpForm.test.tsx` renders with `react-dom/server` and reads the markup with small helpers (frozen rule: no new npm dependency). A first draft used `DOMParser`, which does not exist in Node.
- **Lint:** the React compiler lint refused refs passed inside an object prop (`react-hooks/refs`); three plain ref props instead.
- **`errors.test.ts`:** the "no code in the text" check refused every `_`, but the approved text «- og _» has one; the check now refuses `word_word` and the code itself.
- **E2E:** shared helpers moved to `e2e/tests/helpers.ts`; `expectMainFitsWidth` now checks every element inside `<main>`, not only direct children. The Next.js route announcer is also `role="alert"`, so the test scopes to `<main>`.
- **Layout fix from the screenshots:** the error was drawn under the hint, away from the field; it now sits right under the field (mockup 02), before the hint.
- **Docs:** README (status, how to try sign-up), PRD FR-1 letters clause + change log (readiness N1), spine AD-14 sign-up codes and statuses, epics hint wording, epic-1-context, manual test log rows for Steffen.

## Spec Change Log

## Review Triage Log

Review pass 1 (bmad-code-review, 2026-12-15; layers: blind-hunter BH, edge-case-hunter EC, verification-gap VG, acceptance-auditor AA). All four layers reported. Decisions taken unattended and logged as delegated.

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | EC | Form sent before hydration does a native GET with the passwords in the URL | medium | `<form>` had no `method`; patch: `method="post"` |
| 2 | EC | Password not Unicode-normalised: same visible password can hash differently | medium | NFD «å» from another keyboard would fail log-in in 1.4; patch: `normalize_password` (NFC) + test; epic context tells 1.4 to use it |
| 3 | EC | `TextField` drops a caller's `aria-describedby` / `aria-invalid` | medium | Story 1.4 needs one log-in error tied to both fields; patch: merge them + Vitest |
| 4 | AA+EC | Input over 1000 chars gets `invalid_input`, not `username_invalid` / `password_too_long` | medium | AC: too long password → `password_too_long`; patch: caps removed (rules run before bcrypt), tests changed |
| 5 | AA+BH | Empty `role="alert"` box was `display:none`, so not in the accessibility tree before the message; no warning icon | medium | patch: box always rendered, message gets `WarningIcon`; e2e checks the region is attached |
| 6 | VG | «Back to hidden after submit» (UX-DR18) untested | medium | patch: e2e opens both toggles, submits, expects `type="password"` |
| 7 | BH | Any `IntegrityError` reported as «Brukernavnet er tatt» | low | hides real bugs as a wrong message; direct fix: only `username_key` clashes map, others re-raise (500) + test |
| 8 | BH | No test that the password and hash never reach the log | low | patch: caplog test |
| 9 | BH | `UtcDateTime` has no direct tests | low | shared type for later stories; patch: naive refused, +01:00 read back as UTC, NULL |
| 10 | AA | EXPERIENCE.md still had the old hint wording | low | patch: copy table updated with a change note |
| 11 | AA+BH | PRD FR-1 / UX-DR36 say logged in after sign-up; 72-byte limit missing in FR-1 | low | patch: FR-1 notes 1.3/1.4 split and the 72-byte limit, change log; UX-DR36 notes the 1.4 parts |
| 12 | EC+BH | `password_too_long` text («Æ, ø og å teller som to») is wrong for é/emoji | low | approved copy; changing it is Steffen's call (readiness M6 copy read-through); defer |
| 13 | EC | Busy state stays if `router.push` never completes | low | unlikely (same-origin client navigation); fix adds state handling; reject |
| 14 | AA | Spec Code Map/Tasks name `BrandHeader`, `signUpForm.ts` | false | fix would edit this spec; renames are in Implementation Notes; reject |
| 15 | AA | `strip()` removes all Unicode whitespace, not only spaces | low | sensible and tested (`\t`); no user harm; reject |
| 16 | AA | Icons have no CSS Module | false | icons carry no styles; existing `Icons.tsx` pattern from 1.2; reject |
| 17 | BH | README says 1.3 done while sprint status is in-progress | false | status is set to done on the branch before merge; reject |
| 18 | BH | Tests use bcrypt cost 12, slow suite | false | 61 backend tests run in ~7 s; reject |
| 19 | BH | `expectMainFitsWidth` became stricter, may be flaky | low | recorded in Implementation Notes; elements sit 20 px inside the edge; reject |
| 20 | BH | 200 % zoom test only emulates a 640 px viewport | low | pre-existing approach from 1.2, documented there; manual zoom row stays; reject |
| 21 | BH | No direct test of the DB unique key | false | `test_fr1_race_on_the_unique_key_gives_username_taken` bypasses the check and hits the real unique key through `repo.add_user`; reject |

**Errors found in AI-generated code:** #1 (passwords could land in the URL), #2 (unnormalised password hash), #3 (shared component silently dropped caller ARIA), #4 (input cap contradicted the AC), #5 (live region hidden, so messages might not be announced), #7 (catch-all error mapping). The first implementation also had three errors caught by the tools before review: a lint error for refs in an object prop, a file-name clash on a case-insensitive disk, and a `DOMParser` test that cannot run in Node (see Implementation Notes).

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0.
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: exit 0; then `docker compose -f compose.e2e.yml down -v`.
