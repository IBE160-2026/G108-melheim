---
title: 'Story 2.3: Make the set in the background'
type: 'feature'
created: '2026-12-15'
status: 'in-progress'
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
- Delegated decisions: poll every 2 s; the key is created at submit, kept until success, and also removed after any answered 4xx (nothing was saved, so a corrected submit is a new request); a missing header means no deduplication; if the job fails with an unexpected error or finds no items, the set row is deleted (nothing half-made is kept) and logged; the job's repo lookups are not owner-scoped (system job, given only the set id); "Har ventet" counts from page load because `SetStatus` has no start time.
- No new dependency; no OpenRouter key use; no network.

**Never:** list or show a `making` set; announce every second; keep the bar moving after 5 s.

</frozen-after-approval>

## Tasks & Acceptance

- [ ] migration + models + repo (set by key, job lookups)
- [ ] service/route: 202, key race, job, status, 409, startup recovery
- [ ] backend tests
- [ ] frontend: key helper, making loop, MakingView + route `/lager/[id]`, StudySetView 409, error text, schema regen
- [ ] Vitest + e2e (axe, screenshots) 
- [ ] docs: AD-5/AD-14, README, deferred work

**Acceptance Criteria:** as in the epics file, Story 2.3.

## Spec Change Log

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: all pass
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` -- expected: all pass
