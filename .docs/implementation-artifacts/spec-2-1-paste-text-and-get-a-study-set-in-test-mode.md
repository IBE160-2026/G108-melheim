---
title: 'Story 2.1: Paste text and get a study set in test mode'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_commit: '09cfa482c97e4088033b8225cadf853833bed8f7'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A student cannot add notes yet. Story 2.1 in `.docs/planning-artifacts/epics.md` (read its acceptance criteria as the source of truth; copy and codes are exact) asks for the add-notes page, a synchronous `POST /api/study-sets`, a simple test-mode generator, a minimal structural check, and the study set page with the generation label.

**Approach:** New backend slices `notes`, `generation`, `study_sets` with migration 0004 (`study_sets`, `note_pages`, `items`); frontend `src/modules/notes/` (`/legg-til`) and `study_sets/` (`/studiesett/[id]`), shared `Notice`, `GenerationLabel` + `labels.ts`, text area and select fields, and a «Legg til notater» button on the empty home.

## Boundaries & Constraints

**Always:**
- Delegated decision: `POST /api/study-sets` takes JSON `{name, lang, text}` in this story (Story 2.4 changes it to multipart for PDFs); answers `201 {id}`.
- Delegated decision: checks run in form order (name, then text); the first problem is returned. Name check uses the trimmed NFC name (more than 80 code points -> `name_too_long`, field `name`). Text is NFC and trimmed; empty -> `text_empty`; over 15 000 words -> `text_too_long` with `params.n`. Both field `text`.
- Delegated decision: the test-mode generator shuffles its three options with `random.Random(f"{seed}:{i}")` so the correct answer is not always first; Story 2.2 moves ordering into the checker.
- Delegated decision: an id in the URL that is not a UUID gives `404 not_found`, like an unknown id.
- Test mode makes no network call and ignores any key (until Story 4.1). Own-data scoping on every repo function (AD-10). Text shown as plain text (React escapes).
- Every new code has a text in `src/lib/errors.ts`; regenerate `openapi.json` and `schema.d.ts`.

**Never:** PDF upload, background jobs, `status`/`idempotency_key`, the full checker, list or delete of sets, HUD, quiz/flashcard buttons, new dependencies.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Valid notes | name «», nb, a few sentences | 201 {id}; name = first five words; page shows set | N/A |
| Empty text | spaces only | 422 `text_empty` field text; nothing saved | page shows message + «Ingenting er lagret.» |
| 15 000 / 15 001 words | boundary | 201 / 422 `text_too_long` n=15001 | message with n |
| Name 80 / 81 chars | boundary | 201 / 422 `name_too_long` | message under name |
| No usable sentence | only keywords | 422 `no_items`; nothing saved | message |
| Same notes twice | identical text | identical items, order, options | N/A |
| Other student's set | B opens A's id | 404 `not_found` | not-found page |
| `<script>` in notes | text with tags | stored and shown as plain text | N/A |

</frozen-after-approval>

## Code Map

- `backend/app/modules/identity/` -- pattern for models/repo/service/routes; `deps.current_user`.
- `backend/app/core/errors.py` -- add codes; `backend/tests/conftest.py` -- `two_students`, `client`.
- `backend/app/main.py` -- include new routers; `backend/migrations/versions/` -- add 0004.
- `frontend/src/lib/routes.ts`, `errors.ts`; `modules/study_sets/EmptyState.tsx`, `HomeView.tsx` (button; its test said "no button" until now).
- `frontend/src/components/ui/TextField.tsx` -- pattern for new text area/select fields.
- `e2e/tests/home.spec.ts`, `helpers.ts` -- e2e pattern.

## Tasks & Acceptance

**Execution:**
- [ ] backend: migration 0004, models, repos, notes/generation/study_sets services and routes, error codes
- [ ] backend tests: determinism, structural check, `no_items`, languages, validation boundaries, names, XSS text, two-student 404
- [ ] frontend: Notice, GenerationLabel + labels.ts, TextAreaField, SelectField, add-notes view, set page, home button, routes, error texts, regenerated API types
- [ ] frontend tests (Vitest) and e2e with axe and screenshots at 360 and 1280 px
- [ ] README, PRD/architecture notes where code deviates, manual test rows

**Acceptance Criteria:** as in the epics file, Story 2.1.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: all pass
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: all pass
