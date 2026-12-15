---
title: 'Story 2.2: Test-mode rules and the shared checker'
type: 'feature'
created: '2026-12-15'
status: 'done'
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

- [x] checker + quote normalisation + tests (broken candidates, normalisation cases, seeded shuffle)
- [x] test-mode rules (splitting, filters, answer word, distractors, round-robin) + tests
- [x] sample notes nb/nn/en (>= 800 words), FR-13 test, golden files, review sheet, test-log row
- [x] M1 doc fix, OQ-5 closed, PRD addendum values, README, deferred work

**Acceptance Criteria:** as in the epics file, Story 2.2.

## Implementation Notes

- Built directly from the spec (no implementation subagent). New: `generation/checker.py`, `quotes.py` (normalisation with an offset map to the original text), `stopwords.py`; `test_mode.py` rewritten; `make_items` now only returns checker output (prompt version `test-mode-2`). The generator keeps the answer first (`correct_index` 0); the checker shuffles with `Random(f"{seed}:{p}")`.
- Found on the sample notes while building (AI-generated first draft): `1900-tallet` and `CO2` gave questions where the answer stayed visible; `16 000` was split into two numbers; «ut.» was treated as an abbreviation. Tokenizer and abbreviation rules fixed; a leak check now skips such items.
- Deviations: a fourth answer tier («other word») and the year/number split are added (addendum 1.3 final values); header/footer removal and sample PDFs go to Story 2.4 (deferred-work). Final values are in the PRD addendum; M1 fixed in AD-6 and the epics inventory; OQ-5 decided (800 words holds).

## Spec Change Log

## Review Triage Log

Adversarial review by a subagent (12 findings). Fixed (8): (1) a quote ending at a line-break hyphen was not found (trailing hyphen stripped); (2) decomposed Unicode (e + combining accent) never matched (marks composed, offset map keeps the last original index); (3) sentence splitting was quadratic on many non-splitting dots (token and look-ahead now bounded; 15 000 words in 0.05 s, timing test added); (4) the answer could stay in the question inside «Oslo-området» (leak check skips the item); (7) hyphen join crossed a blank line (`[ \t]*\n[ \t]*`); (8) shuffle test re-implemented the formula (hard-coded orders added); (11) `make_items` test did not prove the checker ran (monkeypatch test); (9) weak constants test kept as the record of the named values. Not fixed: (5) checker does not check that the answer is in the quote (AI mode, Story 4.1 can add it); (6) year/number kinds documented in the addendum instead; (10) multi-page sample (PDF) comes with Story 2.4; (12) the golden files are read by Steffen with the review sheet.

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: all pass
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: all pass
