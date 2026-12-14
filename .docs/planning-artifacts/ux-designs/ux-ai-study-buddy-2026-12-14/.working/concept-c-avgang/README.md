# Concept C: "Avgang" (Departure board)

## Rationale

AI Study Buddy is used on the bus and between lectures, so this concept borrows the visual language students already read in those gaps: timetables and departure boards. Study sets sit in a timetable list with a date column, progress is a line with stops ("5 av 12"), and the streak is a strip of seven day cells. The style is Swiss/International: a strict grid, heavy grotesk type, tabular figures for every number, near-white paper, near-black ink and one signal yellow. The aim is calm, quick to scan and trustworthy, not a game arcade. The page number of each reference is printed as a large figure on a "ticket stub", so checking the quote feels like checking a ticket.

No real transit operator's colours, symbols or typefaces are used. The yellow-and-black pairing comes from general signage, and the wordmark is a plain stop marker.

## Files

| File | Surface |
|---|---|
| `01-logg-inn.svg` | Log in |
| `02-registrer.svg` | Sign up, inline error on "Gjenta passord" |
| `03-hjem-tom.svg` | Home, empty (0 XP, streak 0) |
| `04-hjem.svg` | Home, 340 XP, streak 6, today not yet counted, 3 study sets |
| `05-legg-til.svg` | Add notes, AI-mode privacy notice |
| `06-legg-til-feil.svg` | Add notes, scanned PDF error |
| `07-lager.svg` | Making a study set (honest wait, can leave) |
| `08-studiesett.svg` | Study set page |
| `09-slett.svg` | Delete confirmation (focus on Avbryt) |
| `10-kort-forside.svg` | Flashcard front (focus on card) |
| `11-kort-bakside.svg` | Flashcard back with ticket-stub reference |
| `12-kort-ferdig.svg` | Flashcard round end, streak 1, no XP |
| `13-quiz.svg` | Quiz question, focus on option 2 |
| `14-quiz-svar.svg` | Quiz after a wrong answer |
| `15-quiz-resultat.svg` | Quiz result 9 av 12, +90 XP, streak 7 |
| `16-hjem-desktop.svg` | Home at 1440 × 900 |

## Tokens

Defined once here and used the same way in all 16 SVGs.

### Palette

| Token | Hex | Role |
|---|---|---|
| `canvas` | `#F1F2EF` | Page background (cool paper) |
| `surface` | `#FFFFFF` | Inputs, cards, stubs, secondary buttons |
| `ink` | `#121518` | Text, strong rules, borders, the departure board |
| `ink-2` | `#4B525A` | Secondary text, field borders, upcoming stops |
| `rule` | `#C8CCD0` | Hairlines between rows (no text) |
| `signal` | `#FFC400` | The one signal colour: primary button, current stop, "today", XP earned. Only used as a fill under ink text, or as text/outline on the dark board. Never as text on light ground. |
| `board-2` | `#B9C0C7` | Secondary text on the board |
| `cell` | `#2A3036` | Day cell that is not a counting day |
| `ok` / `ok-tint` | `#1E7148` / `#E3F0E8` | Right answer, "kept" notes (always with check icon and the word) |
| `bad` / `bad-tint` | `#B3261E` / `#FBE8E6` | Wrong answer, errors, delete (always with icon and the word) |

Measured text contrast (WCAG): ink/canvas 16.3, ink-2/canvas 7.0, ink-2/white 7.9, ink/signal 11.5, signal/board 11.5, white/board 18.3, board-2/board 10.0, board-2/cell 7.3, ok/ok-tint 5.1, bad/bad-tint 5.5, white/bad 6.5. All pairs are at least 4.5:1.

### Type

- **Sans:** `'Inter Tight', 'Helvetica Neue', Helvetica, Arial, sans-serif` (Inter Tight from Google Fonts; Helvetica Neue is a close fallback).
- **Figures:** `'IBM Plex Mono', 'SF Mono', Menlo, Consolas, monospace` with `tabular-nums`. Used only for data: XP, streak, dates, counts, progress figures, page numbers, timers, file names. Words stay in the sans.

| Step | Size / weight | Use |
|---|---|---|
| Figure XL | 72 / 600 mono | Quiz score |
| Figure L | 44–48 / 600 mono | XP, streak, page number on the stub, timer |
| H1 | 28–32 / 700, tracking −0.6 | Page title |
| H2 | 22–24 / 700 | Section title, quiz and card question |
| Row title | 17 / 700 | Study set name in the list |
| Body | 16 / 400 | Body, inputs, options |
| Meta | 13–14 / 400 | Help text, labels, quote |
| Caps label | 11 / 600, uppercase, tracking +1.1 | Column heads, field labels (board, stub, timer) and small table titles; never above a heading |

Desktop raises the figures to 64 and row titles to 20.

### Spacing, grid, shape

- Spacing on a 4 px base: 4, 8, 12, 16, 20, 24, 32, 48, 64.
- Phone: 390 frame, 20 px side margins, 350 px content column. The timetable uses a 60 px date column and a 290 px content column.
- Desktop: 1200 px content (margins 120), 12 columns, 24 px gutters. Table columns: date, study set, count, time, label, actions.
- Radius 2 px on everything (signage, not app bubbles). Borders 1.5 px ink; strong rules 2 px ink; hairlines 1 px `rule`.
- Touch targets 44 px or more (buttons 44–52 px high, options 60–64 px).
- Focus: a 2.5 px ink outline 4 px outside the element (shown on 09, 10, 13 and 16).
- Icons: authored 24-grid line icons, 2 px stroke, round caps. No emoji or Unicode glyphs as icons.

## Signature elements

1. **The board.** XP and streak on a dark band in large tabular figures, with a seven-day strip below. A counting day is a filled white cell with a check. Today is a dashed yellow cell marked "I DAG" until it counts, then it turns solid yellow with a check (12, 15).
2. **The timetable.** Study sets are departures: date in the first column ("09 DES"), then name, "15 kort · ca. 5 min", the generation label and the Kort / Quiz buttons. On desktop this becomes a full table with column heads.
3. **The line.** Progress in a round is a row of stops: past stops filled, the current stop yellow, the rest hollow, ending in a terminus bar. The same line explains the product on the login and empty home pages, and the making-a-set wait (07) is a vertical line of stops.
4. **The ticket stub.** The reference is a stub with "SIDE" and a big page figure, a perforated divider, the quote and the file name. It is the visual centre of the flashcard back and the answered quiz question.
5. **Numbered options.** Quiz options are numbered 1–3 like platforms, which also gives keyboard shortcuts.

## Bus / phone scenario

- One-handed phone layout: primary actions are full-width buttons in the lower half; the session top bar has "Avslutt" on the left and the set name on the right.
- The board tells a student in one look whether today already counts, which is the question that brings Jonas back on the bus.
- **Proposal (display only, not in the PRD):** an estimated time per set ("ca. 5 min", "ca. 4 min"), worked out from the number of items. It helps a student pick a set that fits the trip. If adopted, it needs a PRD note and a simple rule (for example 20 seconds per item).
- **Proposal:** keys 1–3 pick a quiz option, shown in the desktop keyboard legend. The PRD only requires Enter/Space on flashcards.

## "Check the quote" trust principle

- The generation label appears as a word badge ("KI" filled, "UTEN KI" outlined) plus the full sentence on every home row, the study set page and a band at the top of every flashcard and quiz screen. Meaning never depends on colour.
- The reference is never small print: the page number is the largest figure on the card back and on the answered question, and the stub shows the source file so the student knows where to look.
- Right and wrong use an icon, the words "Ditt svar · Feil" / "Riktig svar" and a status line ("Feil. Riktig svar er 2."), not colour alone.

## Notes and small deviations from the brief

- Screen 12 shows Sara's first round, so the streak is 1, following UJ-1. Screens 04 and 15 follow Jonas (6, then 7 after the quiz, 340 + 90 = 430 XP).
- The sample set needs a date for a date-sorted list; it uses 1 December (setup date).
- The quiz on 13 and 14 uses an answered-question layout with the stub under the options, so "Neste" stays on screen at 390 × 844.
- The SVGs were written with a small Python helper (kept outside the repo) so the tokens above are identical in every file; the output is plain, readable SVG with real `<text>`.
