---
title: 'Story 4.3: Check the chosen model and review AI items by hand'
type: 'feature'
created: '2026-12-16'
status: 'done'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/spec-4-2-fall-back-to-test-mode-with-a-clear-reason.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story 4.3 in `.docs/planning-artifacts/epics.md` (acceptance criteria are the source of truth) asks for one check of the chosen model with a real key, a test that fixtures and `.env.example` name the same model, expected key points next to the sample notes, 30 AI items to review by hand, the spend, and the README AI-mode section. FR-12, FR-16, NFR-1 to NFR-6, AD-8.

**Approach:** a script `backend/scripts/check_model.py` runs the three complete sample notes through the real adapter and checker (3 calls) and writes review material and a sheet with every result cell empty. The review is a human task.

## Boundaries & Constraints

**Always:**
- The key is read from `.env` into the environment without echo, used only by that script, and never printed, logged, committed or written to a fixture, doc or log. No test calls OpenRouter.
- Delegated decision: no answer-in-quote check in the checker (AI answers are rephrased facts; FR-11 asks only for the quote); the review decides, with a «Answer in quote» hint column.
- Delegated decision: prompt stays `v1`; instructions hidden in the notes are a recorded known limit (a v2 needs a new recording and review; neither story nor docs ask for it).
- Delegated decision: the AI-mode README screenshot is not made (e2e has no fake provider; the key is for the model check only); a manual-log row asks Steffen.
- Never fill in review results; every result cell stays empty.

</frozen-after-approval>

## Code Map

- `backend/scripts/check_model.py` -- the model check, the review material and the sheet.
- `backend/tests/test_model_check.py` -- fixture model equals `.env.example`, no key shape in fixtures or review material, 45 items with quotes in the notes, empty result cells, key points present.
- `compose.test.yml` -- mounts `.docs/testing` read-only for those tests.
- `.docs/testing/ai-model-check.md`, `ai-review-items.json`, `ai-items-review-sheet.md`; `sample-notes/key-points.md`; rows in `manual-test-log.md`.

## Tasks & Acceptance

- [x] Model check run once with the real key: 3 calls, 45 items, 0 dropped, about $0.0026, 5.8 to 9.4 s.
- [x] Test that every fixture names the model in `.env.example`.
- [x] Key points per sample note (NFR-4).
- [x] Review sheet with 45 items (at least 30) and manual-log rows; the review itself is pending (Steffen).
- [x] README AI-mode section, «Not built» table and folder notes updated.
- [ ] (Steffen) Review result, total spend read from the OpenRouter account, AI-mode screenshot.

## Spec Change Log

- 2026-12-16: the review sheet has five check columns plus a verdict and comment instead of the shorter four-column table, so the five NFR-5 checks of the story are each recorded.
