# Review: epics.md, coverage lens

Date: 2026-12-14. Read-only review of `.docs/planning-artifacts/epics.md` against the PRD (`prd.md`, with addendum section 1.1–1.3 for the numbers), `DESIGN.md` and `EXPERIENCE.md`.

What was checked:

1. Every testable clause of FR-1 to FR-29 against the story ACs.
2. NFR-1 to NFR-12 against the ACs.
3. Every UX-DR named in a **Requirements:** line against that story's ACs.
4. Every number and Norwegian text quoted in the ACs against the sources.

Result in brief:

- Every FR, NFR and UX-DR is named in at least one story.
- The FR-27 streak cases, FR-9 error cases, FR-17 broken answers, FR-1 rules, NFR-3 test list and NFR-4 sample files are covered in full.
- All quoted Bokmål copy matches EXPERIENCE.md word for word. So do the PRD and addendum numbers (30 pages, 10 MB, 15,000 words, 80 characters, 40 words, 90 s, 30 days, 10 s, about USD 4 / 50 NOK, 5.5 % / USD 0.80, 30 items / 80 %).

The findings below are gaps where a clause or UX-DR is not reflected in an AC, or where an AC contradicts a source.

| ID | Severity | Story | Finding | Suggested fix |
|---|---|---|---|---|
| C1 | should-fix | 3.2 | FR-12 and UX-DR62 say that the question, the **options**, the answer and the quote carry the set's `lang`. Story 3.1 does this for the flashcard. Story 3.2 never says the quiz question or options get `lang`, and UX-DR62 and FR-12 are missing from its Requirements line. Nynorsk or English options would be read with a Bokmål voice (WCAG 3.1.2). | Add an AC to 3.2: "the question and the three options carry the set's `lang` (`nb`/`nn`/`en`)". Add FR-12 and UX-DR62 to the Requirements line, and a Vitest check. |
| C2 | should-fix | 2.3 | The AC says a "reload during the request" returns the same `202 {id}`. But UX-DR40 and AD-5 make a **new** `Idempotency-Key` on every page load. After a reload the form has a new key, so pressing again makes a second set. FR-15 and UX-DR55 («can never make two sets, even after reload») are claimed but not delivered. | Either keep the key in `sessionStorage` until the set is created, and say so in the AC, or narrow the AC to "double click / resubmit from the same page load". State which reload case FR-15 means (the wait on `/lager/{id}`). |
| C3 | should-fix | 3.3 | UX-DR30 (lost-connection message) is used only in 3.1, for the round's completion `POST`. The quiz's single completion `POST` («Se resultatet») has no AC for a network failure, and UX-DR30 is not in 3.3's Requirements line. This is the step where a student could lose a whole quiz. | Add to 3.3: if the completion `POST` fails, the UX-DR30 message and «Prøv igjen» appear under «Se resultatet». The retry reuses the same `attempt_id`, and the answers stay on screen. Add UX-DR30. |
| C4 | should-fix | 3.2 | AC: "When the student presses ✕, reloads or goes back, Then the leave dialog reads …". UX-DR50 shows the dialog only for the close ✕. UX-DR51 says reload and back just restart at question 1, and a native `<dialog>` cannot catch a reload or back. As written, this AC cannot be built. | Split it: ✕ opens the leave dialog with the quiz copy; reload or back saves nothing and restarts at question 1 (UX-DR51). |
| C5 | should-fix | 4.2 | 4.2 maps "a 400/404-style error such as no provider meets your privacy settings" to `ai_refused`. The AD-9 table in ARCHITECTURE-SPINE.md lists only 401 and 402 for `ai_refused`, and other 4xx codes (400, 403, 413) have no cause. Under CLAUDE.md, a deviation from the architecture must update the document. | Update AD-9 (and the epics inventory line) with the 4xx mapping and its reason, or change 4.2 to match AD-9. Also say which cause any other 4xx gets. |
| C6 | should-fix | 1.1, 1.4, 2.x, 3.x | UX-DR7 is listed only in 1.1, and no AC reflects these sizes: tablet column max 640 px; desktop content 1200 px; inner pages max 640 px; flashcard and quiz pages max 600 px; home list 792 px. UX-DR14's desktop row buttons (130 × 48 px) are also missing. Only "reflow at 320 px" and the 360 px HUD column (3.4) are stated. | Add a layout AC to 1.4 (the shared page shell: breakpoints, 640 px column, 1200 px content) and to 3.1 and 3.2 (600 px max). Add the 130 × 48 px row buttons to 2.6. |
| C7 | should-fix | 3.4 | The «+1» streak badge shows "only when the streak went up with this completion" (UX-DR32). `CompletionResult` / `Progress` (AD-12) has no field for this. The quiz page shows only the XP pod, so it does not have the earlier streak either. AD-2 says the frontend shows only numbers the API returned. No AC says how the frontend knows the streak went up. | Add a server field (for example `streak_increased: bool` or `streak_before`) to `CompletionResult` in 3.4 and the architecture. Or state that the frontend compares with the `Progress` it fetched at round start, and test it. |
| C8 | should-fix | 1.2, 2.3, 3.3 | The epics add new user-facing copy that is not in EXPERIENCE.md: `password_too_long` «Passordet er for langt. Bruk høyst 72 tegn. Æ, ø og å teller som to.», `invalid_input` «Noe er ikke fylt ut riktig. …», `set_not_ready` «Studiesettet er ikke klart ennå. …» and `answers_mismatch` «Vi fikk ikke med alle svarene dine. …». EXPERIENCE.md is the copy source (UX-DR41: errors.ts holds "EXPERIENCE.md texts"). Its Open Question 1, a Norwegian read-through "before the stories are written", is not recorded as done. | Add the four texts to EXPERIENCE.md, Voice and Tone, with a change note. Record whether the read-through happened, or move it to an open item before Story 1.2. |
| C9 | should-fix | 2.1, 2.4, 3.5 | Three Should clauses have no AC, and the README "not built" list in 3.5 does not name them: FR-19 Should (spread items across pages round-robin; test mode on PDFs splitting sentences per page); NFR-8 Should (Chrome, Safari, Firefox and Edge, desktop and phone); NFR-10 "other pages respond within 1 s". NFR-1 and PRD 6.1 require every Should not built to be listed in the README with a reason. | Add the round-robin spread to 2.4 (with a golden-file check), and a browser check and a 1 s spot check to 3.5. Or have 3.5 (and 4.3, after Epic 4) name each unbuilt Should in the README list. |
| C10 | should-fix | 3.4 | Desktop HUD copy (UX-DR39) is given only for "not reached". Desktop copy for reached, for streak 0 and for the empty home is undefined in both the AC and EXPERIENCE.md, so the builder would have to write new copy. | Fill these in EXPERIENCE.md and quote them in 3.4, or state that the desktop column reuses the UX-DR11 phone lines in those states. |
| C11 | nit | 3.3 | "When the student presses «Ta quizen igjen» **or reloads**, Then a retake starts …" contradicts the next line ("reloading `?fullfort=1` opens the study set page"). | Remove "or reloads" from the When line. |
| C12 | nit | 4.1 | "When the student is on add notes **or the making screen**, Then the privacy notice reads …". The making screen has no privacy notice (UX-DR43); it has only the mode text. | Split it into "add notes: privacy notice …" and "making screen: mode text …". |
| C13 | nit | 2.1 | Two FR clauses are not in the test list. The empty-name default (first five words of pasted text, FR-7) is not tested; 2.4 tests only the file-name default. The test-mode privacy notice (FR-8) has no Vitest check; 4.1 tests only the AI notice. | Add both to 2.1's test AC. |
| C14 | nit | 3.2 | UX-DR24 (level track) is not in 3.2's Requirements line, and the quiz node states are missing: answered nodes 18 px with a `mint` check or a `rose` X. The AC says only "the level track". | Add UX-DR24 and the answered-node states to 3.2. |
| C15 | nit | 2.6 | UX-DR29 is only partly reflected. The dialog's `aria-labelledby` → title, `aria-describedby` → body, max 440 px and "never two dialogs at once" are not in the AC. | Add them to the dialog AC in 2.6 (the shared component). |
| C16 | nit | 1.1 | UX-DR64 is listed but only name-dropped. The AC defines the tokens, but not the control-edge rules: fields use `field-border`, never `line`/`slate`; `faint` is never text on `panel-raised`; icon-only controls use an `ink`/`muted` icon. axe will not catch these usage rules. | Add them to the 1.2 field and button AC, where they are first used. |
| C17 | nit | 2.1, 2.3, 3.1–3.4 | These stories test FR-4 (the two-student fixture) or give "not found" for another student's set, but FR-4 is not in their Requirements line. That breaks the requirement → story → test chain the examiner checks. | Add FR-4 to those Requirements lines. |
| C18 | nit | Inventory, 2.1 | The inventory's AD-9 bullet still gives the label map path as `modules/study_sets/labels.ts`. The spine now says `components/ui/generation-label/labels.ts`. Story 2.1 says the spine "is updated", but it already is. | Fix the inventory path, and have 2.1 cite the current path. |
| C19 | nit | 4.2 | A 429 or 5xx after the retry gets cause `timeout` and the label «KI-tjenesten svarte ikke i tide.». For a rate limit, that states a cause the site does not know (UX-DR54). This is inherited from AD-9. | Accept it and note the reason in AD-9, or soften the `timeout` line 2 so it fits both cases. |
| C20 | nit | 1.1, 4.1, 4.2 | Some NFR-2 clauses have no AC: the README shows what a key looks like; README images and sample files are kept small. `OPENROUTER_BACKUP_MODEL` (4.2) is never added to `.env.example`; 4.1 adds only `OPENROUTER_MODEL`. | Add `OPENROUTER_BACKUP_MODEL` (empty) to `.env.example` in 4.2. Add the key-format example and the size note to the README ACs (4.3 / 3.5). |
| C21 | nit | 2.2, 2.7 | UJ-3's edge case (a two-page sample PDF gives a set with the fewer-items notice) has no sample file or AC. The 2.5 "too-short" file gives the `no_items` error instead. No AC says that the fallback causes and `sample` use the test-mode fewer-items text (EXPERIENCE.md, "incl. fallback and sample notes"). | Add a short sample PDF that gives 1–9 items, with a test of the notice. State the cause → notice rule in 2.1 or 4.2. |
| C22 | nit | 2.1 | UX-DR34's study set page `<title>` «{navn} – AI Study Buddy» is in no AC. 1.1 sets only the generic «{skjermnavn} – AI Study Buddy». | Add it to 2.1 (and to round and quiz pages in 3.1 and 3.2). |
| C23 | nit | 3.4 | The «+1» badge pops "150 ms after the XP tile". The flashcard end screen has no XP tile (UX-DR47, UX-DR56: "static confetti + «+1» pop only"). | Say that on the round end screen the «+1» pops on its own. |

## Resolution (2026-12-14)

Applied to `epics.md` after the user approved fixing all blockers and should-fix findings and the quick nits. Stories were split and renumbered (21 stories): old 1.2–1.4 are now 1.3–1.5, old 3.4 is split into 3.4 and 3.5, old 3.5 is now 3.6.

- C1: fixed. 3.2 adds `lang` on question, options, answer and quote, FR-12 and UX-DR62 in Requirements, and a Vitest check.
- C2: fixed. The `Idempotency-Key` is made once per submission and kept in `sessionStorage` until the set is created (2.3; spine AD-5 updated in parallel).
- C3: fixed. 3.3 adds the lost-connection message on «Se resultatet», answers kept, retry with the same `attempt_id`; UX-DR30 in Requirements.
- C4: fixed. 3.2 (and 3.1) split: ✕ opens the dialog; reload or back just leave, with no dialog (UX-DR51).
- C5: fixed. 4.2 maps 401, 402 and any other 4xx except 408/429 to `ai_refused`; AD-8/AD-9 updated in parallel by the architecture update.
- C6: fixed. UX-DR7 widths in 1.5 (shared page shell), 600 px in 3.1 and 3.2, two-column widths in 3.5, 130 × 48 px row buttons in 2.6.
- C7: fixed. `CompletionResult.first_today` drives the «+1» badge (3.1, 3.4).
- C8: fixed. Texts kept word for word in `epics.md`; the four texts are added to EXPERIENCE.md by the parallel UX update. The Norwegian read-through (EXPERIENCE Open Question 1) is left to the user.
- C9: fixed. FR-19 Should round-robin spread in 2.2 with golden check in 2.7; NFR-8 Should browsers and NFR-10 1 s spot checks in 3.6, with a README "Not built" list for anything not met.
- C10: fixed. 3.5 says the desktop column reuses the phone HUD lines for reached, streak 0 and empty home.
- C11: fixed. "or reloads" removed from 3.3.
- C12: fixed. 4.1 splits the add-notes privacy notice from the making-screen mode text.
- C13: fixed. 2.1 tests the first-five-words default and the test-mode privacy notice.
- C14: fixed. UX-DR24 and the answered-node states added to 3.2.
- C15: fixed. 2.6 dialog AC adds `aria-labelledby`, `aria-describedby`, max 440 px and never two dialogs.
- C16: fixed. UX-DR64 control-edge rules added to 1.3 (sign-up components).
- C17: fixed. FR-4 added to the Requirements lines of 2.1, 2.3 and 3.1–3.5.
- C18: fixed. Inventory path is now `components/ui/generation-label/labels.ts`; 2.1 names it.
- C19: skipped. After one retry a 429 or 5xx means the service gave no usable answer in time within the 90 s budget, so the `timeout` label is accepted; changing the copy belongs in EXPERIENCE.md, which this step does not edit.
- C20: fixed. `OPENROUTER_BACKUP_MODEL` in `.env.example` (4.2); README key-format example (4.3) and small images/sample files (3.6).
- C21: fixed. Short sample PDF `nb-kort.pdf` with 1–9 items and the notice (2.4); cause → fewer-items text rule in 2.1.
- C22: fixed. Set page title in 2.1; round and quiz titles in 3.1 and 3.2.
- C23: fixed. 3.4 says the «+1» pops on its own on the round end screen.

Fixed 22, skipped 1.
