# Validation Report — AI Study Buddy

- **DESIGN.md:** `.docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md`
- **EXPERIENCE.md:** `.docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/EXPERIENCE.md`
- **Run at:** 2026-12-14T15:21

## Overall verdict

The pair is a usable contract. All 63 token references resolve, every colour has a hex value, and the contrast table was re-measured and is correct. All four PRD journeys are present with named protagonists, a climax and a failure path, and all 16 mocks are linked where they apply. The one rubric blocker is a behaviour gap: the spine tells the student they can leave the making screen, but says nothing about what they see if the set then fails (FR-9). The rest are traceability and consistency gaps: accepted decisions still listed as open, PRD terms renamed without a mapping, the paste-text path under-specified, and the rejected concepts not linked as process evidence.

The accessibility lens confirms the colour work and the core patterns (native dialogs, aria-disabled quiz lock, reduced motion), but adds a second blocker: the flashcard front mixes a heading and a button, so Space does not turn the card for a keyboard user and UJ-1 fails NFR-9. Its should-fix list is mostly about saying more: focus after swaps, one announcement channel, the making-screen animation, field and dialog names, reflow and min-heights. Together: 2 critical, 27 medium, 28 low.

## Category verdicts

- Flow coverage — adequate
- Token completeness — strong
- Component coverage — adequate
- State coverage — adequate
- Visual reference coverage — adequate
- Bloat & overspecification — adequate
- Inheritance discipline — thin
- Shape fit — strong

## Findings by severity

### Critical (2)

**R9 [Rubric: State coverage]** — Failure after leaving the making screen has no surface (§ EXPERIENCE.md State Patterns 'Making | Failed', 'Making | Left or reloaded', 'Home | A set is being made')  
The spine says 'Du kan gå fra siden', but 'Failed (no items at all)' only covers a student still on the page. A student who went home never sees the FR-9 message, the set never appears, and they may upload again. This changes the data model, so architecture needs the answer.  
Fix: Decide one behaviour and log it in the memlog.

**B1 [Accessibility]** — Flashcard front: heading inside a button breaks Space and the accessible name (§ EXPERIENCE.md Component Patterns 'Flashcard', Accessibility Floor; DESIGN.md 'Flashcard'; mock 10)  
The front is 'one big button', yet focus moves to 'the question heading', which sits inside it. That is invalid HTML, the heading role is lost, and Space on a focused heading scrolls instead of turning the card, so UJ-1 fails NFR-9. The button name would also run set name, number, question and hint together.  
Fix: Focus the front button itself on a new card; name = the question, 'Snu kortet' as description; hint and key chip aria-hidden; nothing focusable inside.

### High (0)

### Medium (27)

**R1 [Rubric: Flow coverage]** — Three surfaces have no journey that lands on them (§ EXPERIENCE.md, Key Flows)  
The paste-text mode of add notes (FR-6, Must), the delete dialog (FR-29, Must) and the leave round dialog (spine addition) appear in no flow, apart from one sentence about the leave dialog in UJ-2.  
Fix: Add a variant path to UJ-1 (Sara pastes text instead of a PDF) and a short delete flow covering FR-29 (dialog, focus on Avbryt, Slett, back on home with the set gone).

**R3 [Rubric: Token completeness]** — Focus-ring gap is defined two ways (§ DESIGN.md frontmatter components.field-focus.ring vs spacing.focus-ring-gap)  
spacing.focus-ring-gap is 4px, but field-focus.ring says '3px {colors.focus}, 3px gap'. spacing.focus-ring-width has no user.  
Fix: Write the ring as '{spacing.focus-ring-width} {colors.focus}, {spacing.focus-ring-gap} gap'.

**R4 [Rubric: Token completeness]** — Contrast table omits the edges that carry control boundaries (§ DESIGN.md Colors table; button-utility, button-quiet; Do's and Don'ts)  
slate on bg is 2.67:1 and on panel 2.29:1; line on panel is 1.73:1. Do's and Don'ts says never use line as the only edge of a control, yet button-utility and button-quiet do exactly that.  
Fix: State the rule precisely (text-labelled controls may use line or slate; icon-only controls need a 3:1 edge or a 3:1 icon) and add the slate and line-on-panel rows to the table.

**R6 [Rubric: Component coverage]** — Text area for 'Lim inn tekst' has no visual or behaviour spec (§ DESIGN.md Components; EXPERIENCE.md Component Patterns)  
FR-6 is a Must, but height, word counter, the text-mode limits line and the FR-7 name hint (first five words) are not specified, and no mock shows the text tab.  
Fix: Add a text-area token and a Component Patterns row; add the text-mode limits line and name hint to Voice and Tone.

**R7 [Rubric: Component coverage]** — Four components exist in one spine only (§ DESIGN.md Field, Layout; EXPERIENCE.md Responsive, Voice and Tone)  
Password show/hide toggle (no behaviour), desktop top bar (no component entry), desktop 'how to check a card' strip (no visual spec) and the inline lost-connection message (no visual spec).  
Fix: One DESIGN.md line and one Component Patterns row each.

**R10 [Rubric: State coverage]** — Direct visit to a set that is still being made is not covered (§ EXPERIENCE.md State Patterns)  
A direct visit to /studiesett/{id}, /kort or /quiz while the set is being made has no state.  
Fix: Add a row: redirect to /lager/{id}.

**R12 [Rubric: Visual reference coverage]** — Design-process evidence is not linked (§ EXPERIENCE.md Inspiration & Anti-patterns; DESIGN.md intro)  
Neither spine links .working/concepts.html, concept-brief.md or .memlog.md. Dot-folders are easy to miss on GitHub, and the examiner guide (criteria 1 and 4) looks for exactly this.  
Fix: Add one 'Process' line in each spine's intro linking the concepts overview, the brief and the memlog, with the date and the user's pick.

**R13 [Rubric: Visual reference coverage]** — Mock-only copy has no spine source (§ mocks 01, 02, 05, 08, 10, 16)  
Strings such as the FR-7 name hint, the limits line, 'Neste kommer når du har sett svaret.', the 'Slik sjekker du et kort' body, the sign-up notes and the desktop captions exist only in mocks. Since spines win, they have no source of truth.  
Fix: Lift them into Voice and Tone 'Other screens and messages'.

**R18 [Rubric: Inheritance discipline]** — Open Questions contradict the memlog (§ EXPERIENCE.md Open Questions 1, 3, 5, 6, 7)  
The memlog records that the user accepted the assumptions as is, but Open Questions still ask the user to confirm or drop them. The memlog wins, so readers get the wrong status.  
Fix: Move resolved items out of the list; keep only the copy read-through, lang on item text and the mock privacy text.

**R19 [Rubric: Inheritance discipline]** — PRD glossary terms are renamed without a mapping (§ EXPERIENCE.md IA 'HUD', Component Patterns; DESIGN.md Components)  
checkpoint, rekke, evidence card, level track and 'kort' as item count do not appear in the PRD glossary.  
Fix: Add a short Terms table: spine term, PRD term, UI word.

**R20 [Rubric: Inheritance discipline]** — Spine additions to scope are not traced back to the PRD (§ EXPERIENCE.md Voice and Tone 'Name too long', IA 'Leave round dialog', State Patterns 'Reload on the end screen')  
The 80-character name limit, the leave round dialog and the end-screen reload are new requirements; only the flame strip reached the PRD change log.  
Fix: Add them to the PRD with a reason (FR-7, FR-21/FR-23 or NFR-11, change log).

**R21 [Rubric: Inheritance discipline]** — AI fewer-items copy can state a false reason (§ EXPERIENCE.md Voice and Tone 'Fewer items')  
'hadde sitater vi ikke fant i notatene' states one cause as fact, but the checker also removes items for duplicate questions and bad options (FR-17).  
Fix: Reword so the copy never claims a cause the site cannot know.

**S1 [Accessibility]** — Back and evidence card may be in the accessibility tree before the turn (§ EXPERIENCE.md Motion 'Flashcard flip'; Component Patterns)  
A CSS 3D flip often keeps both faces in the DOM, so a screen reader reads the answer before the turn, and the front stays in the tab order after it.  
Fix: Before the turn the back is not in the DOM or is hidden/inert; after the turn the front is removed or inert.

**S2 [Accessibility]** — Two announcements at once on 'Neste' (§ EXPERIENCE.md Accessibility Floor)  
Focus moves to the new question and the live region says 'Kort 4 av 15' at the same moment; one is often dropped.  
Fix: Use one channel: progress in what gets focus; live region for right/wrong only.

**S3 [Accessibility]** — Focus after a client-side swap to the end screen is undefined (§ EXPERIENCE.md IA end screens; Accessibility Floor)  
If the end screen is swapped in, focus stays on a removed button and falls to body.  
Fix: Focus the new h1 (tabindex -1) whenever content is swapped without a page load.

**S4 [Accessibility]** — Making-screen animation runs up to 90 s with no way to stop it (§ EXPERIENCE.md Motion, State Patterns 'Making'; DESIGN.md; mock 07)  
WCAG 2.2.2: moving content next to other content and a button needs pause/stop/hide. Motion also says 'three moments only' but omits this one.  
Fix: Animate for the first 5 s then show it static, or add a stop control; list it in the Motion table.

**S5 [Accessibility]** — 'Studiesettet er klart' is cut off; no state for an overlong wait (§ EXPERIENCE.md Accessibility Floor; State Patterns 'Making')  
The page navigates away as the announcement fires. Test mode has no maximum, and nothing covers a hung fallback after 1:30.  
Fix: Drop the 'klart' announcement and rely on title and h1; add a 'Det tar lengre tid enn vanlig' state after about 2:00, announced once.

**S6 [Accessibility]** — Flame strip has no text alternative; empty-day edge fails 3:1 (§ DESIGN.md 'Flame strip'; EXPERIENCE.md; mock 16)  
The HUD sentence does not say which days counted. Empty-day circles use line on panel (1.73:1).  
Fix: role=img with a label listing the days (or a hidden list); circles aria-hidden; empty-day border in a 3:1 colour.

**S7 [Accessibility]** — Segmented tabs: role, state and size undefined (§ EXPERIENCE.md 'Segmented tabs', Interaction Primitives; DESIGN.md; mock 05)  
'Radio-like' fixes no role; radios use arrow keys, which the primitives forbid; selected state is colour only; the segment is 42 px tall.  
Fix: Two native radios in a fieldset with a legend; allow arrow keys in radio groups; segments at least 44 px.

**S8 [Accessibility]** — Log-in error is not tied to a field (§ EXPERIENCE.md State Patterns 'Log in / sign up | Error')  
FR-2 must not reveal which field was wrong, but NFR-9 says every error is tied to its field.  
Fix: Link the message to both fields with aria-describedby and aria-invalid; focus the username field.

**S9 [Accessibility]** — role=alert on server-rendered errors is unreliable; lost-connection message is silent (§ EXPERIENCE.md Accessibility Floor; State Patterns 'Connection lost')  
role=alert in content present at page load is not reliably announced. The lost-connection message has no announcement at all.  
Fix: On an error page load, focus the first field with an error; use role=alert only for client-inserted errors; announce the lost-connection message and focus 'Prøv igjen'.

**S10 [Accessibility]** — min-width token invites a CSS min-width that breaks reflow (§ DESIGN.md spacing.min-width; Layout)  
A CSS min-width of 360 px fails 1.4.10 at 320 CSS px (400 % zoom).  
Fix: Rename the token (design-min-width) and say: no CSS min-width on html/body; reflow at 320 CSS px.

**S11 [Accessibility]** — Fixed pixel heights clip at 200 % text or with text spacing (§ DESIGN.md frontmatter heights; flashcard 'about 450 px')  
button-height, option-height, field, action-tile, the PDF picker and the flashcard are written as heights.  
Fix: State that all are min-heights in rem with padding, so boxes grow with text.

**S12 [Accessibility]** — Item text in another language has no lang (§ EXPERIENCE.md Accessibility Floor 'Language'; Open Questions 4)  
Whole sentences in English or Nynorsk inside an nb page fail 3.1.2 (AA).  
Fix: Add an optional language choice on add notes stored per set and set lang on item text; or record a known deviation in the PRD.

**S13 [Accessibility]** — No autocomplete values on log-in fields (§ EXPERIENCE.md 'Field + error')  
1.3.5 needs machine-readable input purpose.  
Fix: username / current-password on log in; username / new-password / new-password on sign up.

**S14 [Accessibility]** — Document title is not specified (§ EXPERIENCE.md Accessibility Floor)  
Only the h1 is specified; screen readers announce the title first on every load.  
Fix: Unique '{screen} – AI Study Buddy' title per screen.

**S15 [Accessibility]** — Dialog has no accessible name (§ EXPERIENCE.md 'Dialog'; DESIGN.md 'Dialog'; mock 09)  
Native dialog alone is announced as just 'dialog'.  
Fix: aria-labelledby the title, aria-describedby the body; open with showModal().

### Low (28)

**R2 [Rubric: Flow coverage]** — UJ-3 examiner on a laptop points to phone mocks (§ EXPERIENCE.md, UJ-3 steps 1-2)  
Kari uses a laptop, but the flow cites phone mocks, and [04] shows three sets while the test user has one.  
Fix: Say that the phone mock is shown and desktop is one centred column; note that [04] shows a fuller list than the test user has.

**R5 [Rubric: Token completeness]** — Button height stated as 52-56 px but only one token (§ DESIGN.md Layout & Spacing)  
Prose says main buttons are 52-56 px tall; the only token is button-height 56px.  
Fix: Say 56 px, or name the smaller pressables and their floor.

**R8 [Rubric: Component coverage]** — Component names drift between the files (§ DESIGN.md 'Making a study set', 'Pressable button'; EXPERIENCE.md 'Making progress bar', 'Utility controls')  
The same component has different headings in the two spines.  
Fix: Use the same names in both files.

**R11 [Rubric: State coverage]** — Small states are uncovered (§ EXPERIENCE.md State Patterns)  
Logged-in visit to /logg-inn or /registrer; log in with empty fields; feedback and focus after a delete; the making screen after 1:30 or after a fallback while the text still says 'KI-en lager kort'.  
Fix: One row each.

**R14 [Rubric: Visual reference coverage]** — Mock privacy notice is shorter than FR-8 (§ mocks 05, 06)  
The mock leaves out 'utenfor EØS', the abuse-retention caveat and the other-people/rights sentence. The spine flags it, but an examiner may read the mock as FR-8 unmet.  
Fix: Update the SVG text (about three more lines).

**R15 [Rubric: Visual reference coverage]** — Navigation rule does not match some mocks (§ EXPERIENCE.md Information Architecture, Navigation)  
'Every inner page has a back link Hjem' does not match [07] or the end screens [12], [15].  
Fix: Name the exceptions.

**R16 [Rubric: Bloat & overspecification]** — Hex values and radii are written twice (§ DESIGN.md Colors and Shapes tables)  
Values appear in the frontmatter and again in the prose tables; two copies can drift.  
Fix: Drop the value column or say 'frontmatter wins'.

**R17 [Rubric: Bloat & overspecification]** — Breakpoints appear in both spines (§ DESIGN.md Layout & Spacing; EXPERIENCE.md Responsive & Platform)  
Widths and the tablet assumption are stated twice.  
Fix: Keep widths in DESIGN.md and behaviour in EXPERIENCE.md, with a cross-link.

**R22 [Rubric: Inheritance discipline]** — sources differ between the spines (§ frontmatter of both files)  
DESIGN.md lists PRD and brief; EXPERIENCE.md lists only the PRD.  
Fix: List the same sources in both.

**R23 [Rubric: Inheritance discipline]** — Sample label punctuation differs (§ EXPERIENCE.md Voice and Tone vs mocks 04, 16)  
Spine 'Laget uten KI – eksempelnotater.' vs mocks without the full stop.  
Fix: Make them agree.

**R24 [Rubric: Shape fit]** — Both files still say status: draft (§ frontmatter of both files)  
Expected before Finalize.  
Fix: Set final after the fixes.

**N1 [Accessibility]** — Focus ring vanishes over the cream hard shadow (§ DESIGN.md Elevation; mocks 13, 16)  
With a 4 px offset the ring crosses the ink shadow (1.44:1) on the bottom and right.  
Fix: outline-offset = shadow offset + gap on pressables.

**N2 [Accessibility]** — Three different focus-gap values (§ DESIGN.md field-focus.ring; mock 01)  
3 px, 4 px and about 2 px.  
Fix: Use the token everywhere.

**N3 [Accessibility]** — Evidence card reads like a tab stop (§ EXPERIENCE.md Accessibility Floor)  
'Tab then reaches the evidence card' suggests static text is focusable.  
Fix: Reading order reaches the evidence card; Tab reaches 'Neste kort'.

**N4 [Accessibility]** — 'disabled' contradicts 'focus stays on it' (§ DESIGN.md Pressable button; EXPERIENCE.md)  
The HTML disabled attribute drops focus.  
Fix: Use aria-disabled while busy; say where the disabled look is used.

**N5 [Accessibility]** — Level track semantics and to-do node contrast (§ DESIGN.md / EXPERIENCE.md 'Level track')  
To-do nodes use line and panel-raised; semantics unstated.  
Fix: aria-hidden on the track; optionally a stronger to-do border.

**N6 [Accessibility]** — HUD 'one sentence' has no implementation note (§ EXPERIENCE.md Accessibility Floor)  
Inner-page pods are not covered.  
Fix: One visually hidden sentence per HUD, visuals aria-hidden, not a live region.

**N7 [Accessibility]** — Every study set row has buttons named just 'Kort' and 'Quiz' (§ DESIGN.md 'Study set card'; mocks 04, 16)  
They cannot be told apart in a button list.  
Fix: Names 'Kort: {navn}' / 'Quiz: {navn}'.

**N8 [Accessibility]** — Text-only controls have no drawn hit area (§ mocks 01, 05, 09, 16)  
Back link, 'Lag en konto', password eye, desktop 'Logg ut' (which also lacks its outline).  
Fix: Pad to 44 × 44; draw the outline on 'Logg ut'.

**N9 [Accessibility]** — faint on panel-raised is 4.45:1 (§ DESIGN.md Colors 'faint')  
Not used there today.  
Fix: Add it to 'Not used for'.

**N10 [Accessibility]** — Safety-relevant lines are 13 px (§ DESIGN.md caption; mocks 11, 13, 14)  
Generation label line 2 and 'Feil – ditt svar' are small on a phone in a bus.  
Fix: Consider 14 px.

**N11 [Accessibility]** — Show/hide password state undefined (§ EXPERIENCE.md Accessibility Floor 'Icons')  
Fix: aria-pressed, or swap the name between 'Vis passord' and 'Skjul passord'.

**N12 [Accessibility]** — Mock 14 shows no focus ring on the picked option (§ mock 14)  
The spec says focus stays on it.  
Fix: Draw the ring or note that the mock shows mouse use.

**N13 [Accessibility]** — Quiz options are not grouped (§ EXPERIENCE.md 'Quiz option')  
Fix: role=group labelled by the question; letter chip aria-hidden.

**N14 [Accessibility]** — aria-hidden intro chips hide visible words (§ EXPERIENCE.md 'Intro chips')  
Acceptable as decoration.  
Fix: Optionally expose as a plain list.

**N15 [Accessibility]** — Session length not stated (§ EXPERIENCE.md State Patterns 'Session ended')  
A short session could lose a quiz in progress.  
Fix: At least 20 hours, or set in architecture.

**N16 [Accessibility]** — No landmarks named (§ EXPERIENCE.md IA / Responsive)  
Fix: header, main, and the desktop HUD column as an aside.

**N17 [Accessibility]** — Dialog edge on the scrim is soft (§ DESIGN.md 'Dialog'; mock 09)  
1.25:1 fill, 2.16:1 border; not required.  
Fix: Optionally a slate border.

## Mechanical notes

- Token references: 55 (DESIGN.md) + 8 (EXPERIENCE.md), 0 unresolved. Defined but unreferenced: spacing.focus-ring-width, typography.page-title-desktop (prose only), spacing.1-12 (named as numbers in prose).
- Contrast: all 15 table rows recomputed by both reviewers; all match to one decimal. New pairs measured by the accessibility lens: faint on panel-raised 4.45:1, slate on bg/panel 2.67/2.29:1, line on panel 1.73:1.
- Mocks: field borders in 01, 02, 05, 06 are #8B96A3 as the memlog says; no generation label on 12 or 15; streak copy in 04 and 16 matches Voice and Tone.
- No Mermaid in either file.
- Severity mapping used in this report: reviewer 'blocker' = critical, 'should-fix' = medium, 'nit' = low.

## Reviewer files

- `review-rubric.md`
- `review-accessibility.md`

## Resolution

Fix step, 2026-12-14, following the parent's decisions in `.memlog.md`. Files changed: `DESIGN.md`, `EXPERIENCE.md`, mocks `04`, `05`, `06`, `16` (each passes `xmllint --noout`), and the PRD (FR-7, FR-15, NFR-11 bullets and one change-log line). Every `{token}` reference was re-checked against the YAML: 0 unresolved. Result: 52 fixed, 4 left as nit, 1 open for a user decision.

| Finding | Outcome | Where / why |
|---|---|---|
| R1 | fixed | EXPERIENCE.md Key Flows: UJ-1 paste-text variant; new flow 'Sara deletes an old study set (FR-29)'. |
| R2 | fixed | UJ-3 steps 1-2 now say laptop layout, point to [16], and note the fuller list in the mocks. |
| R3 | fixed | DESIGN.md field-focus.ring uses {spacing.focus-ring-width} and {spacing.focus-ring-gap}. |
| R4 | fixed | DESIGN.md Colors: slate, line and faint rows added; new control-edge rule; Do's and Don'ts row reworded. |
| R5 | fixed | DESIGN.md Layout: heights named by token; smaller pressables never under touch-min. |
| R6 | fixed | New `text-area` token, DESIGN.md 'Text area' entry, Component Patterns row, text-mode name hint and limits line in Voice and Tone. |
| R7 | fixed | Password toggle, desktop top bar, how-to-check strip and lost-connection message now have a DESIGN.md entry and a Component Patterns row. |
| R8 | fixed | Same names in both files: 'Making a study set', 'Utility controls'. |
| R9 | fixed | Memlog decision applied: all FR-9 checks plus a test-mode dry run on the add-notes request; new 'Checking' and 'Cannot fail' states; UJ-1 edge case; PRD FR-15 bullet. |
| R10 | fixed | State row: visiting a set that is still being made redirects to /lager/{id}. |
| R11 | fixed | Rows added: logged-in visit to log in/sign up, empty log-in fields, after a delete (notice + focus), long wait, fallback text. |
| R12 | fixed | 'Process trail' line in both intros links .working/concepts.html, concept-brief.md, .memlog.md and this report. |
| R13 | fixed | Mock-only strings lifted into Voice and Tone 'Other screens and messages'. |
| R14 | left as nit | Adding three lines to mocks 05/06 shifts the whole layout, so it is not a small safe SVG edit. Open Questions 2 states that the spine wins. |
| R15 | fixed | Navigation paragraph names the three exceptions. |
| R16 | fixed | DESIGN.md Colors: 'if they differ, the frontmatter wins' (covers Shapes too). |
| R17 | fixed | EXPERIENCE.md Responsive keeps behaviour only and links DESIGN.md for widths. |
| R18 | fixed | Open Questions now matches the memlog: resolved items listed once in the intro; three open items remain. |
| R19 | fixed | Terms table (spine term, PRD term, UI word) in Foundation. |
| R20 | fixed | PRD: 80-character limit (FR-7), leave-round dialog and end-screen reload (NFR-11), FR-15 pre-check, change-log line. |
| R21 | fixed | Fewer-items copy split by mode; it states only what the site did. New Voice and Tone rule: never state a cause the site does not know. |
| R22 | fixed | EXPERIENCE.md sources now list the brief too. |
| R23 | fixed | Mocks 04 and 16 now end the sample label with a full stop. |
| R24 | left as nit | Status stays draft; setting final is the parent's Finalize step. |
| B1 | fixed | Flashcard front is one native button, name = question, description = progress + 'Snu kortet', nothing focusable inside; focus goes to the front button on a new card and to the answer text after turning. |
| S1 | fixed | Back and evidence card are not in the page before the turn; the front leaves the page when the flip ends. |
| S2 | fixed | One channel: progress in the focused element's name or heading; live region only for right/wrong. |
| S3 | fixed | Content swapped without a page load moves focus to the new h1. |
| S4 | fixed | Making bar moves 5 s, then stands still; added to the Motion table; deck is static. |
| S5 | fixed | 'Klart' announcement dropped (title + h1 do it); long-wait state after 2:00. |
| S6 | fixed | Flame strip role=img with a text alternative; empty-day border `faint` (5.3:1). Mock 16: <title> on the strip and border colour updated. |
| S7 | fixed | Native radios in a fieldset with a legend; arrow keys allowed; segments at least 44 px. Mocks 05/06: segment 44 px tall. |
| S8 | fixed | Log-in error tied to both fields with aria-describedby and aria-invalid; focus to username. |
| S9 | fixed | Server-rendered errors use focus + aria-describedby; role=alert only for client-inserted messages; lost-connection message announced, focus to 'Prøv igjen'. |
| S10 | fixed | Token renamed to `spacing.design-min-width`; no CSS min-width; reflow at 320 CSS px. |
| S11 | fixed | DESIGN.md: every height is a min-height in rem; flashcard grows with the question. |
| S12 | fixed (user decision) | User chose an optional language choice on add notes (Bokmål / Nynorsk / Engelsk); `lang` set on item text; PRD FR-12 updated. |
| S13 | fixed | autocomplete values in Component Patterns 'Field + error'. |
| S14 | fixed | Unique '{skjermnavn} – AI Study Buddy' title rule and copy. |
| S15 | fixed | Dialog: showModal(), aria-labelledby title, aria-describedby body. |
| N1 | fixed | Focus ring outline-offset = shadow offset + gap (DESIGN.md Elevation). |
| N2 | fixed | One gap value via tokens (with R3). |
| N3 | fixed | Reading order reaches the evidence card; it is never a tab stop. |
| N4 | fixed | Busy buttons use aria-disabled, never disabled; the disabled look is unused in v1. |
| N5 | fixed | Track aria-hidden; to-do node border `faint`. |
| N6 | fixed | One visually hidden sentence per HUD (panel and pods), not a live region. |
| N7 | fixed | Accessible names 'Kort: {navn}' / 'Quiz: {navn}'. |
| N8 | fixed | Spine: 44 × 44 hit area for text-only controls; 'Logg ut' gets its outline. Mocks 01/05/09/16 unchanged; spine wins. |
| N9 | fixed | `faint` 'Not used for' now includes text on panel-raised. |
| N10 | fixed | Generation label line 2 and quiz status lines use `meta` (14 px). |
| N11 | fixed | Password toggle swaps its name 'Vis passord' / 'Skjul passord'. |
| N12 | fixed | State row notes that mock 14 shows mouse use, so no focus ring. |
| N13 | fixed | Options in role=group labelled by the question; letter chips aria-hidden. |
| N14 | left as nit | The reviewer calls aria-hidden chips acceptable as decoration; no change. |
| N15 | fixed | Session at least 20 hours; architecture sets the value. |
| N16 | fixed | Landmarks: header, main, desktop HUD as aside. |
| N17 | left as nit | Optional per the reviewer; a slate dialog border would make mock 09 drift for no required gain. |
