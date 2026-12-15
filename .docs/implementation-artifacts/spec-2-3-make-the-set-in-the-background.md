---
title: 'Story 2.3: Make the set in the background'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story 2.1 makes the set synchronously and answers `201`; two presses after a lost response can make two sets. Story 2.3 in `.docs/planning-artifacts/epics.md` (acceptance criteria are the source of truth) makes the set in the background with a `status`, an idempotency key and the making screen `/lager/{id}`.

**Approach:** Migration 0005 (`status`, `idempotency_key`, nullable `cause`). `POST /api/study-sets` runs all checks plus a dry run, saves the set as `making` with its page, answers `202 {id}` and schedules a `BackgroundTasks` job that calls `make_items` and saves items and `status = ready`. New `GET /api/study-sets/{id}/status`; the detail route answers `409 set_not_ready` while making. Startup recovery finishes sets left in `making`. Frontend: `Idempotency-Key` kept in `sessionStorage`, making screen with polling, redirect on ready.

## Boundaries & Constraints

**Always:**
- Delegated decisions: poll every 2 s; the key is created at submit, kept until success, and also removed after any answered 4xx (nothing was saved, so a corrected submit is a new request); a missing header means no deduplication; if the job finds no items the set row is deleted and logged, while an unexpected error leaves it `making` for startup recovery (changed after review); the job's repo lookups are not owner-scoped (system job, given only the set id); "Har ventet" counts from page load because `SetStatus` has no start time.
- No new dependency; no OpenRouter key use; no network.

**Never:** list or show a `making` set; announce every second; keep the bar moving after 5 s.

</frozen-after-approval>

## Tasks & Acceptance

- [x] migration + models + repo (set by key, job lookups)
- [x] service/route: 202, key race, job, status, 409, startup recovery
- [x] backend tests
- [x] frontend: key helper, making loop, MakingView + route `/lager/[id]`, StudySetView 409, error text, schema regen
- [x] Vitest + e2e (axe, screenshots) 
- [x] docs: AD-5/AD-14, README, deferred work

**Acceptance Criteria:** as in the epics file, Story 2.3.

## Spec Change Log

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: all pass
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: all pass

## Review Triage Log

Adversarial review by a subagent (12 findings). Fixed (9): (1) a job exception deleted the set and gave a misleading not-found; now it stays `making` for recovery; (2/3) a stale key returned an old set for changed notes and a replayed key skipped validation: the key is stored with a fingerprint and the body is validated first; (5) one 5xx ended polling: now waited out five times in a row; (6) a reload reset the wait: `SetStatus.created_at` starts the clock; (8) a test whose name claimed recovery with a key: replaced; (10) key policy unit-tested (4xx clears, 5xx keeps); (12) duplicate `<title>` removed, `aria-atomic` added, axe in the long-wait state. Not fixed: (4) several workers (v1 runs one; documented in AD-14 note); (7) clock not reset on retry (harmless); (9) true two-session race on Postgres (the unique constraint is the guard; the SQLite test covers the branch); (11) deferred-work note for later routes.
