---
title: 'Story 3.5: Desktop home and progress details'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_commit: '0c0bf04'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Home is one column on desktop, inner pages show no HUD, and the delete dialog names no numbers. Story 3.5 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth) adds the two-column desktop home (360 px `<aside>` + list), the seven-day flame strip, shared HUD pods on add notes, making, study set, round (streak pod) and quiz (XP pod), and the XP and streak numbers in the delete dialog. FR-4, FR-28, FR-29, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR7, UX-DR12, UX-DR15, AD-2.

**Approach:** Frontend only; `GET /api/progress` already has everything. `HudPanel` becomes one `<aside>` whose desktop parts (long checkpoint copy, strip) are switched by CSS at 1024 px. `components/ui/HudPods` is the shared pod component. `PageFrame`/`LoggedInShell` get a `wide` prop for home.

## Boundaries & Constraints

**Always:**
- Delegated decision: the HUD is one `<aside aria-label="Din fremgang">` on every width (role `complementary`, was `region` in 3.4); desktop-only content is hidden by CSS (`display: none`, so also out of the accessibility tree).
- Delegated decision: the first-step line stays judged from `Progress` alone (accepted in 3.4; an old round-only student who deleted every set can see it again, rare, no new API field).
- Delegated decision: pods load their own numbers once at the start of the page (`useProgress`); a failed call shows no pods. Round and quiz own their load, so a retake refreshes it.
- Delegated decision: the notes.spec long-wait flake is fixed by a regex wait text (`2:05` to `2:19`), since the wait counts from a `created_at` made before the clock install.

**Never:** use the OpenRouter key; compute XP or a streak in the browser; show pods on end screens or logged-out pages.

</frozen-after-approval>

## Code Map

- `frontend/src/modules/progress/{HudPanel,hudText}`, `components/ui/HudPods`, `components/ui/PageFrame` (`wide`), `modules/identity/LoggedInShell`.
- `frontend/src/modules/study_sets/{HomeView,StudySetCard,StudySetPage,StudySetView,MakingScreen,MakingView,DeleteSetControl}`, `notes/AddNotesView`, `practice/{FlashcardRound,QuizRound}`.
- Tests: `frontend/src/modules/progress/desktop.test.tsx`, `e2e/tests/progress-desktop.spec.ts`; backend delete and two-student tests already exist (`test_progress_streak.py`, `test_progress.py`).

## Tasks & Acceptance

- [x] Desktop home columns, HUD aside, desktop copy, flame strip, card row redo
- [x] HudPods on add notes, making, study set, round, quiz; numbers in the delete dialog
- [x] Vitest, e2e + axe + screenshots `3-5-*` at 360, 800, 1024, 1280, 1440
- [x] Docs and manual-test rows

## Review Triage Log

Four parallel reviewers (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor).

| Finding | Verdict | Handling |
|---|---|---|
| Phone status line lost its `.status` typography when the long desktop copy exists | real bug | Fixed: the line keeps `status` and adds `phoneOnly` |
| Strip key built from label+text; a bad or missing weekday would print «undefined» | low | Fixed: index key and `?? ""` guards in `stripDays` |
| `.main:only-child` full-width fallback breaks if a sibling is added | low | Fixed: explicit `mainFull` class when there is no HUD |
| Making page pods wired through `MakingView` had no test | medium | Fixed: e2e test with a mocked «making» status |
| `daysText` in `HudPods` duplicates `streakText` | low | Kept: `ui` must not import from a module; comment now says so |
| `aside` nested in `main` could fail axe | false | axe passes at all widths in e2e |
| Pods read before the page heading | low | Kept: logged in deferred-work |
| No Vitest for round and quiz pods, end screens and 200 % zoom | low | Kept: e2e covers the pods and end screens; zoom is a manual row |
| Exact pixel widths in e2e (360, 792, 48, 130) | low | Kept: they are the AC numbers; a token change should fail them |
| Long-wait fix is tolerant, not fully deterministic | low | Kept: the regex covers 14 s of drift; logged |
| Inconsistent server data (streak above 0, no counted day) | false | Server derives both from the same rows |

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
