# Spine Pair Review — AI Study Buddy

Rubric walker (`bmad-ux/references/validate.md`, passes 1–8), run 2026-12-14 against `DESIGN.md`, `EXPERIENCE.md`, `.memlog.md` (canonical), the PRD (`prd-ai-study-buddy-2026-12-06/prd.md`, updated 2026-12-14) and `mockups/01–16`. Read-only; no spine was changed.

Severity labels follow the caller's scale: **blocker** (a downstream consumer builds the wrong thing, or a Must requirement has no surface), **should-fix** (gap or contradiction that a consumer must guess around), **nit** (polish). Rough mapping to the rubric scale: blocker = critical/high, should-fix = medium, nit = low.

## Overall verdict

The pair is a usable contract. All 63 token references resolve, every colour has a hex value, and the contrast table was re-measured and is correct. All four PRD journeys are present with named protagonists, a climax and a failure path, and all 16 mocks are linked where they apply. The one blocker is a behaviour gap: the spine tells the student they can leave the making screen, but says nothing about what they see if the set then fails (FR-9). The rest are traceability and consistency gaps: accepted decisions still listed as open, PRD terms renamed without a mapping, the paste-text path under-specified, and the rejected concepts not linked as process evidence.

## 1. Flow coverage — adequate

Checked UJ-1 to UJ-4 against PRD 2.3: names verbatim, protagonist named, numbered steps, a **Climax** beat, and a failure or edge path in each. Then checked surface closure (PRD 4.8 screens + spine-added surfaces) against the flows.

### Findings
- **should-fix** Three surfaces have no journey that lands on them: the paste-text mode of Add notes (FR-6, Must), the Delete dialog (FR-29, Must) and the Leave round dialog (spine addition). UJ-2's failure path mentions the leave dialog in one sentence; the other two appear in no flow (EXPERIENCE.md, Key Flows). *Fix:* add a short failure/variant path to UJ-1 (Sara pastes text instead of a PDF; shows the text-mode name rule and limit) and a four-step "Sara deletes an old set" flow covering FR-29 (dialog, focus on Avbryt, Slett, back on home with the set gone).
- **nit** UJ-3 is an examiner on a laptop but points to phone mocks, and step 2 cites [04] which shows three sets while the test user has one (EXPERIENCE.md, UJ-3 steps 1–2). *Fix:* say "phone mock shown; desktop is one centred column" and "04 shows a fuller list than the test user has".

## 2. Token completeness — strong

Extracted every frontmatter token and every `{path}` reference (55 in DESIGN.md, 8 in EXPERIENCE.md): none unresolved. All colours are hex (scrim as 8-digit hex). Recomputed every pair in the Colors contrast table with the WCAG 2.1 formula; all stated ratios are correct. Dark only, so no light/dark pairs needed.

### Findings
- **should-fix** Focus-ring gap is defined two ways: `spacing.focus-ring-gap: 4px` (used in EXPERIENCE.md Accessibility Floor and in DESIGN.md quiz-option Focus row) but `components.field-focus.ring: '3px {colors.focus}, 3px gap'` (DESIGN.md frontmatter). *Fix:* change the field-focus ring to `{spacing.focus-ring-width} {colors.focus}, {spacing.focus-ring-gap} gap`, which also gives the unused `focus-ring-width` token a user.
- **should-fix** The contrast table omits the edges that actually carry control boundaries: `slate` on `bg` is 2.67:1 and on `panel` 2.29:1 (secondary buttons, quiz options), and `line` on `panel` is 1.73:1 (utility buttons, "Bytt" inside the PDF field). Meanwhile Do's and Don'ts says "Don't use `line` as the only edge of a control", yet `button-utility` and `button-quiet` tokens use `2px solid {colors.line}` as their only edge (DESIGN.md Colors table; frontmatter `button-utility`, `button-quiet`; Do's and Don'ts last-but-one row). *Fix:* either state the rule as "text-labelled controls may use `line`/`slate`; icon-only controls (close ✕, eye) need a 3:1 edge or a 3:1 icon", add the slate/line-on-panel rows to the table, or move utility borders to `field-border`. Hand the detail to the accessibility lens.
- **nit** Prose says "Main buttons are 52–56 px tall" but the only token is `button-height: 56px` (DESIGN.md Layout & Spacing). *Fix:* say 56 px, or add a token for the 52 px tab track/desktop row buttons.

## 3. Component coverage — adequate

Listed every component named in either spine and checked for a DESIGN.md Components entry (visual) and an EXPERIENCE.md Component Patterns row (behaviour). 19 of 24 have both.

### Findings
- **should-fix** **Text area** for "Lim inn tekst" (FR-6, Must) has no visual spec and no behaviour row: height, whether a word counter is shown (the limit is 15 000 words), what the limits line says in text mode, and how the name hint changes (FR-7: first five words instead of the file name). No mock shows the text tab (DESIGN.md Components "Field + error"; EXPERIENCE.md Component Patterns "Segmented tabs"/"Field + error"). *Fix:* add a `text-area` component token and a Component Patterns row; add the text-mode limits line and name hint to Voice and Tone.
- **should-fix** Four components exist in one spine only: password show/hide toggle (DESIGN.md Field; no behaviour: does it set `aria-pressed`, keep focus, reset on submit?), desktop top bar (DESIGN.md Layout & Spacing; no component entry), desktop "how to check a card" dashed strip (EXPERIENCE.md Responsive; no visual spec), and the inline "lost connection" message (EXPERIENCE.md Voice and Tone/State Patterns; no visual spec). *Fix:* one DESIGN.md line and one Component Patterns row each.
- **nit** Name drift: DESIGN.md "Making a study set" vs EXPERIENCE.md "Making progress bar"; DESIGN.md "Pressable button" + `button-utility` vs EXPERIENCE.md "Utility controls". *Fix:* use the same heading in both files.

## 4. State coverage — adequate

Walked every IA row in EXPERIENCE.md against empty, loading, submitting, error, offline, session-ended and permission states.

### Findings
- **blocker** **Failure after leaving the making screen has no surface.** The spine tells the student "Du kan gå fra siden" and the making state "Failed (no items at all)" only covers a student who is still on the page ("Back to add notes with the message"). If the student has gone home, the set never appears, home shows no in-progress row ([ASSUMPTION] in State Patterns "Home | A set is being made"), and the FR-9 message ("what is wrong and what to do") is never shown. The student may also upload again, thinking nothing happened. This changes the data model (a failed attempt must be remembered somewhere), so architecture needs the answer (EXPERIENCE.md State Patterns rows "Making | Failed", "Making | Left or reloaded", "Home | A set is being made"; Voice and Tone "Making, leave note"). *Fix:* decide one behaviour and log it in the memlog, for example: home shows a one-line notice "«{navn}» ble ikke laget: … Ingenting er lagret." until dismissed or until the next upload; or home shows a calm "Lager «{navn}» …" row that turns into that notice. Ask the user; do not invent.
- **should-fix** Direct visit to `/studiesett/{id}` (or `/kort`, `/quiz`) for a set that is still being made is not covered. *Fix:* one State Patterns row: redirect to `/lager/{id}`.
- **nit** Uncovered small states: logged-in visit to `/logg-inn` or `/registrer` (redirect home?); submit with empty username/password on log in (which message?); feedback after a successful delete (does home say "Studiesettet er slettet", and where does focus land?); the making screen after the counter passes 1:30 or after a fallback, while the text still says "KI-en lager kort …". *Fix:* one row each in State Patterns.

## 5. Visual reference coverage — adequate

All 16 files in `mockups/` are linked inline at the relevant IA row, component and flow step, and each link names what it shows. Spines-win is stated once per file. `imports/` is empty. `.working/` (concepts A, B, C, `concept-brief.md`, `concepts.html`) is tracked in git but not linked.

### Findings
- **should-fix** The design-process evidence is not linked. Inspiration & Anti-patterns says "Their SVGs stay in `.working/`" but links neither `concepts.html`, `concept-brief.md` nor the concept READMEs, and nothing links `.memlog.md`. Dot-folders are easy to miss on GitHub, and the examiner guide (criterion 4, "spor av designarbeid"; criterion 1, decisions) looks for exactly this (EXPERIENCE.md Inspiration & Anti-patterns; DESIGN.md intro quote). *Fix:* add one "Process" line in each spine's intro linking `.working/concepts.html`, `.working/concept-brief.md` and `.memlog.md`, with the date and the user's pick ("B chosen 2026-12-14; A and C rejected").
- **should-fix** Mock-only copy with no spine source. Because spines win, these strings have no source of truth: the FR-7 name hint "Tomt navn? Da bruker vi filnavnet." and the limits line "PDF med tekst, maks 30 sider og 10 MB." ([05]), "Neste kommer når du har sett svaret." ([10]), the "Slik sjekker du et kort" body ([08]), "Du blir logget inn med en gang." ([02]), "Ingen e-post. Bare brukernavn og passord." ([01], reversed word order in [02]), and the desktop strings "XP totalt. 10 XP per riktig quizsvar.", "3 studiesett. Nyeste først." and the dashed-strip text ([16]). *Fix:* lift them into Voice and Tone "Other screens and messages" (the name hint and limits line matter most, since they carry FR-5/6/7).
- **nit** Known mock gap: [05]/[06] show a privacy notice without "utenfor EØS", the abuse-retention caveat and the other-people/rights sentence that FR-8 requires. The spine flags it (Open Questions 2), but an examiner who looks at the mock may read it as FR-8 unmet. *Fix:* update the SVG text (about three more lines).
- **nit** Navigation rule "Every inner page has a back link 'Hjem' at the top left" does not match [07] (no back link; "Gå til hjem" button) or the end screens [12]/[15] (no back link; "Til hjem" button) (EXPERIENCE.md Information Architecture, Navigation). *Fix:* name the exceptions.

## 6. Bloat & overspecification — adequate

### Findings
- **nit** Hex values and radii are written twice: in frontmatter and again in the DESIGN.md Colors and Shapes tables. Two copies can drift. *Fix:* keep the Role/Not-used-for columns and drop the Hex/Value column, or say "frontmatter wins".
- **nit** Breakpoints and the tablet [ASSUMPTION] appear in both DESIGN.md Layout & Spacing and EXPERIENCE.md Responsive & Platform. *Fix:* keep widths in DESIGN.md and only behaviour in EXPERIENCE.md, with a cross-link.
- No other bloat: the long Voice and Tone tables are the UX deliverable the PRD asks for (FR-14 "exact Norwegian wording is decided in the UX step").

## 7. Inheritance discipline — thin

### Findings
- **should-fix** **Open Questions contradict the memlog.** The memlog records that the user accepted the distiller's assumptions "as is" (Norwegian microcopy, routes, 80-char name limit, leave-round dialog, end-screen reload, unfinished sets hidden, field border). EXPERIENCE.md Open Questions 1, 3, 5, 6 and 7 still ask the user to "confirm or drop". The memlog wins, so downstream readers get the wrong status. *Fix:* move these to a short "Decided in UX (2026-12-14, accepted as assumptions)" list; keep only genuinely open items (copy read-through, `lang` on item text, mock privacy text).
- **should-fix** **PRD glossary terms are renamed without a mapping.** The spines introduce "checkpoint"/"Dagens sjekkpunkt" (PRD: counting day / "whether today is a counting day"), "rekke" (streak), "evidence card" (reference), "level track" (progress), "kort" as the item count on home and the study set page (PRD: items). A story writer reading FR-26 will not find "checkpoint" in the PRD (EXPERIENCE.md IA "HUD", Component Patterns; DESIGN.md Components). *Fix:* add a five-line "Terms" table at the top of EXPERIENCE.md: spine term → PRD glossary term → UI word.
- **should-fix** **Spine additions to scope are not traced back to the PRD.** The 80-character name limit (a new validation rule under NFR-11), the leave-round dialog and the end-screen reload behaviour are new requirements. Only the flame strip was added to the PRD change log. Project rules say a deviation updates the source document with a reason (EXPERIENCE.md Voice and Tone "Name too long", IA "Leave round dialog", State Patterns "Reload on the end screen"). *Fix:* add the 80-char limit to NFR-11 and the leave dialog to FR-21/FR-23 (or list all three in PRD section 9 as "UX additions, 2026-12-14").
- **should-fix** AI-mode "fewer items" copy states one reason as fact: "hadde sitater vi ikke fant i notatene". The checker also removes items for duplicate questions and bad options (FR-17), so the copy can be false (EXPERIENCE.md Voice and Tone "Fewer items"). *Fix:* "De andre forslagene fra KI-en besto ikke kontrollen vår, for eksempel fordi sitatet ikke sto i notatene."
- **nit** `sources:` differ: DESIGN.md lists PRD + brief, EXPERIENCE.md lists only the PRD. Both paths resolve. *Fix:* list the same sources in both.
- **nit** Sample label: spine "Laget uten KI – eksempelnotater." vs mocks [04]/[16] without the full stop. Spine wins; just make them agree.
- Verified clean: UJ names verbatim; all memlog decisions present (concept B, dark only, flame strip and its PRD Should, light motion, no sound, self-hosted fonts, rejected keys 1–3 / end-screen label / "ca. N min", field border); EXPERIENCE.md token references all resolve to DESIGN.md tokens.

## 8. Shape fit — strong

DESIGN.md sections are in canonical order (Brand & Style → Colors → Typography → Layout & Spacing → Elevation & Depth → Shapes → Components → Do's and Don'ts). EXPERIENCE.md has all required defaults; Inspiration & Anti-patterns and Responsive & Platform are triggered and present; the invented Motion section earns its place (user decision in the memlog).

### Findings
- **nit** Both files still say `status: draft`. Expected before Finalize; set `final` after the fixes.

## Assessment angle (examiner guide, criteria 1, 3 and 4)

- Strong: FR/NFR IDs are cited inline throughout, the memlog quotes the user's prompt and pick verbatim, three concepts and the rejected options are kept, the accepted/rejected list is explicit, and contrast is measured rather than claimed.
- Looks generated-and-unused or untraceable unless fixed: the stale Open Questions (reads as an unreviewed AI draft), the unlinked `.working/` and memlog, mock strings with no spine source, and spine-made requirements that never reached the PRD. A one-table **Requirement coverage** index in EXPERIENCE.md (FR/NFR id → screen/section; about 25 rows, IDs only, no restated text) would make "requirement → spec" checkable in one glance and set up "spec → story" for the epics step.

## Mechanical notes

- Token references: 55 (DESIGN.md) + 8 (EXPERIENCE.md), 0 unresolved. Defined but unreferenced: `spacing.focus-ring-width`, `typography.page-title-desktop` (named in prose only), scale steps `spacing.1–12` (named as numbers in prose).
- Contrast: all 15 table rows recomputed; all match to one decimal.
- Mocks: field borders in [01], [02], [05], [06] are `#8B96A3` as the memlog says; inner-page HUD shows three pods (XP, streak, flag) in [05]; no generation label on [12] or [15]; streak copy in [04]/[16] matches Voice and Tone.
- No Mermaid in either file.
- Severity counts: blocker 1 · should-fix 12 · nit 11.
