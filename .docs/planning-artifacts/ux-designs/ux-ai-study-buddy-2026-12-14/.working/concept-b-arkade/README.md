# Concept B: Lommearkade (Pocket arcade)

## Rationale

The site has to beat the phone in a five to ten minute gap on the bus, so this concept borrows the tools of a mobile game. It uses a dark canvas, chunky toy-like controls and a HUD that is always on screen. XP and the streak are the main characters. A coin counter, a flame and a "checkpoint" flag for today sit at the top of every logged-in page, and a quiz is a level track that you walk node by node. Because it is a game, trust has to be designed on purpose. The quote from the notes always sits on a calm, light "evidence card": the only paper-coloured surface in the dark arcade, set in a serif, with the page number as a stamp. The game frame stays loud and the evidence stays quiet. Right and wrong always pair a shape and an icon with a word ("Feil – ditt svar", "Riktig svar"). Colour is never the only signal.

## Tokens (used the same way in all 16 SVGs)

### Colour

| Token | Hex | Role |
|---|---|---|
| `bg` | `#101419` | Canvas, "night". The page background |
| `panel` | `#1C232C` | Cards, HUD, inputs |
| `panel2` | `#27303B` | Raised: secondary buttons, quiz options, flashcard |
| `line` | `#3D4957` | Borders and dividers (not used for text) |
| `slate` | `#4F5B6A` | Border and hard shadow of secondary pressables |
| `ink` | `#F6F1E7` | Main text (cream). Also the hard shadow under primary pressables |
| `muted` | `#B3BDC9` | Secondary text (7.0:1 on `panel2`) |
| `faint` | `#8B96A3` | Placeholders only (5.3:1 on `panel`) |
| `coin` | `#FFC93C` | XP, primary actions, current level node. Dark text on it (12:1) |
| `flame` | `#FF7A35` | Streak flame and the "+1" streak badge |
| `mint` | `#3FD9C2` | Correct answers, checkpoint reached (always with a check icon) |
| `rose` | `#FF7A90` | Wrong answers, errors, delete (always with an X or alert icon) |
| `focus` | `#8FD3FF` | Keyboard focus ring, 3 px, 3–6 px gap |
| `edge` | `#05070A` | 3 px outline on toy elements, icon detail |
| `paper` | `#F6F1E7` | Evidence card surface |
| `paper-ink` | `#1E2329` | Text on the evidence card (14:1) |
| `paper-muted` | `#4D5763` | Secondary text on the evidence card (6.5:1) |

All text pairs are 4.5:1 or better. The lowest is `rose` text on `panel2` at 5.4:1. Teal `mint` was chosen so that "correct" does not read as a copy of another learning app's green, and there is no purple or blue gradient anywhere.

### Type

- **Display and UI:** Rubik (Google Fonts, free). 800 for headings, numbers, buttons and the HUD; 700 for labels; 500–600 for body. Fallback stack: `'Rubik','Avenir Next','Segoe UI',system-ui,sans-serif`. The PNG previews used the Avenir Next fallback, which still looks right.
- **Evidence quote:** Source Serif 4 (Google Fonts, free), 16/23 regular. Fallback: `Georgia, 'Times New Roman', serif`. The serif marks the quote as "your notes, not the game".
- **Scale (px):** 64 score · 44 reward · 30–32 page title · 24 tile title · 21–22 question and set name · 17 button and lead · 15–16 body · 14 meta · 13 labels.

### Spacing, radii, shadows

- **Spacing:** 4-pt base: 4 · 8 · 12 · 16 · 20 (page margin on phone) · 24 · 32 · 48. Tight inside groups, 24–32 between groups.
- **Radii:** 7 badge · 12 HUD pod and small control · 14 button, input, evidence card · 16–18 tile · 20–24 card, panel, flashcard · 22 pill.
- **Hard shadows mean "you can press this":**
  - Primary: `coin` fill, 3 px `edge` outline, solid `ink` shadow offset 4 × 5 px (flashcard front: 6 × 8 px).
  - Secondary: `panel2` fill, 2.5 px `slate` outline, solid `slate` shadow offset 4 × 5 px.
  - Anything without a shadow cannot be pressed: panels, the HUD, reward tiles, the back of a flashcard. Quiz options lose their shadow once an answer is picked, so they read as locked.
- **Touch targets:** 44 px minimum; main buttons are 52–56 px tall, quiz options 64 px.

## Signature elements

1. **HUD.** Coin + XP, flame + days in a row, and a checkpoint flag for "today is a counting day". On home it is a full panel with a plain sentence about what keeps the streak alive. On inner pages it shrinks to three pods. The flag has two states, an empty grey flag and a filled mint flag with a check. On desktop it becomes a left column with a seven-day flame strip.
2. **Level track.** Quiz and flashcard progress is a row of nodes. Answered quiz nodes show a check or an X in the node itself. The current node is a coin-coloured ring. The result screen repeats the full track as a recap.
3. **Evidence card.** A flat paper card with "Sitat fra notatene dine", a page stamp ("side 6"), the quote in serif and the line "Stemmer ikke svaret? Notatene dine gjelder." It has no shadow, no outline and no game colour, so it never looks like part of the game.
4. **Generation label.** A calm, outline badge ("KI" or a document icon) and text in `ink`/`muted`. It is not an alert, but it appears on every list row, the study set page and the top of every flashcard and quiz screen.
5. **Level complete.** Confetti (squares, bars and coins, no ray bursts), a big score, a coin-yellow "+90 XP" tile with the sum shown ("9 riktige × 10 XP · totalt 430 XP"), the streak with a "+1" badge and the checkpoint reached.

## Bus and phone scenario

- One thumb: primary actions sit low and full width. "Neste" is always in the same place, at the bottom.
- The HUD answers "is my streak safe today?" before the student scrolls.
- From home, a quiz is one tap away (the Quiz button on each row), and a round is short and visibly finite (12 nodes).
- Waiting is honest. The making screen shows time waited and "up to 1:30 with AI" with no fake percentage, and says you can leave.

## "Check the quote" principle

The game frame never touches the evidence. The quote and page number always appear right after the answer is shown (flashcard back, quiz after answering), on the only light surface in the product. The generation label at the top of every play screen says "Laget av KI. Kan inneholde feil – sjekk sitatet.", and the study set page and desktop home explain how to check a card in one sentence.

## Files

| File | Surface |
|---|---|
| `01-logg-inn.svg` | Log in (username field has keyboard focus) |
| `02-registrer.svg` | Sign up with an inline error on "Bekreft passord" |
| `03-hjem-tom.svg` | Home, empty: HUD at 0, three-step level path, "Legg til notater" |
| `04-hjem.svg` | Home: 340 XP, 6 days, checkpoint not reached, three study sets |
| `05-legg-til.svg` | Add notes, PDF tab, AI-mode privacy notice above the button |
| `06-legg-til-feil.svg` | Add notes: scanned PDF error, "Ingenting er lagret." |
| `07-lager.svg` | Making a study set: honest wait, you can leave |
| `08-studiesett.svg` | Study set page: quiz tile, flashcard tile, how to check a card, delete |
| `09-slett.svg` | Delete dialog: XP and streak are kept ("Avbryt" focused) |
| `10-kort-forside.svg` | Flashcard front, 3 of 15, tap or Space |
| `11-kort-bakside.svg` | Flashcard back with evidence card (side 6) and "Neste kort" |
| `12-kort-ferdig.svg` | Flashcard round end: checkpoint reached, streak 7, no XP |
| `13-quiz.svg` | Quiz question 5 of 12, option A has keyboard focus |
| `14-quiz-svar.svg` | Quiz after a wrong answer: Feil + X, Riktig + check, evidence (side 4) |
| `15-quiz-resultat.svg` | Quiz result: 9 of 12, +90 XP, streak 7 (+1) |
| `16-hjem-desktop.svg` | Home at 1440 × 900: HUD column and wide set rows |

## Notes and deviations

- The AI generation label wraps to two lines ("Laget av KI." / "Kan inneholde feil – sjekk sitatet.") because the full sentence does not fit on one line at 360–390 px. The wording is unchanged.
- The desktop HUD adds a seven-day flame strip. It only shows counting days the site already stores (FR-26), so it needs no new data, but it is an addition to FR-28 and can be dropped.
- Desktop home also adds a one-line "how to check a card" strip under the list. This is UX copy, not a new feature.
