# Concept A: Papir og blekk (Paper and ink)

## Rationale

The student's own notes, made beautiful. Every surface is paper on a desk: study sets are index cards, the flashcard is a ruled index card, and the reference is a torn slip from the notes with the passage marked in highlighter and an ink page tab ("side 6"). XP is a rubber stamp and the streak is a row of tally marks in the margin, so the reward is there but quiet, more like a pencil case than a slot machine. Serif display type for questions and headings, a calm humanist sans for everything you tap. The aim is a grown-up, calm alternative to the noisy phone. It should feel like opening your own notebook, not another feed.

## Tokens (used identically in all 16 SVGs)

### Colour

| Token | Hex | Role |
|---|---|---|
| paper | `#F4EDE0` | Page ground (warm notebook paper) |
| card | `#FFFCF4` | Index cards, inputs, dialogs, quote slips; text on ink/red buttons |
| sunk | `#ECE3D2` | Tab well, privacy notice, progress track |
| text | `#2A251F` | Graphite: primary text (13.0:1 on paper, 14.8:1 on card) |
| soft | `#5F564B` | Pencil: secondary text and placeholders (6.2:1 on paper, 7.0:1 on card) |
| **ink** | `#23418F` | Fountain-pen ink: the one accent. Primary buttons, links, focus ring, stamps, page tab, today's tally mark (8.1:1 on paper; card on ink 9.2:1) |
| **hl** | `#F6DB5C` | Highlighter: the second accent. Quotes, the correct answer, today's checkbox, current progress step. Only ever behind graphite text (11.0:1) |
| red | `#A3301C` | Red pen: errors, wrong answer, delete. Always paired with an icon and a word (6.0:1 on paper; card on red 6.8:1) |
| redtint | `#F7E3DC` | Wash behind error blocks and the wrong answer |
| border | `#8B7E6B` | Input and control borders (3.4:1 on paper, meets 3:1 for non-text) |
| hair | `#DCD1BE` | Decorative hairlines and dividers |
| rule | `#C9D3E8` | Ruled lines on index cards (decorative) |

All text pairs were computed at ≥ 4.5:1.

### Type

- **Display:** `Fraunces, 'Source Serif 4', Georgia, 'Times New Roman', serif`. Weight 600 for headings, questions and set names. Italic 400 for quotes.
- **UI:** `'Source Sans 3', 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif`. 400 for text, 600 for labels and buttons, 700 for small caps on stamps.
- Both are free Google Fonts and self-hostable. The renders were checked with the fallbacks (Georgia and Helvetica Neue), and they hold up. Georgia's old-style figures suit the paper world.
- Scale (px): 13 caption · 14–15 small · 16–17 body · 20–22 card heading · 24–28 question · 32–34 page title · 40–46 stamp/desktop title.
- Numbers use `font-variant-numeric: tabular-nums` where they sit in UI text.

### Spacing, radii, depth

- Spacing steps: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56. Phone gutter 20 px, desktop column gutter 48 px.
- Radii: paper (cards, slips, notices) 3 px; controls (buttons, inputs, options) 8 px. No pills.
- Depth: two soft paper shadows only. `lift` (1 px + 6 px soft blur, warm brown, low opacity) for index cards. `liftlow` (1 px) for slips and stat cards. No hard offset shadows, no glass.
- Touch targets: 44 px minimum, primary buttons 52 px.
- Focus: a 2.5 px ink ring, 4 px outside the element (shown on 09 Avbryt, 10 the card, 13 option B, 16 Quiz).

## Signature elements

1. **The quote slip** (11, 14, login): a torn strip of paper with the quote in serif italic, each line swiped with highlighter, and an ink page tab sticking out of the right edge with "side 6". It is the trust anchor. It looks like the evidence was cut straight out of your notes, so checking it feels natural.
2. **Tally-mark streak** (03, 04, 12, 15, 16): counting days as hand-drawn strokes in groups of five. Today's new stroke is drawn in ink blue, the earlier ones in graphite, so "the streak went up today" is visible without any glow.
3. **XP stamp** (04, 15, 16): a slightly rotated double-outline rubber stamp in ink. An empty account shows the stamp in pencil grey (03), not yet inked.
4. **Today's checkbox:** a hand-drawn box. Empty means today doesn't count yet; an ink tick over a highlighter swipe means it counts.
5. **Index-card grammar:** every study set, practice choice and flashcard has the same header rule (an ink line under the title), so the whole site reads as one card box.

## How it serves the bus scenario

- Home shows the streak, today's status and the three sets above the fold on a 390 px phone. Each row has **Kort** and **Quiz** directly on it, so a 5-minute gap starts with one tap.
- Practice screens are stripped down: exit, "3 av 15", progress as pen strokes, the generation label, and one card. **Snu kortet** and **Neste kort** sit in exactly the same spot (y 698), in the thumb zone, so the thumb never moves during a round.
- The quiz keeps the answer options in place after answering (13 → 14). Feedback and the quote fill the space below. Nothing jumps.
- The making screen (07) is honest about the wait (time used, up to 1:30 with AI) and says you can leave. The set will appear on Home.

## How it serves "check the quote"

- The generation label sits at the top of every flashcard and quiz screen, on every home row and on the set page. The AI label carries a small "KI" box icon; the no-AI label carries a ruled-page icon.
- The answer is always followed by the quote slip with its page tab. Wrong and right use icon + word + colour ("Ditt svar – feil" with a red cross; "Riktig svar" with an ink tick and highlighter), never colour alone.

## Files

`01-logg-inn.svg` · `02-registrer.svg` · `03-hjem-tom.svg` · `04-hjem.svg` · `05-legg-til.svg` · `06-legg-til-feil.svg` · `07-lager.svg` · `08-studiesett.svg` · `09-slett.svg` · `10-kort-forside.svg` · `11-kort-bakside.svg` · `12-kort-ferdig.svg` · `13-quiz.svg` · `14-quiz-svar.svg` · `15-quiz-resultat.svg` · `16-hjem-desktop.svg`

## Build notes (easy to medium, plain web tech)

- Highlighter: an inline `<mark>` with a slightly skewed background and `box-decoration-break: clone`, so it wraps across lines.
- Torn edge: `clip-path: polygon(...)` or a small SVG mask on the slip. Page tab: an absolutely positioned element.
- Tally marks, stamp and checkbox: small inline SVG components built from a number (the streak or XP value).
- Index-card rules: `repeating-linear-gradient` with the line height matched to the type (36 px on flashcards).
- Elapsed time on 07: a client-side counter. No server progress is needed.

## Deviations and choices to note

- **Phone frames show only the browser viewport.** There is no device or browser chrome, because it is a website.
- **Home on the phone (04) drops the "Hei, Sara" greeting** so that all three sets fit above the fold. The empty state (03) and desktop (16) keep it.
- **The generation label also appears on the end screens (12, 15),** because they are part of the round. The brief requires it only on the round's question screens, so this goes slightly beyond it.
- **The delete confirmation (09) is a bottom sheet** rather than a centred dialog, so the buttons sit in thumb reach on the phone. It is still a modal with focus kept inside.
- **The quote caption "Sitat fra notatene dine" was added** above each quote so the slip is self-explanatory. The page tab shows "side 6", as the brief does.
- **Sample data:** the home screens belong to Sara, who has both sets. The "Eksempelnotater" row is dated 28. nov, because the brief gives no date. 12 and 15 are two alternative endings of the same day (either one makes the streak 7).
