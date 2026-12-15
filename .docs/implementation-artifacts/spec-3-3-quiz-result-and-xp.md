---
title: 'Story 3.3: Quiz result and XP'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_commit: '7d286796fc56b7cee939ca38d531d07b3823fb04'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A student can take a quiz (3.2) but nothing is scored or stored. Story 3.3 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth) opens `kind: quiz` on the completion route with server scoring and XP = 10 x correct, adds the `progress` slice with `GET /api/progress` (`total_xp` only), error `answers_mismatch`, and the quiz end screen. FR-4, FR-24, FR-25, FR-29, NFR-7, NFR-11, AD-2, AD-12.

**Approach:** Backend: extend `practice.service.complete` (quiz branch, body `answers`), new `backend/app/modules/progress/` (`progress -> practice`, never the reverse). Frontend: `completeQuiz` in `practice/api.ts`, `QuizEnd` view, «Se resultatet» sends the POST with lost-connection retry (same `attempt_id` and answers), the end screen then calls `GET /api/progress`.

## Boundaries & Constraints

**Always:**
- Delegated decision (XP cap, FR-24 says a retake gives XP): per set per Oslo day, only the first 3 quiz completions of a set earn XP; the 4th and later store the score but `xp = 0`. Counted over stored `quiz` completions with the same `owner_id`, `set_id` and `oslo_day` that sort before this one (completed_at, attempt_id), so a repeat POST returns the same XP. A completion whose set was deleted has `set_id` NULL and is never counted as the same set. The end screen, when `xp_earned == 0` and `correct > 0`, shows a note: «Du har allerede fått XP for denne quizen tre ganger i dag. Ny XP fra i morgen.» (derived from server numbers only). Record the rule in PRD FR-24/FR-25 and the architecture spine (AD-2 or AD-12 text), and in `deferred-work.md`.
- `first_today` stays derived and applies to quiz too; the quiz end screen shows no «+1» or streak (3.4).
- `answers_mismatch` (400, new `ErrorCode`, text in `frontend/src/lib/errors.ts`): missing, extra, duplicate or unknown `item_id`, or `picked_index` outside 0-2; stores nothing. A quiz body without `answers` is the same error. A `round` body ignores `answers`. Validate before the repeat lookup is wrong: look up a stored attempt first (a repeat returns the stored result), then validate, then score against stored `correct_index`.
- Score and XP are never read from the request. `total` = number of items.
- `GET /api/progress` returns `{total_xp}` = SUM(xp) over the student's completions (all `quiz`, rounds are 0), owner-scoped, unchanged after a set delete (FR-29).
- Reuse patterns from 3.1/3.2: owner-scoped repo functions, 404 `not_found` for another student's set, 409 `set_not_ready`, a double click on «Se resultatet» sends one POST (guard), block close while sending, `role="alert"` container always in the page, focus to «Prøv igjen» on a lost connection, `PROTECTED_PAGES` unchanged (route exists). `?fullfort=1` after completion; reload redirects to the set page without a POST. «Ta quizen igjen» starts a new attempt at question 1 with a new `attempt_id` (`key` remount). Reduced motion: static confetti, no pop.
- End screen: `<h1>` «Quiz fullført!» with focus, score «{correct} av {total}», recap level track, reward tile «+{xp} XP» with «{n} riktige × 10 XP · totalt {total_xp} XP», checkpoint reached, «Til hjem» and «Ta quizen igjen»; no generation label, no pods. If `GET /api/progress` fails, show the screen without the «totalt» part.
- Answers are `answers: [{item_id, picked_index}]` one per item in set order; the browser keeps picks in page state only until the POST.

**Never:** use the OpenRouter key; accept score or XP from the browser; store a counter for XP; build streak, `today_counted` or `last_7_days` (3.4); let practice import progress.

</frozen-after-approval>

## Code Map

- `backend/app/modules/practice/{routes,service,repo}.py` -- extend; new repo fn counting earlier quiz completions of a set that day.
- `backend/app/modules/progress/{__init__,routes,service}.py` + register router in the app factory next to the others; `repo`-level sum may live in `practice.service` (progress reads through practice).
- `backend/app/core/errors.py` -- `ANSWERS_MISMATCH`; `frontend/src/lib/errors.ts` text.
- Frontend: `practice/api.ts` (`completeQuiz`, `getProgress` in `src/modules/progress/api.ts`), `QuizView.tsx`, `QuizRound.tsx` (already holds picks), new `QuizEnd.tsx` (+ css), `RoundEnd.module.css` reused where sensible.
- Regenerate `openapi.json` and `schema.d.ts` (README commands).
- Tests: `backend/tests/test_practice_quiz.py`, `test_progress.py` (two_students fixture); Vitest for `QuizEnd` and retry; e2e `e2e/tests/practice-quiz-result.spec.ts` with axe and screenshots `3-3-*` at 360 and 1280.

## Tasks & Acceptance

- [ ] Backend quiz completion, cap rule, `answers_mismatch`, progress slice, tests
- [ ] Frontend POST, retry, end screen, progress call, Vitest, e2e + axe + screenshots (look at them, fix layout)
- [ ] Docs: PRD/architecture cap rule, README if needed, manual-test rows, deferred-work

**Acceptance Criteria:** the epic's Story 3.3 criteria plus the cap rule above.

## Review Triage Log

Four parallel reviewers (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor); no AC violation.

| Finding | Verdict | Handling |
|---|---|---|
| XP cap race: two parallel quiz POSTs both pass the count | medium | Fixed: the student's user row is locked (`FOR UPDATE`) before the count, released by the commit |
| Same `attempt_id` reused with another kind returned the stored result of the other kind | medium | Fixed: 422 `invalid_input` on `kind`; test added |
| `completed_at` and `oslo_day` from two clock reads could straddle midnight | low | Fixed: one `clock.now()` read |
| No tests for `not_found` / `set_not_ready` on the quiz result POST | medium | Fixed: two `QuizRound` dom tests |
| `answers` and `item_id` unbounded | low | Fixed: `max_length` 100 / 64 (openapi and schema regenerated) |
| `assert given` placeholder in the deleted-set cap test | low | Fixed: removed |
| Deleting a set and remaking it resets the cap | low | Kept on purpose: the cap counts per `set_id`; recorded in `deferred-work.md` |
| Malformed answer entries (missing field, non-int) give 422, not `answers_mismatch` | low | Kept: the browser never sends them; 422 is the generic contract |
| Checkpoint text mentions the streak before 3.4 | low | Kept: same text as the round end; 3.4 reworks both |
| `window.history.replaceState` in the end screen, silent `logged_out`, no retry for a failed progress call | low | Not fixed: same pattern as the merged round page; noted |
| Cap note inferred from `xp_earned == 0 && correct > 0`, client hard-codes 10 and 3 | low | Not fixed: texts in the AC; noted |
| Scoring does not stop a cheater (set payload has `correct_index`) | false | By design (FR-4, instant feedback); NFR-7 only forbids trusting a sent score |

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
