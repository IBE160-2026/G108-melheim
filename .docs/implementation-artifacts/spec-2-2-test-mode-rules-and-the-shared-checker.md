---
title: 'Story 2.2: Test-mode rules and the shared checker'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
baseline_commit: '71be64c'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Test mode (Story 2.1) uses simple rules and a minimal structural check. Story 2.2 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth) asks for the FR-19 / addendum 1.3 rules, one shared `checker` module behind `make_items`, sample notes (NFR-4) and golden files, and closes OQ-5.

**Approach:** Rewrite `generation/test_mode.py`; add `generation/checker.py` (+ quote normalisation with an offset map back to the original text); `make_items` passes every candidate through the checker; the generator no longer shuffles. Three sample notes (nb, nn, en) in `sample-notes/` with golden outputs in `backend/tests/golden/`. Fix readiness M1 in AD-6 and the epics inventory.

## Boundaries & Constraints

**Always:**
- Delegated decisions: header/footer removal and PDF-specific joining (addendum 1.2/1.3) belong to PDF extraction and go to Story 2.4 (deferred-work); the sample PDFs and problem files (NFR-4) also go to 2.4. A fourth, last-ranked answer tier («any other word of 4+ letters») is added so short notes still give items. Relaxed limits: 5 to 40 words.
- Golden files are written by the code and must be read once by Steffen; a review sheet, a manual-test-log row and an open item are prepared, results are left empty.
- No OpenRouter key use, no network. No UI change; no new error codes; no new dependencies.

**Never:** fuzzy quote matching, NLP, language detection, multi-page sentences, reshuffling after saving.

</frozen-after-approval>

## Code Map

- `backend/app/modules/generation/{test_mode,service,types}.py` — generator rewrite, `make_items`; new `checker.py`, `quotes.py`.
- `backend/tests/test_study_sets.py` — 2.1 tests that assume the old rules; new `test_generation_*.py`, golden test.
- `sample-notes/`, `backend/tests/golden/`, `compose.test.yml` (mount sample notes), `.docs/testing/`.
- Docs: spine AD-6, epics inventory (M1), PRD OQ-5 and addendum 1.3 values.

## Tasks & Acceptance

- [ ] checker + quote normalisation + tests (broken candidates, normalisation cases, seeded shuffle)
- [ ] test-mode rules (splitting, filters, answer word, distractors, round-robin) + tests
- [ ] sample notes nb/nn/en (>= 800 words), FR-13 test, golden files, review sheet, test-log row
- [ ] M1 doc fix, OQ-5 closed, PRD addendum values, README, deferred work

**Acceptance Criteria:** as in the epics file, Story 2.2.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: all pass
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: all pass
