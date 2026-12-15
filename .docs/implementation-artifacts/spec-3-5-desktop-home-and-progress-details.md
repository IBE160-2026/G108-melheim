---
title: 'Story 3.5: Desktop home and progress details'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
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

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
