---
title: 'Story 2.7: Test user with a ready-made set'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The examiner has to make an account and notes before trying the site. Story 2.7 in `.docs/planning-artifacts/epics.md` (acceptance criteria are the source of truth) adds a seeded test user `testbruker` / `testpassord` with one sample study set made by test mode, cause `sample` (FR-3, FR-14, NFR-2, NFR-4, AD-9).

**Approach:** `python -m app.seed` (between `alembic upgrade head` and `uvicorn`) registers the test user through `identity.service.register` and makes the set through `study_sets.service.create_ready_set`, which uses `create_study_set` and `finish_set` (the same save path as the background job). Pytest covers seed idempotency, the `sample` cause, golden files (text and PDF) and quote-on-page; e2e logs in as the test user.

## Boundaries & Constraints

**Always:**
- Delegated decisions: the sample file is `sample-notes/notat-nb.pdf` (the epic text says `nb-eksempel.pdf`, a name that never existed; the PDF made in Story 2.4 is used). Sample set name «Eksempel: fornybar energi i Norge», language `nb`. The sample set is made when the test user has no study set at all (not only when the user is created), so a start that stopped half way repairs itself; a deleted sample set comes back at the next start (readiness finding L-10, accepted and documented in README). A new setting `SAMPLE_NOTES_DIR` (default `/sample-notes`) is listed in `.env.example`.
- No key, no network. The seed is not run by the test app, so the `two_students` fixture is unaffected.

**Never:** commit a real secret (the test credentials are made up and public in the README).

</frozen-after-approval>

## Code Map

- `backend/app/seed.py`: `run(factory, sample_dir)`, constants `TEST_USERNAME`, `TEST_PASSWORD`.
- `backend/app/modules/study_sets/service.py`: `create_ready_set`, `count_sets`; `repo.count_sets`.
- `backend/tests/test_seed.py`, `backend/tests/test_sample_notes.py` (PDF golden `tests/golden/notat-*-pdf.json`, quote test).
- `e2e/tests/test-user.spec.ts`; `frontend/src/modules/study_sets/StudySetCard.module.css` (date stays on one line on desktop).

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
