---
name: AI Study Buddy
description: 'Lommearkade (concept B). A dark, game-like study website for Norwegian students: chunky pressable controls, an always-on HUD for XP and streak, and one calm paper card for the quote from the notes.'
status: final
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../../prds/prd-ai-study-buddy-2026-12-06/prd.md
  - ../../briefs/brief-ai-study-buddy-2026-09-27/brief.md
colors:
  bg: '#101419'
  panel: '#1C232C'
  panel-raised: '#27303B'
  line: '#3D4957'
  slate: '#4F5B6A'
  ink: '#F6F1E7'
  muted: '#B3BDC9'
  faint: '#8B96A3'
  field-border: '#8B96A3'
  coin: '#FFC93C'
  flame: '#FF7A35'
  mint: '#3FD9C2'
  rose: '#FF7A90'
  focus: '#8FD3FF'
  edge: '#05070A'
  scrim: '#05070AC7'
  paper: '#F6F1E7'
  paper-ink: '#1E2329'
  paper-muted: '#4D5763'
typography:
  score:
    fontFamily: Rubik
    fontSize: 64px
    fontWeight: '800'
    lineHeight: '1'
  reward:
    fontFamily: Rubik
    fontSize: 44px
    fontWeight: '800'
    lineHeight: '1.1'
  hud-number-desktop:
    fontFamily: Rubik
    fontSize: 56px
    fontWeight: '800'
    lineHeight: '1'
  page-title:
    fontFamily: Rubik
    fontSize: 30px
    fontWeight: '800'
    lineHeight: '1.15'
  page-title-desktop:
    fontFamily: Rubik
    fontSize: 36px
    fontWeight: '800'
    lineHeight: '1.15'
  hud-number:
    fontFamily: Rubik
    fontSize: 30px
    fontWeight: '800'
    lineHeight: '1'
  flashcard-question:
    fontFamily: Rubik
    fontSize: 28px
    fontWeight: '800'
    lineHeight: '1.29'
  tile-title:
    fontFamily: Rubik
    fontSize: 24px
    fontWeight: '800'
    lineHeight: '1.2'
  answer:
    fontFamily: Rubik
    fontSize: 22px
    fontWeight: '800'
    lineHeight: '1.36'
  question:
    fontFamily: Rubik
    fontSize: 21px
    fontWeight: '800'
    lineHeight: '1.38'
  card-title:
    fontFamily: Rubik
    fontSize: 19px
    fontWeight: '800'
    lineHeight: '1.25'
  button:
    fontFamily: Rubik
    fontSize: 17px
    fontWeight: '800'
    lineHeight: '1.2'
  option:
    fontFamily: Rubik
    fontSize: 17px
    fontWeight: '600'
    lineHeight: '1.3'
  lead:
    fontFamily: Rubik
    fontSize: 17px
    fontWeight: '500'
    lineHeight: '1.41'
  body:
    fontFamily: Rubik
    fontSize: 16px
    fontWeight: '500'
    lineHeight: '1.44'
  label:
    fontFamily: Rubik
    fontSize: 15px
    fontWeight: '700'
    lineHeight: '1.3'
  body-sm:
    fontFamily: Rubik
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1.4'
  meta:
    fontFamily: Rubik
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.43'
  caption:
    fontFamily: Rubik
    fontSize: 13px
    fontWeight: '500'
    lineHeight: '1.3'
  caption-strong:
    fontFamily: Rubik
    fontSize: 13px
    fontWeight: '700'
    lineHeight: '1.3'
  badge:
    fontFamily: Rubik
    fontSize: 11px
    fontWeight: '800'
    lineHeight: '1'
  quote:
    fontFamily: Source Serif 4
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.44'
rounded:
  xs: 7px
  sm: 12px
  md: 14px
  lg: 16px
  xl: 18px
  2xl: 20px
  3xl: 24px
  pill: 22px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '8': 32px
  '12': 48px
  page-margin-phone: 20px
  page-margin-desktop: 120px
  desktop-gutter: 48px
  desktop-content: 1200px
  hud-column-desktop: 360px
  phone-frame: 390px
  design-min-width: 360px
  touch-min: 44px
  button-height: 56px
  option-height: 64px
  focus-ring-width: 3px
  focus-ring-gap: 4px
  press-offset-x: 4px
  press-offset-y: 5px
components:
  button-primary:
    background: '{colors.coin}'
    foreground: '{colors.bg}'
    border: '3px solid {colors.edge}'
    shadow: '4px 5px 0 {colors.ink}'
    radius: '{rounded.md}'
    height: '{spacing.button-height}'
    typography: '{typography.button}'
  button-secondary:
    background: '{colors.panel-raised}'
    foreground: '{colors.ink}'
    border: '2.5px solid {colors.slate}'
    shadow: '4px 5px 0 {colors.slate}'
    radius: '{rounded.md}'
    height: '{spacing.button-height}'
    typography: '{typography.button}'
  button-danger:
    background: '{colors.rose}'
    foreground: '{colors.bg}'
    border: '3px solid {colors.edge}'
    shadow: '4px 5px 0 {colors.ink}'
    radius: '{rounded.md}'
    height: '{spacing.button-height}'
    typography: '{typography.button}'
  button-utility:
    background: '{colors.panel}'
    foreground: '{colors.ink}'
    border: '2px solid {colors.line}'
    shadow: 'none'
    radius: '{rounded.sm}'
    height: '{spacing.touch-min}'
    typography: '{typography.label}'
  button-quiet:
    background: 'transparent'
    foreground: '{colors.muted}'
    border: '2px solid {colors.line}'
    shadow: 'none'
    radius: '{rounded.sm}'
    height: '{spacing.touch-min}'
    typography: '{typography.label}'
  action-tile:
    background: '{colors.coin}'
    foreground: '{colors.bg}'
    border: '3px solid {colors.edge}'
    shadow: '4px 5px 0 {colors.ink}'
    radius: '{rounded.xl}'
    height: 104px
    typography: '{typography.tile-title}'
  hud-panel:
    background: '{colors.panel}'
    border: '2px solid {colors.line}'
    radius: '{rounded.2xl}'
    number: '{typography.hud-number}'
    caption: '{typography.caption}'
  hud-pod:
    background: '{colors.panel}'
    border: '2px solid {colors.line}'
    radius: '{rounded.sm}'
    height: 40px
    typography: '{typography.button}'
  study-set-card:
    background: '{colors.panel}'
    border: '2px solid {colors.line}'
    radius: '{rounded.2xl}'
    padding: '{spacing.4}'
    title: '{typography.card-title}'
    meta: '{typography.meta}'
  generation-label:
    badge-size: 26px
    badge-background: '{colors.bg}'
    badge-border: '1.8px solid {colors.ink}'
    badge-radius: '{rounded.xs}'
    badge-text: '{typography.badge}'
    line-1: '{typography.caption-strong}'
    line-1-color: '{colors.ink}'
    line-2: '{typography.meta}'
    line-2-color: '{colors.muted}'
  quiz-option:
    background: '{colors.panel-raised}'
    foreground: '{colors.ink}'
    border: '2.5px solid {colors.slate}'
    shadow: '4px 5px 0 {colors.slate}'
    radius: '{rounded.lg}'
    height: '{spacing.option-height}'
    typography: '{typography.option}'
    letter-chip: '32px, {colors.bg} fill, 2px {colors.line} border, {rounded.sm}'
  quiz-option-wrong:
    background: '{colors.panel-raised}'
    border: '3px solid {colors.rose}'
    shadow: 'none'
    icon: 'X in 30px {colors.rose} circle, {colors.edge} stroke'
    status-text: '{colors.rose}'
  quiz-option-right:
    background: '{colors.panel-raised}'
    border: '3px solid {colors.mint}'
    shadow: 'none'
    icon: 'check in 30px {colors.mint} circle, {colors.edge} stroke'
    status-text: '{colors.mint}'
  quiz-option-locked:
    background: '{colors.panel}'
    foreground: '{colors.muted}'
    border: '2px solid {colors.line}'
    shadow: 'none'
  flashcard-front:
    background: '{colors.panel-raised}'
    foreground: '{colors.ink}'
    border: '3px solid {colors.edge}'
    shadow: '6px 8px 0 {colors.ink}'
    radius: '{rounded.3xl}'
    typography: '{typography.flashcard-question}'
  flashcard-back:
    background: '{colors.panel-raised}'
    border: '2.5px solid {colors.slate}'
    shadow: 'none'
    radius: '{rounded.3xl}'
    question: '{typography.body-sm}'
    answer: '{typography.answer}'
  evidence-card:
    background: '{colors.paper}'
    foreground: '{colors.paper-ink}'
    secondary: '{colors.paper-muted}'
    border: 'none'
    shadow: 'none'
    radius: '{rounded.md}'
    quote: '{typography.quote}'
    page-stamp: '2px solid {colors.paper-ink}, 8px radius, {typography.meta} weight 800'
  level-track:
    rail: '3px {colors.line}; done part {colors.ink}'
    node-todo: '10-12px circle, {colors.panel-raised} fill, 2px {colors.faint}'
    node-done-flashcard: '12px circle, {colors.ink}'
    node-current: '22-24px ring, 3px {colors.coin}, {colors.coin} dot'
    node-right: '18px {colors.mint} circle with check'
    node-wrong: '18px {colors.rose} circle with X'
  field:
    background: '{colors.panel}'
    foreground: '{colors.ink}'
    border: '2px solid {colors.field-border}'
    radius: '{rounded.md}'
    height: '{spacing.button-height}'
    label: '{typography.label}'
    hint: '{typography.meta}'
  text-area:
    background: '{colors.panel}'
    foreground: '{colors.ink}'
    border: '2px solid {colors.field-border}'
    radius: '{rounded.md}'
    min-height: 240px
    typography: '{typography.body}'
    label: '{typography.label}'
    hint: '{typography.meta}'
  field-focus:
    border: '3px solid {colors.ink}'
    ring: '{spacing.focus-ring-width} {colors.focus}, {spacing.focus-ring-gap} gap'
  field-error:
    border: '3px solid {colors.rose}'
    icon: 'warning triangle, {colors.rose} fill, {colors.edge} stroke'
    message: '{typography.body-sm} weight 600, {colors.ink}'
  dialog:
    scrim: '{colors.scrim}'
    background: '{colors.panel}'
    border: '2px solid {colors.line}'
    radius: '{rounded.2xl}'
    title: '{typography.question}'
  flame-strip:
    day: '34px circle, {colors.panel-raised} fill, 2px {colors.faint}'
    flame: '{colors.flame} flame with {colors.coin} core, {colors.edge} stroke'
    today-open: '34px circle, {colors.bg} fill, 3px dashed {colors.coin}'
    day-label: '{typography.caption-strong}, {colors.muted}'
  reward-tile:
    background: '{colors.coin}'
    foreground: '{colors.bg}'
    border: '3px solid {colors.edge}'
    shadow: 'none'
    radius: '{rounded.2xl}'
    typography: '{typography.reward}'
  streak-badge:
    background: '{colors.flame}'
    foreground: '{colors.bg}'
    border: '2px solid {colors.edge}'
    radius: '{rounded.full}'
  notice:
    background: '{colors.panel}'
    border: '2px solid {colors.line}'
    radius: '{rounded.lg}'
    title: '{typography.label} weight 800'
    body: '{typography.meta}, {colors.muted}'
  segmented-tabs:
    track: '{colors.panel}, 2px {colors.line}, {rounded.lg}'
    selected: '{colors.coin} fill, 2.5px {colors.edge}, {colors.bg} text, {rounded.sm}'
    unselected: 'transparent, {colors.ink} text'
    segment-height: '{spacing.touch-min}'
---

# AI Study Buddy — Design Spine

> Concept B, "Lommearkade" (pocket arcade), chosen by the user on 2026-12-14; A and C were rejected. Dark only. This file owns how the site looks; [EXPERIENCE.md](./EXPERIENCE.md) owns how it works. The 16 mockups in [`mockups/`](./mockups/) show the look. **If a mockup and this file disagree, this file wins.**
>
> **Process trail.** Round-1 concepts A, B and C: [`.working/concepts.html`](./.working/concepts.html) (brief: [`.working/concept-brief.md`](./.working/concept-brief.md)). Decisions: [`.memlog.md`](./.memlog.md). Review findings and fixes: [`validation-report.md`](./validation-report.md).

## Brand & Style

AI Study Buddy competes with the phone in a five- to ten-minute gap on the bus, so it borrows the tools of a small mobile game: a dark "night" canvas, chunky toy-like buttons that sit on a hard shadow, and a HUD that always shows XP, the streak and today's checkpoint. XP and the streak are the main characters.

The game frame is loud, but the evidence is quiet. The quote from the student's own notes always sits on one calm, light paper card, set in a serif with the page number as a stamp. It is the only light surface in the product. It never gets game colours, shadows or outlines. This split is the core of the brand: the game makes practice fun, and the paper card says "these are your notes, not the game".

Rules that follow from this:

- **Dark only** in v1. There is no light theme and no `prefers-color-scheme` switch.
- **Colour is never the only signal.** Right, wrong, errors and the generation label always pair a shape or icon with a word.
- **Plain web tech.** Everything here can be built with HTML, CSS and inline SVG icons. No 3D, no illustration system, no UI library.
- No look-alike of a real product or brand. "Correct" is teal (`mint`), not a familiar green, and there are no purple or blue gradients.

## Colors

All colours are tokens in the frontmatter. The hex column repeats them for reading; **if they differ, the frontmatter wins** (the same goes for the Shapes table). Contrast ratios below were measured with the WCAG 2.1 formula.

| Token | Hex | Role | Not used for |
|---|---|---|---|
| `bg` | `#101419` | Page background ("night"). Also the text colour on `coin`, `rose`, `flame` and `mint` fills. | Cards |
| `panel` | `#1C232C` | Cards, HUD, inputs, dialogs, notices | Pressable buttons |
| `panel-raised` | `#27303B` | Secondary buttons, quiz options, flashcard | Static panels |
| `line` | `#3D4957` | Borders of panels and of text-labelled utility controls, dividers, the track rail | Text, field borders, the only edge of an icon-only control |
| `slate` | `#4F5B6A` | Outline and hard shadow of secondary pressables (all text-labelled) | Text, the only edge of an icon-only control |
| `ink` | `#F6F1E7` | Main text (cream). Hard shadow under primary pressables and the flashcard front | — |
| `muted` | `#B3BDC9` | Secondary text, captions, hints | Placeholder-only text |
| `faint` | `#8B96A3` | Placeholders; border of empty flame-strip days and to-do track nodes | Body text; text on `panel-raised` (4.45:1, fails) |
| `field-border` | `#8B96A3` | Rest border of form fields (same value as `faint`) | Text |
| `coin` | `#FFC93C` | XP, primary actions, current level node, selected tab | Errors, decoration |
| `flame` | `#FF7A35` | Streak flame, "+1" streak badge, flame strip | Buttons |
| `mint` | `#3FD9C2` | Correct answers, checkpoint reached (always with a check icon) | Primary actions |
| `rose` | `#FF7A90` | Wrong answers, errors, delete (always with an X or warning icon) | Decoration |
| `focus` | `#8FD3FF` | Keyboard focus ring only | Anything else |
| `edge` | `#05070A` | 3 px outline on toy elements, icon detail | Text |
| `scrim` | `#05070A` at 78 % | Backdrop behind dialogs | — |
| `paper` | `#F6F1E7` | Evidence card surface | Any other surface |
| `paper-ink` | `#1E2329` | Text on the evidence card | — |
| `paper-muted` | `#4D5763` | Secondary text on the evidence card | — |

**Measured contrast (text needs 4.5:1, UI parts 3:1):**

| Pair | Ratio | Use |
|---|---|---|
| `ink` on `bg` / `panel` / `panel-raised` | 16.4 / 14.1 / 11.9 | Main text |
| `muted` on `bg` / `panel` / `panel-raised` | 9.7 / 8.3 / 7.0 | Secondary text |
| `bg` on `coin` | 12.0 | Primary button text, reward tile |
| `bg` on `rose` | 7.4 | Danger button text |
| `bg` on `flame` | 7.1 | "+1" badge |
| `coin` on `panel` | 10.3 | "Ikke nådd ennå" on desktop HUD, link text |
| `mint` on `panel-raised` | 7.6 | "Riktig svar" |
| `rose` on `panel-raised` | 5.4 | "Feil – ditt svar" (the lowest text pair) |
| `paper-ink` on `paper` | 14.1 | Quote |
| `paper-muted` on `paper` | 6.5 | "Stemmer ikke svaret? …" |
| `focus` on `bg` / `panel` / `panel-raised` | 11.4 / 9.8 / 8.2 | Focus ring (UI, 3:1 needed) |
| `field-border` on `bg` / `panel` | 6.2 / 5.3 | Field boundary (UI, 3:1 needed) |
| `faint` on `panel` / `panel-raised` | 5.3 / 4.45 | Placeholders on `panel`; empty-day and to-do node borders (UI, 3:1 needed); never text on `panel-raised` |
| `slate` on `bg` / `panel` | 2.7 / 2.3 | Edge of secondary pressables; allowed because every one has a visible text label |
| `line` on `bg` / `panel` / `panel-raised` | 2.0 / 1.7 / 1.5 | Panel borders and edges of text-labelled utility controls only |

**Rule for control edges (WCAG 1.4.11).** A control with a visible text label is identified by its label, so its edge may be `line` or `slate`. A form field needs a 3:1 edge (`field-border`). An icon-only control (close ✕, password eye) needs a 3:1 icon: it uses an `ink` or `muted` icon, which passes on every dark surface.

[ASSUMPTION] Field borders use `field-border` instead of the mockups' original `line` (2.0:1), so a field's edge passes the 3:1 rule for UI parts (WCAG 1.4.11). The mockups were updated to match.

## Typography

Two families, both **self-hosted**: the site serves the WOFF2 files itself instead of using Google Fonts, so no student IP address is sent to Google (NFR-6).

- **Rubik** for all UI: 800 for headings, numbers, buttons and the HUD; 700 for labels; 500–600 for body and options. Fallback: `'Rubik', 'Avenir Next', 'Segoe UI', system-ui, sans-serif`.
- **Source Serif 4** only for the quote on the evidence card, 400 weight. Fallback: `'Source Serif 4', Georgia, 'Times New Roman', serif`. The serif marks the text as "your notes".
- Load only the weights in use (Rubik 500, 600, 700, 800; Source Serif 4 400) with `font-display: swap`. The fallbacks were checked in the round-1 previews and still look right.

Ramp (phone first): `score` 64 · `reward` 44 · `page-title` 30 (36 on desktop) · `hud-number` 30 (56 on desktop) · `flashcard-question` 28 · `tile-title` 24 · `answer` 22 · `question` 21 · `card-title` 19 · `button`/`option`/`lead` 17 · `body` 16 · `label`/`body-sm` 15 · `meta` 14 · `caption` 13 · `badge` 11.

Rules:

- Sentence case everywhere. No all-caps labels.
- Use `rem` in code so text scales with browser zoom (200 % must work, see EXPERIENCE.md).
- Long Norwegian words must wrap, not overflow (`overflow-wrap: anywhere` on titles and options).
- Numbers in the HUD and on end screens use tabular figures (`font-variant-numeric: tabular-nums`).

## Layout & Spacing

4 px base scale: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48. Tight inside a group (4–12), 24–32 between groups.

- **Phone (360–767 px).** One column. Page margin `{spacing.page-margin-phone}` (20 px). The mockups use a 390 px frame (`{spacing.phone-frame}`), and every screen is designed down to 360 px (`{spacing.design-min-width}`). That token is a design target only. There is **no** CSS `min-width` on `html` or `body`, and every layout must reflow at 320 CSS px with no sideways scroll (WCAG 1.4.10). Main actions are full width and sit low on the screen, in the page flow (not fixed), so the thumb finds them and zoom does not hide content.
- **Tablet (768–1023 px).** Still one column, centred, max width 640 px. [ASSUMPTION]
- **Desktop (1024 px and up).** Mocked at 1440 × 900. Content width `{spacing.desktop-content}` (1200 px) centred, so the margin is `{spacing.page-margin-desktop}` at 1440. Home becomes two columns: the HUD column (`{spacing.hud-column-desktop}`, 360 px), a `{spacing.desktop-gutter}` (48 px) gap and the study set list (792 px). A top bar sits above every desktop page (see Components). All other pages stay one centred column, max 640 px; flashcard and quiz pages max 600 px. [ASSUMPTION]

Touch targets are at least `{spacing.touch-min}` (44 × 44 px), also for text-only controls (padding gives the hit area). Main buttons are `{spacing.button-height}` (56 px), quiz options `{spacing.option-height}` (64 px); smaller pressables such as the desktop row buttons (48 px) and tab segments are never under `{spacing.touch-min}`.

**Every height is a minimum.** Button, option, field, select, text area, action tile, PDF picker and flashcard heights in this file are built as `min-height` in `rem` with padding, so a box grows with its text at 200 % zoom or with user text spacing (WCAG 1.4.4, 1.4.12). Nothing clips.

## Elevation & Depth

There are no soft or blurred shadows. Depth is a **hard offset shadow**, and a hard shadow means "you can press this".

- **Primary pressable:** `coin` fill, 3 px `edge` outline, solid `ink` shadow offset 4 × 5 px. The flashcard front uses 6 × 8 px.
- **Secondary pressable:** `panel-raised` fill, 2.5 px `slate` outline, solid `slate` shadow offset 4 × 5 px. Quiz options before an answer use this.
- **Danger pressable:** like primary, with `rose` fill.
- **On press,** the element moves down and right onto its shadow (`{spacing.press-offset-x}` × `{spacing.press-offset-y}`) and the shadow disappears. See Motion in EXPERIENCE.md.
- **Utility controls** (back link, close ✕, tabs, "Bytt", the small "Legg til" on phone home, "Slett studiesett", "Logg ut", password eye) are pressable but minor. They have a 2 px `line` outline or underline and **no** shadow, so they never compete with the main action. Each one has a visible text label, or an accessible name and a 3:1 icon (see the control-edge rule in Colors).
- **Focus ring on pressables** sits outside the hard shadow. The cream `ink` shadow has only 1.4:1 against `focus`, so the ring must never cross it: `outline-offset` = shadow offset + `{spacing.focus-ring-gap}` (9 px on buttons and options, 12 px on the flashcard front).
- **Not pressable, so no shadow:** panels, the HUD, reward tiles, notices, the back of a flashcard and the evidence card. Quiz options lose their shadow once an answer is picked, so they read as locked.

Layering is flat: page → panel → dialog (on the `scrim`). Never more than one dialog at a time.

## Shapes

Rounded, toy-like corners. Bigger things get bigger radii.

| Token | Value | Used on |
|---|---|---|
| `rounded.xs` | 7 px | Generation label badge, keyboard key chip ("Space") |
| `rounded.sm` | 12 px | HUD pods, utility controls, letter chips, tab inside the track |
| `rounded.md` | 14 px | Buttons, fields, evidence card |
| `rounded.lg` | 16 px | Quiz options, notices, tab track |
| `rounded.xl` | 18 px | Action tiles on the study set page, end-screen panels |
| `rounded.2xl` | 20 px | Study set cards, HUD panel, dialogs, reward tile |
| `rounded.3xl` | 24 px | Flashcard, desktop HUD column |
| `rounded.pill` / `full` | 22 px / 9999 px | Intro chips on log in, streak badge, track nodes |

Icons are simple line or filled shapes on a 24 px grid with round caps and joins, 2.2–3 px strokes. The coin (two rings), flame, checkpoint flag, check, X and warning triangle are the core set.

## Components

Visual specs only. Behaviour is in EXPERIENCE.md, Component Patterns, which uses the same names in the same order: buttons, home and HUD, forms, study screens, then feedback.

**Pressable button.** Three variants: `button-primary` (coin), `button-secondary` (panel-raised) and `button-danger` (rose). Label in `button` type, an optional 20 px icon left of the label, an optional arrow right. Busy: the label changes (for example "Lager …") and the shadow goes away. Busy buttons are `aria-disabled`, never HTML `disabled`, so focus stays on them. Disabled: 50 % opacity of the fill, no shadow, `not-allowed` cursor. No v1 screen uses the disabled look; it is defined for completeness.

**Utility controls.** Two minor variants of the pressable button: `button-utility` (outlined, no shadow) and `button-quiet` (transparent, `muted` text, `line` outline; used for "Slett studiesett"). Text-only utility controls ("Hjem", "Lag en konto", desktop "Logg ut") get padding up to a 44 × 44 px hit area. Desktop "Logg ut" also gets the 2 px `line` outline.

**Action tile.** A big pressable on the study set page: 104 px tall, icon left, `tile-title` plus a `meta` line, arrow right. "Start quiz" is primary (coin), "Start kortrunde" is secondary. See [08](./mockups/08-studiesett.svg).

**HUD.** On phone home it is a full `hud-panel`: coin and XP total (`hud-number`) on the left, flame and "dager på rad" on the right, a dotted divider, then the checkpoint flag with a one-line status. On inner pages it shrinks to three `hud-pod`s at the top right: XP, streak, flag. A flashcard round shows only the streak pod; a quiz shows only the XP pod. On desktop it becomes the left column with big numbers (`hud-number-desktop`) and the flame strip. The flag has two states: an empty grey flag (`panel-raised` fill, `muted` stroke) for "not reached", and a filled `mint` flag with a check for "reached". A streak of 0 shows an outline flame in `faint`. See [03](./mockups/03-hjem-tom.svg), [04](./mockups/04-hjem.svg), [05](./mockups/05-legg-til.svg), [16](./mockups/16-hjem-desktop.svg).

**Desktop top bar.** 84 px tall across the content width, with a `line` divider below. Logo and product name on the left; username in `label` `muted` and "Logg ut" (utility control) on the right. Only at 1024 px and up. See [16](./mockups/16-hjem-desktop.svg).

**Study set card.** `study-set-card`: name (`card-title`), "15 kort · 9. des" (`meta`, `muted`), the generation label, then a row of two buttons: "Kort" (secondary, with a cards icon) and "Quiz" (primary, with a coin). Phone: stacked, and the buttons share the row 50/50. Desktop: a wide row with name and date on one line and the buttons on the right at 130 × 48 px. See [04](./mockups/04-hjem.svg), [16](./mockups/16-hjem-desktop.svg).

**Flame strip (desktop only).** `flame-strip`: seven 34 px circles in a row, labelled "ti on to fr lø sø i dag" below. A counting day shows a flame inside. A day without practice is an empty circle with a `faint` border (5.3:1 on `panel`). Today, not yet counted, is a dashed coin ring; today, counted, shows a flame. Caption: "Siste sju dager. Flamme = dagen teller." The strip has one text alternative for screen readers (EXPERIENCE.md). See [16](./mockups/16-hjem-desktop.svg).

**How-to-check strip (desktop home).** Under the study set list: a `panel` box with a 2 px dashed `line` border, `rounded.lg`, a document icon and two `meta` lines in `muted` (copy in EXPERIENCE.md). Not pressable, so no shadow. See [16](./mockups/16-hjem-desktop.svg).

**Field + error.** `field`: label above (`label`, `ink`), the field (56 px, `panel` fill, `field-border`) and an optional hint below (`meta`, `muted`). Focus: `field-focus` (ink border and a `focus` ring). Error: `field-error`, a rose border and, under the field, a warning triangle plus the message in `body-sm` 600 `ink`. The message is `ink`, not `rose`, so it stays easy to read. See [01](./mockups/01-logg-inn.svg), [02](./mockups/02-registrer.svg), [05](./mockups/05-legg-til.svg), [06](./mockups/06-legg-til-feil.svg).

**Password toggle.** A show/hide eye button inside the right end of a password field: a 44 × 44 px utility control with a `muted` eye icon (open or crossed out) and no outline of its own.

**Text area.** `text-area` for "Lim inn tekst". It looks like a field (`panel` fill, `field-border`, `rounded.md`), with the label "Notatene dine" above. `min-height` 240 px; it grows with the browser's resize handle. Text in `body`. The limits line sits below in `meta`, `muted`. Errors look like `field-error`. Not mocked; this entry is the spec.

**Select.** The language choice «Språk i notatene» on add notes is a native `<select>` styled with the `field` tokens: `panel` fill, `field-border`, `rounded.md`, 56 px, label above in `label` type. A 20 px chevron icon in `ink` sits inside the right end, and the text never runs under it. Focus uses `field-focus`. The open list is the browser's own. Not mocked; this entry is the spec.

**PDF picker.** A 72 px field with a file icon, the file name, "2,1 MB · 12 sider" and a "Bytt" utility button. See [05](./mockups/05-legg-til.svg).

**Segmented tabs.** `segmented-tabs` on add notes: "PDF" and "Lim inn tekst", built as two radio buttons (EXPERIENCE.md). The selected segment is a coin block with an `edge` outline, so it has a visible shape and not only a colour; the other is plain `ink` text. Each segment is at least `{spacing.touch-min}` tall, and its whole half of the track is the hit area. The legend "Hvordan vil du legge til notatene?" sits above in `label` type. See [05](./mockups/05-legg-til.svg) (the mockup has no legend; this file wins).

**Generation label.** `generation-label`: a 26 px outline badge plus two short lines. AI mode: badge text "KI". Made without AI: a document icon in the badge. Line 1 is `caption-strong` `ink`; line 2 is `meta` `muted` (14 px, a little larger because it carries the safety hint). It looks calm, like a fact, not an alert: no `rose`, no `coin`, no fill. At 360–390 px it wraps to two lines; the wording never changes to fit. The texts are in EXPERIENCE.md, Voice and Tone. Shown on home rows, the study set page and the top of every flashcard and quiz screen; **not** on end screens.

**Level track.** `level-track`: one node per item on a 3 px rail, spread across the full width. The done part of the rail and done flashcard nodes are `ink`. To-do nodes have a `faint` border so they stand out at 3:1. The current node is a coin ring with a coin dot. Quiz nodes show a check (`mint`) or an X (`rose`) once answered. The quiz result repeats the full track as a recap. With 15 nodes at 360 px the nodes sit about 22 px apart, which is fine because the track is display only. See [10](./mockups/10-kort-forside.svg), [13](./mockups/13-quiz.svg), [15](./mockups/15-quiz-resultat.svg).

**Flashcard.** Front: `flashcard-front`, full width, `min-height` about 450 px on phone, growing with the question. The whole front is one button with nothing focusable inside (no heading, no link). The set name sits top left and the card number top right (`meta`, `muted`). The question is centred in `flashcard-question`, followed by a dotted divider, then "Snu kortet" with a turn icon and the hint "Trykk på kortet eller [Space]" with a key chip. For screen readers, everything except the question is decoration (EXPERIENCE.md, Component Patterns). *Changed in the Story 3.1 build: the set name, the card number and the hint sit in an `aria-hidden` layer laid over the button (pointer events pass through), not inside it, so the button's visible text is only the question and axe's label-in-name rule (WCAG 2.5.3) passes. The look is the same.* Back: `flashcard-back`, with the question small and `muted` at the top, a dotted divider, then the answer in `answer` type. The evidence card sits below the flashcard, and the primary "Neste kort" button is at the bottom. See [10](./mockups/10-kort-forside.svg), [11](./mockups/11-kort-bakside.svg).

**Quiz option.** Shown in [13](./mockups/13-quiz.svg) and [14](./mockups/14-quiz-svar.svg).

| State | Look |
|---|---|
| Rest | `quiz-option`: letter chip (A, B, C) + text, secondary pressable shadow |
| Focus | `{spacing.focus-ring-width}` `focus` ring with a `{spacing.focus-ring-gap}` gap outside the shadow, border turns `ink` |
| Picked, wrong | `quiz-option-wrong`: rose border, X icon replaces the letter, second line "Feil – ditt svar" in `rose`, `meta` size (14 px) |
| Correct answer | `quiz-option-right`: mint border, check icon replaces the letter, second line "Riktig svar" in `mint`, `meta` size (14 px) |
| Picked, right | Same as correct answer, second line "Riktig – ditt svar" |
| Other, locked | `quiz-option-locked`: `panel` fill, `muted` text, letter chip kept, no shadow |

The letters A–C are labels only, not keyboard shortcuts.

**Evidence card.** `evidence-card`: `paper` surface, no shadow, no outline, no game colour. Top row: a document icon and "Sitat fra notatene dine" (`meta` 700, `paper-ink`), with the page stamp "side 6" at the right (outlined box). Then the quote in `quote` type inside «». The last line, "Stemmer ikke svaret? Notatene dine gjelder.", is `caption`, `paper-muted`. Pasted text has no page number, so the stamp is left out. See [11](./mockups/11-kort-bakside.svg), [14](./mockups/14-quiz-svar.svg).

**Notice.** `notice`: a `panel` box with an icon and a bold title, then `meta` text in `muted`. Used for the privacy notice (lock icon, "Før du laster opp"), "Slik sjekker du et kort", the "you can leave" note while waiting (info icon in `mint`) and the "fewer items" message.

**Dialog.** `dialog`: the `scrim` over the page, and a `panel` box 16 px from the screen edges on phone (max 440 px wide on desktop). Inside: a round icon badge, the title in `question` type, body text, an inner `bg` box for "what you keep", then two buttons side by side: secondary "Avbryt" and danger "Slett". See [09](./mockups/09-slett.svg).

**Lost-connection message.** Appears under the button that failed: a warning triangle (`rose` fill, `edge` stroke), the message in `body-sm` 600 `ink`, and a `button-utility` "Prøv igjen". No box around it, like a field error.

**Making a study set.** A static fanned deck of three cards (flame, mint, paper) and a striped progress bar (coin/flame hatch) with no percentage. The hatch slides for the first 5 s and then stands still (EXPERIENCE.md, Motion). See [07](./mockups/07-lager.svg).

**Reward tile and streak badge (end screens).** `reward-tile`: a coin block, not pressable, with a coin icon, "+90 XP" in `reward` type and the sum line "9 riktige × 10 XP · totalt 430 XP". `streak-badge`: a small flame-coloured pill with "+1" next to the streak number. Static confetti shapes frame the end-screen header: small squares, bars and coins in `mint`, `flame`, `coin`, `ink` and `rose` with `edge` outlines, and no ray bursts. See [12](./mockups/12-kort-ferdig.svg), [15](./mockups/15-quiz-resultat.svg).

**Intro chips (log in only).** Three non-interactive pills ("XP", "Rekke", "Sjekkpunkt") with their icons, as a teaser of the game. They have no shadow and no values. See [01](./mockups/01-logg-inn.svg).

## Do's and Don'ts

| Do | Don't |
|---|---|
| Put a hard shadow only on things you can press | Put shadows on panels, the HUD, reward tiles or the evidence card |
| Keep the evidence card plain paper: serif quote, page stamp, no game colour | Add confetti, coins, outlines or a shadow near the quote |
| Pair every state colour with an icon and a word | Show right, wrong or errors by colour alone |
| Use `coin` for XP and the one main action on a screen | Use two coin-coloured buttons next to each other in one decision (end screens use coin + secondary) |
| Keep the generation label calm and the same everywhere | Style the label as a warning, or shorten its words to fit |
| Show the focus ring in `focus` blue on every focusable element | Remove outlines, or use the focus colour for anything else |
| Self-host Rubik and Source Serif 4 | Load fonts from Google Fonts or another CDN |
| Stay dark only | Add a light theme or follow `prefers-color-scheme` |
| Use `field-border` for field edges, and a 3:1 icon on icon-only controls | Use `line` or `slate` as the only edge of a field or an icon-only control |
| Keep the flame strip on desktop home only | Show the flame strip on phone or on other pages |
