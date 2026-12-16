---
title: 'Story 4.1: Make study sets with AI through the same checker'
type: 'feature'
created: '2026-12-16'
status: 'in-review'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** With a key in `.env` the site must make study sets with an OpenRouter model, through the same checker as test mode (Story 4.1 in `.docs/planning-artifacts/epics.md`, whose acceptance criteria are the source of truth). FR-8, FR-12, FR-13, FR-14, FR-16, FR-17, FR-20, NFR-2, NFR-3, NFR-6, NFR-7, AD-6, AD-8, AD-9, AD-13, AD-15.

**Approach:** `generation/openrouter.py` is a thin sync `httpx` adapter (request constants in code, prompt in `prompts/v1.md`). `make_items(pages, lang, seed, settings=None, transport=None)` tries it when a key is set, runs the candidates through the shared checker (cause `ai`) and otherwise falls back to test mode with cause `no_usable_items`. `study_sets` stores `model` and `prompt_version` (migration 0007). Tests replay answers recorded once with the real adapter.

## Boundaries & Constraints

**Always:**
- Delegated decision: the checker does not require the correct answer to occur in the quote; AI answers are often rephrased facts, and FR-11 only needs the quote in the notes.
- Delegated decision: the dry run on add notes calls `make_items` without settings, so it never makes a paid call.
- Delegated decision: any exception from the adapter (also a bug or a blocked socket) is a fallback, so a failed AI call never leaves a set in `making`. One request, 90 s timeout, no retry; 4.2 adds retry, the 90 s total and the other causes.
- Delegated decision: the budget cap is $5 (Steffen set the limit on the key), written into PRD OQ-2, spine AD-8 and epics.
- Recording used the real key for three calls (nb, nn, en; first five paragraphs of each sample note); the key is read by `Settings`, sent only in the Authorization header and never saved.

**Never:** log or return the key; save request headers in a fixture; call the network in tests; build 4.2's causes or retry.

</frozen-after-approval>

## Code Map

- `backend/app/modules/generation/openrouter.py`, `prompts/v1.md`, `types.py` (`GeneratorFailure`), `service.py` (`make_items`)
- `backend/app/modules/study_sets/{models,repo,service,routes}.py`, `migrations/versions/0007_set_model.py`
- `backend/scripts/record_openrouter.py`, `backend/tests/fixtures/openrouter/*.json`, `backend/tests/test_generation_openrouter.py`
- `frontend/src/modules/study_sets/MakingScreen.tsx` («Opptil 1:30 med KI»)

## Tasks & Acceptance

- [x] Adapter, prompt, settings, `GeneratorFailure`
- [x] `make_items` with fallback; model and prompt version stored; `/api/mode` true with a key
- [x] Fixtures recorded once; broken-answer tests for every FR-17 case
- [x] «Opptil 1:30 med KI» on the making screen; Vitest
- [x] README AI-mode setup and "Not built" update; cost cap $5

## Spec Change Log

- 2026-12-16: created and built in one run (autonomous build).
