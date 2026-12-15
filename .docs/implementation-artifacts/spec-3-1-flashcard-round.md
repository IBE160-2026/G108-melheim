---
title: 'Story 3.1: Flashcard round'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_commit: 'bcc5bc7cf3e2c7719e190801530d88155e8e75f5'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A student cannot practise yet. Story 3.1 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth, read them in full) adds the flashcard round at `/studiesett/{id}/kort`, the `completions` table and `POST /api/study-sets/{id}/completions` (FR-4, FR-12, FR-14, FR-21, FR-22, FR-26, FR-29, AD-2, AD-12). It also fixes readiness finding M3 (`first_today` on a repeated completion).

**Approach:** A new backend slice `practice` (models, repo, service, routes; migration 0006 adds only `completions`). Frontend module `src/modules/practice/` with the round page, the end screen and the leave dialog (reusing `ConfirmDialog`); «Kort» button on `StudySetCard` and the «Start kortrunde» action tile on the set page. Tests: pytest, Vitest, Playwright + axe + screenshots.

## Boundaries & Constraints

**Always:**
- Delegated decisions: `first_today` is derived, not stored: true when no other completion of the same owner and `oslo_day` has an earlier `(completed_at, attempt_id)`. A repeat POST therefore returns the same value as the first (M3); a pytest covers the repeat, and also a later completion the same day that stays false. No `first_today` column (the epic lists the columns).
- «Checkpoint reached» on the end screen: a filled mint flag with a check and the text «Sjekkpunkt nådd: i dag teller for rekken.» (the checkpoint is today's counting day; Story 3.4 adds the streak numbers). The level track is full (all nodes `ink`).
- `completions` rows are created only through the owner-scoped service; the route checks `status == ready` (409 `set_not_ready`) and ownership (404 `not_found`) through `study_sets.service.get_status`-style owner-scoped calls, never the job-only repo functions. `total` = the number of items in the set. A `kind` other than `round` is accepted by the model but quiz handling arrives in 3.2/3.3: for now the route accepts only `round` (422 `invalid_input` otherwise), and the schema `kind` enum is `quiz|round` so 3.2 needs no change.
- `attempt_id` repeat: same owner returns the stored result; an `attempt_id` that exists for another owner gives 404 `not_found` (never reveals it). A race on the unique key (IntegrityError) returns the winner's stored result.
- Backend never calls the progress slice (it does not exist yet). New OpenAPI schemas: `CompletionRequest`, `CompletionResult` (`kind`, `correct`, `total`, `xp_earned`, `first_today`). Regenerate `openapi.json` and `schema.d.ts` (README has the commands).
- `/studiesett/*` is already in `PROTECTED_PAGES`. Add the route `src/app/studiesett/[id]/kort/page.tsx` wrapping its view in `LoggedInShell`.
- Round page `<title>` is «{navn} – AI Study Buddy». `?fullfort=1` loads redirect to `/studiesett/{id}`. A `set_not_ready` answer redirects to `/lager/{id}`; `not_found` shows the shared not-found content.
- All text Bokmål; question, answer and quote carry the set's `lang`. Reduced motion: instant flip. Nothing scrolls sideways at 360 px.
- Update the README status/test-user paragraph and the story docs where the code deviates (say why). Add rows for the manual keyboard test and the 360 px check of this story to `.docs/testing/manual-test-log.md` (no results filled in), and an open item in the session log and `issues.md`.

**Never:** use the OpenRouter key; touch the `testbruker` account's sets in e2e; call job-only repo functions from a route; compute score or streak in the frontend.

</frozen-after-approval>

## Code Map

- Backend pattern to copy: `backend/app/modules/study_sets/{models,repo,routes,service}.py` (owner-scoped repo, `parse_set_id`, `get_status`, `AppError`). New: `backend/app/modules/practice/`, `backend/migrations/versions/0006_completions.py` (batch-friendly, SQLite + Postgres), register the router in `backend/app/main.py`, import the model where `Base.metadata` is built (check `migrations/env.py` and `tests/conftest.py`). Use `core.clock.now()` and `oslo_today()`.
- Error codes: `backend/app/core/errors.py` `ErrorCode`, texts in `frontend/src/lib/errors.ts` (no new code needed unless the implementer adds one).
- Tests: `backend/tests/test_practice_completions.py` (names with FR ids; `two_students`, `fake_clock`; delete keeps completion with `set_id` null: SQLite needs `PRAGMA foreign_keys` on, check `core/db.py` and prove it in the test).
- Frontend: `frontend/src/modules/study_sets/{StudySetPage,StudySetCard,StudySetView,api}.tsx` (add «Start kortrunde» tile and «Kort: {navn}» button, `StudySetCard.module.css` leaves room), `components/ui/{ConfirmDialog,SecondaryButton,PrimaryButton,UtilityButton,Icons,generation-label}`, `modules/identity/LoggedInShell.tsx`, `src/lib/api/client.ts` (`apiFetch`, `isNetworkError`). New: `src/app/studiesett/[id]/kort/page.tsx`, `src/modules/practice/{RoundView,FlashcardRound,Flashcard,EvidenceCard,LevelTrack,RoundEnd,api}.tsx` plus CSS modules and Vitest tests. Design: `.docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md` (flashcard, level track, evidence card, reward) and mockups `10-kort-forside.svg`, `11-kort-bakside.svg`, `12-kort-ferdig.svg`.
- E2E: `e2e/tests/practice-round.spec.ts` using `createAccount`, `newUsername`, make a set through the API with `sample-notes/notat-nb.txt`; no `testbruker` changes. Screenshots `3-1-*-360.png` / `-1280.png`.

## Tasks & Acceptance

**Backend (phase 1)**
- [ ] Migration 0006, model, repo, service, routes, tests as above; openapi.json and schema.d.ts regenerated.
**Frontend (phase 2)**
- [ ] Round page, end screen, leave dialog, tile and card button, Vitest (absence of «Neste kort» before turn, focus moves, `lang` attributes, retry with the same `attempt_id`).
- [ ] E2E: complete a round by keyboard, axe on round, dialog and end screen; screenshots at 360 and 1280 px, looked at and fixed.
**Docs (phase 3)**
- [ ] README, manual-test-log rows, spec/PRD/architecture notes for deviations.

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
