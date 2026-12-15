---
title: 'Story 3.2: Take a quiz'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A student can run a flashcard round but cannot take a quiz. Story 3.2 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth) adds `/studiesett/{id}/quiz`: one question at a time, instant right/wrong from the `correct_index` already in the set payload, the evidence card, the leave dialog, and the entry points (set page tile, home «Quiz» button, flashcard end «Ta quizen»). FR-4, FR-12, FR-14, FR-20, FR-23, AD-2, AD-7, AD-12.

**Approach:** Frontend only, in `src/modules/practice/`. No backend change: the completion route stays `round` only, and «Se resultatet» returns to the set page (Story 3.3 adds the POST, scoring, XP and the result). The set loading of the round page is shared with the quiz page through one `PracticeLoader`.

## Boundaries & Constraints

**Always:**
- Delegated decisions: (1) the XP-farming cap is NOT built here, because a quiz gives no XP and stores nothing in 3.2; it is decided in the 3.3 spec, where XP first exists (recorded in `deferred-work.md`). (2) The quiz header has no XP pod (pods arrive with the progress slice in 3.3/3.4; the story's list names only close, counter, track and label). (3) Picks are kept in page state only; nothing is stored. (4) The «Neste spørsmål» button and the options ignore key repeat.
- The frontend never shuffles items or options; every question once, in set order.
- Question `<h2 tabindex="-1">` with a visually hidden «Spørsmål {i} av {n}:» prefix; focus goes there on each new question. After a pick focus stays on the picked option; options get `aria-disabled="true"`. One polite live region in the page from the start.
- Right and wrong are never shown by colour alone (text «Feil – ditt svar», «Riktig svar», «Riktig – ditt svar», plus icons).
- All text Bokmål; question, options, answer, quote carry the set's `lang`. Route added under `/studiesett/*` (already protected).

**Never:** use the OpenRouter key; call the completions route for a quiz; compute score or XP in the browser; store picks.

</frozen-after-approval>

## Code Map

- `frontend/src/modules/practice/{PracticeLoader,RoundView}.tsx` -- shared loading/redirect/not-found/failed; RoundView now uses the loader.
- `frontend/src/modules/practice/{quizState.ts,QuizOption,QuizRound,QuizView}` -- new quiz view; `LevelTrack` gets `marks`.
- `frontend/src/app/studiesett/[id]/quiz/page.tsx` -- route inside `LoggedInShell`.
- `StudySetPage` (tile «Start quiz»), `StudySetCard` («Quiz: {navn}»), `RoundEnd` («Ta quizen»), `ActionTile` (primary tone).
- Tests: Vitest (`quizState`, `QuizRound.dom`, markup tests), e2e `e2e/tests/practice-quiz.spec.ts`.

## Tasks & Acceptance

**Execution:**
- [x] Shared loader and quiz view, track marks, entry points
- [x] Vitest and e2e (keyboard run-through, axe on question and answered states, screenshots 360/1280)
- [x] Docs: README, manual-test-log rows, deferred-work, story notes

**Acceptance Criteria:** the epic's Story 3.2 criteria.

## Implementation Notes

- Built as specified; see `deferred-work.md`, «Decided in Story 3.2 build» for the decisions and the new shared pieces.
- Locked options stay in the Tab order (aria-disabled, not disabled), so Tab goes through them before reaching «Neste spørsmål»; the e2e test tabs until the button has focus.
- The e2e screenshots showed the desktop home row squeezing the name beside two buttons; fixed in `StudySetCard.module.css`.

## Spec Change Log

## Review Triage Log

## Verification

- `docker compose -f compose.test.yml up --build --abort-on-container-failure`
- `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`
