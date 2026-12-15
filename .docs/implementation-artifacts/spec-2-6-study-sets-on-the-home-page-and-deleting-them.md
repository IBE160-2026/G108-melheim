---
title: 'Story 2.6: Study sets on the home page, and deleting them'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Home shows only the empty state and a set cannot be removed. Story 2.6 in `.docs/planning-artifacts/epics.md` (acceptance criteria are the source of truth) adds the list of ready sets, the study set card, and deleting with a confirm dialog (FR-4, FR-28, FR-29).

**Approach:** `GET /api/study-sets` (ready sets, newest first, `item_count` counted) and `DELETE /api/study-sets/{id}` (204; items and note pages go by `ON DELETE CASCADE`). Frontend: `HomeLoader` fetches, `HomeView` shows cards or the empty state, `DeleteSetControl` on the set page opens the shared `ConfirmDialog` (native `<dialog>`), and the deleted name travels to home in `sessionStorage`.

## Boundaries & Constraints

**Always:**
- Delegated decisions: no visible failed state or retry for a set whose job failed (it stays `making`, is not listed, and startup recovery finishes it; the AI-mode fallback in Story 4.1 is where a failure state belongs). No `next` parameter after log-in: no story or UX document asks for it, so it stays out. «Slett» on a set already deleted elsewhere is treated as done (home with the notice).
- Routes use owner-scoped repo functions only; status must be `ready` (409 `set_not_ready`).
- The «Kort» and «Quiz» buttons, XP numbers in the dialog and the HUD belong to Stories 3.x.

**Never:** call a job-only repo function from a route; show another student's set.

</frozen-after-approval>

## Tasks & Acceptance

- [x] backend: `list_ready`, `delete_set`, routes, openapi and `schema.d.ts` regenerated; pytest (order, `making` not listed, delete removes set, notes and items, two students, second delete, 409)
- [x] frontend: card, home view and loader, delete control, `ConfirmDialog`, `SecondaryButton`, `DangerButton`; Vitest (meta line incl. 00:30 Oslo, dialog markup and focus start/return, deleted name read once)
- [x] e2e: list, delete flow with keyboard, double click, Esc and Avbryt, error in dialog, axe and screenshots at 360/1280 px
- [x] docs: manual test row, deferred-work decisions

**Acceptance Criteria:** as in the epics file, Story 2.6.

## Spec Change Log

- 2026-12-15: dialog keeps Tab inside itself with a small key handler (Chromium lets Tab leave a native modal dialog for the browser UI).
- 2026-12-15: home keeps its `<h1>Hjem</h1>` while loading, so focus after «Prøv igjen» in the shell has a target.
- 2026-12-15: the list heading is always «Studiesettene dine»; the «· {n} studiesett. Nyeste først.» part shows on desktop only (as in the story), so a phone gets the shorter heading.

## Code review (bmad-code-review, 4 parallel reviewers)

Fixed: (1) «Avbryt» closed the dialog while «Slett» was running, so a set could be deleted after «Avbryt»; (2) the DELETE did not repeat `status = ready` in the statement (check then delete); (3) one ready row with NULL `cause` would make the whole list a 500; (4) the Tab trap missed focus on the dialog itself; (5) 401 on delete showed an error flash during the redirect; (6) «de 1 kortene» grammar; (7) `onDeleted` default hid wiring mistakes; (8) double import and a trailing space in the class name; (9) no test for a failed list load, and the double-click test could not fail (now counts DELETE requests); new tests for the first six.

Deferred (not fixed, with reasons): a set stuck in `making` cannot be deleted (decided above, Story 4.1); no pagination on the list (demo scale); stale «er slettet» notice if navigation fails (rare); a guard for another open `<dialog>` (only one dialog type exists); Esc-while-busy covered by the new e2e only.
