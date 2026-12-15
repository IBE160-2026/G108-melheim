# Epic 3 Context: Study with flashcards and quizzes, and earn XP and streaks

<!-- Compiled from epics.md, the architecture spine (AD-2, AD-12) and EXPERIENCE.md/DESIGN.md. Edit freely. -->

## Goal

A student runs a flashcard round and takes a quiz on a ready set, sees right or wrong with the quote, gets a score and XP, and keeps a daily streak shown on home. The server computes score, XP and streak. After this epic the examiner can complete a quiz without a key (NFR-1 in full).

## Stories

3.1 Flashcard round (completions table, `practice` slice, readiness M3) · 3.2 Take a quiz · 3.3 Quiz result and XP (`progress` slice) · 3.4 Streak and counting days · 3.5 Desktop home and progress details · 3.6 The examiner path works from start to finish.

## Constraints and decisions

- Slices: `practice` owns `completions` (kind `quiz`|`round`, `attempt_id` unique, `owner_id`, `correct`, `total`, `xp`, `completed_at` UTC, `oslo_day` from `core.clock.oslo_today()`, nullable `set_id` ON DELETE SET NULL). `practice` -> `study_sets`, `identity`; `progress` -> `practice`; practice never calls progress. Frontend views in `src/modules/practice/`.
- The server computes score, XP, streak (AD-2); the frontend never does. XP, counting days and streak are derived from `completions`, never stored as counters (AD-12).
- One completion `POST /api/study-sets/{id}/completions` with `{attempt_id, kind}`; the frontend makes `attempt_id` (UUID) at round/quiz start. A repeat, also a race on the unique key, returns the stored result. `CompletionResult` has `first_today`, which is true when this attempt is the earliest completion of its `oslo_day` for that student (derived, so a repeat returns the same value: readiness M3).
- Routes check `status == ready` (409 `set_not_ready`) and are owner-scoped (404 `not_found` for others), using owner-scoped repo functions only. Deleting a set keeps its completions (`set_id` becomes NULL) so the day still counts (FR-29).
- Round and quiz pages: close X opens a leave dialog; reload or browser back leaves the round silently; after completion the URL becomes `?fullfort=1` and loading a round page with that flag redirects to `/studiesett/{id}`.
- Lost connection on the completion POST: message under the button, `role="alert"` in a container already in the page, «Prøv igjen» resends the same `attempt_id`.
- All UI text is Bokmål; item text carries the set's `lang`. Flashcard/quiz pages are one centred column of at most 600 px. Each UI story adds e2e + axe + screenshots at 360 and 1280 px.

## Cross-story dependencies

3.1 (completions table, round) -> 3.2 (quiz reuses leave dialog, level track, route) -> 3.3 (XP on quiz completion, `progress`) -> 3.4 (streak, «+1») -> 3.5 (desktop home) -> 3.6 (examiner path).
