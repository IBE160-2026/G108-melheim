---
title: 'Story 3.6: The examiner path works from start to finish'
type: 'feature'
created: '2026-12-16'
status: 'in-review'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The examiner path (README, test user, quiz, result, XP, streak, delete) is covered only in pieces by earlier stories. Story 3.6 in `.docs/planning-artifacts/epics.md` (its acceptance criteria are the source of truth) asks for e2e tests of UJ-1, UJ-2 and UJ-3 with axe on every screen, a README that has every NFR-1 item that does not need AI mode plus a "Not built" list, and prepared manual checks. NFR-1, NFR-2, NFR-8 to NFR-12, UX-DR58, UX-DR63, UX-DR65, AD-15.

**Approach:** One e2e spec, `e2e/tests/examiner-path.spec.ts`, drives the three journeys through the browser only (no API setup), with fresh users from `newUsername()`. UJ-3 logs in as `testbruker`, takes one quiz and changes no study set. README gets a "Quick path for the examiner", a small test-mode screenshot and a "Not built" table. The person-only checks are rows in the manual test log and an open item in issues.md.

## Boundaries & Constraints

**Always:**
- Delegated decision: the manual checks (clean-machine run, keyboard test, 360 px phone, other browsers, 1 s timing) are prepared as `pending` rows and not filled in; README "Not built" lists NFR-8 Should browsers and NFR-10 Should as not checked.
- Delegated decision: AI mode is Epic 4, so its README items (key setup, AI-mode screenshot) wait for Story 4.1; the "Not built" table says so.
- Delegated decision: UJ-3 adds one completion for `testbruker` (XP, a counted day) and no set changes; it asserts only a pattern for the XP so it does not depend on order.

**Never:** use the OpenRouter key; change or delete the test user's sets.

</frozen-after-approval>

## Code Map

- `e2e/tests/examiner-path.spec.ts` (new), `README.md`, `.docs/images/study-set-phone.png`, `.docs/testing/manual-test-log.md`.

## Tasks & Acceptance

- [x] e2e UJ-1, UJ-2, UJ-3 with axe at 360 and 1280 px on every screen, including dialogs, error states, end screens and not-found; NFR-11 cases (empty form, long name, reload and back, deleted set, unknown address)
- [x] README: quick path, screenshot, "Not built", examiner-path test
- [x] Manual-test rows and issues.md item
- [x] Both test commands pass offline
