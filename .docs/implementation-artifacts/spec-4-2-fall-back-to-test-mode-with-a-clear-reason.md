---
title: 'Story 4.2: Fall back to test mode with a clear reason'
type: 'feature'
created: '2026-12-16'
status: 'done'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/spec-4-1-make-study-sets-with-ai-through-the-same-checker.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Every AI failure gives cause `no_usable_items` and the 90 s limit is per httpx phase (Story 4.1). Story 4.2 in `.docs/planning-artifacts/epics.md` (acceptance criteria are the source of truth) gives each failure its cause, one retry, the 90 s total and the optional backup model. FR-13, FR-14, FR-16, FR-18, NFR-2, NFR-3, NFR-6, NFR-10, AD-6, AD-8, AD-9, AD-13, AD-15. Readiness finding M5 (the 4xx wording in AD-8) is fixed here.

**Approach:** the adapter reports `status` and `retry_after` on `GeneratorFailure` and takes the time left; `make_items` maps failure to cause, retries once and logs. No UI change: `labels.ts` already has the texts for every cause and the making screen has no special state.

## Boundaries & Constraints

**Always:**
- Delegated decision: a lost connection counts as a time-out (retried once, then cause `timeout`); a bug in our own code is not retried and gives `no_usable_items`.
- Delegated decision: the retry waits out `Retry-After` (seconds only) and needs at least 10 s left after the wait; the cause after a failed retry is the one for the last failure.
- Delegated decision: the total is enforced by a deadline check while the body arrives, next to the per-phase httpx timeout, and `core.clock.sleep()` is the one place that waits.
- No new error codes (AD-14): fallback is not an error to the user.

**Never:** call the network or use the key in tests; log the notes text or key; show a special state on the making screen.

</frozen-after-approval>

## Code Map

- `backend/app/modules/generation/{service,openrouter,types}.py`, `backend/app/core/{clock,settings}.py`, `.env.example`, `compose.{test,e2e}.yml`
- `backend/tests/test_generation_openrouter.py`
- Docs: ARCHITECTURE-SPINE AD-8 (M5), `epics.md` inventory lines for AD-8 and AD-9, README

## Tasks & Acceptance

- [x] `OPENROUTER_BACKUP_MODEL` setting and `.env.example`
- [x] Causes `ai_refused` (any 4xx except 408/429), `timeout` (time-out, network, 408, 429, 5xx, 90 s total), `no_usable_items`
- [x] One retry with the backup model, `Retry-After`, 10 s rule, 90 s total, log line with cause, model and prompt version
- [x] pytest with `fake_clock` and `MockTransport`/fake transports for each status, retry rules and the set route
- [x] M5 doc fix, README

## Spec Change Log

- 2026-12-16: created and built in one run (autonomous build).
- 2026-12-16 (code review): the 90 s total became a real wall-clock total (worker thread, caller waits `time_left`); answers over 2 MB and corrupt bodies are `unusable`; `Retry-After` of `inf`/`nan` counts as absent. Kept as decided: every 4xx except 408/429 is `ai_refused` (spec); 501/505 are not special-cased (spec says 5xx); a call that used the whole 90 s has no retry left, so a read time-out is in practice not retried; the retry wait (up to 80 s) holds the background job thread, which is fine because the job runs in the background; the `Generator` port keeps `generate(pages, lang)`, only the OpenRouter adapter takes `time_left`.
