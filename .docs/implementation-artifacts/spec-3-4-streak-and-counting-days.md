---
title: 'Story 3.4: Streak and counting days'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
route: 'dispatch'
baseline_commit: 'cb14c74d073325c539546d116860b467c2bb0094'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** XP exists (3.3) but nothing shows the streak or whether today counts. Story 3.4 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth) extends `GET /api/progress` to the full `Progress` (`total_xp`, `streak`, `today_counted`, `last_7_days`), adds the HUD panel on home and the streak pod with «+1» on both end screens. FR-4, FR-22, FR-24, FR-26, FR-27, FR-28, NFR-8, NFR-9, NFR-11, NFR-12, AD-2, AD-12.

**Approach:** Backend: `practice.service.counting_days` (distinct `oslo_day` of the owner), `progress.service.streak_of` and `get_progress` using `clock.oslo_today()`. Frontend: `modules/progress/` gets `HudPanel`, `StreakResult`, `useProgress`, `hudText`; home loads sets and progress together; both end screens show the streak.

## Boundaries & Constraints

**Always:**
- Streak, counting days and the strip are derived from `completions` on every call, never stored (AD-12). The browser only does display arithmetic `{n+1}` (AD-2).
- Delegated decision: «no sets and no completions» for the first-step line is judged from `Progress` alone (no XP, streak 0, no counted day in the last 7 days), so no extra API field is added.
- Delegated decision: if only the progress call fails on home, the list shows without the HUD; on an end screen the streak part is left out.
- Delegated decision: the HUD panel is the same single column on desktop; the desktop home layout is Story 3.5.

**Never:** use the OpenRouter key; store a streak counter; let practice import progress.

</frozen-after-approval>

## Code Map

- `backend/app/modules/practice/{repo,service}.py` -- `counting_days`.
- `backend/app/modules/progress/{service,routes}.py` -- `streak_of`, full `Progress`.
- `frontend/src/modules/progress/` -- `HudPanel`, `StreakResult`, `useProgress`, `hudText`.
- `frontend/src/modules/practice/{RoundEnd,QuizEnd,RoundView}.tsx`, `study_sets/{HomeLoader,HomeView}.tsx`, `components/ui/Icons.tsx` (outline flame, empty flag).
- Tests: `backend/tests/test_progress_streak.py`, `frontend/src/modules/progress/progress.dom.test.tsx`, `e2e/tests/progress-streak.spec.ts`.

## Tasks & Acceptance

- [x] Backend streak, counting days, last 7 days, six PRD cases, DST days
- [x] HUD on home, streak and «+1» on both end screens, tests, e2e + axe + screenshots `3-4-*`
- [x] Docs: spine AD-12 note, README, manual-test rows

## Review Triage Log

(filled in after the code review)

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
