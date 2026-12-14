---
name: AI Study Buddy
status: draft
created: 2026-12-14
updated: 2026-12-14
design: ./DESIGN.md
sources:
  - ../../prds/prd-ai-study-buddy-2026-12-06/prd.md
---

# AI Study Buddy — Experience Spine

> How the site works: screens, words, states, interaction, accessibility and journeys. [DESIGN.md](./DESIGN.md) owns how it looks. Requirements are cited by their PRD id (FR-n, NFR-n, UJ-n) and not repeated here. The mockups in [`mockups/`](./mockups/) are illustrations. **If a mockup and this file disagree, this file wins.**

## Foundation

- **Form factor:** a website, not an app. Mobile-first (phones are the main device, PRD section 2), and it works from 360 px wide to desktop with touch, mouse and keyboard (NFR-8).
- **Theme:** dark only. No light theme, no `prefers-color-scheme` switch.
- **UI system:** none assumed. Plain HTML, CSS and inline SVG icons; no component library. The architecture step picks the framework. Native HTML elements come first (`button`, `a`, `form`, `label`, `dialog`), so keyboard and screen reader support come for free.
- **Visual reference:** DESIGN.md, concept B "Lommearkade". Tokens are cited by path in curly braces, for example {colors.coin}.
- **Language:** the whole interface is Norwegian Bokmål (NFR-12). Items keep the language of the notes (FR-12).
- **Server-rendered truth:** XP, streak, counting days and scores come from the server (NFR-7). The page never shows a number the server has not confirmed.

## Information Architecture

Eight screens and two end screens (PRD 4.8), plus two fallback pages and two dialogs. Routes are a proposal for the architecture step. [ASSUMPTION]

| Screen | Route | Reached from | What is on it | Mock |
|---|---|---|---|---|
| Log in | `/logg-inn` | Start when logged out; after log out | Logo, one-line pitch, intro chips, username, password, "Logg inn", link "Lag en konto" | [01](./mockups/01-logg-inn.svg) |
| Sign up | `/registrer` | "Lag en konto" | Username (with rule hint), password (with rule hint), confirm password, "Lag konto", back link to log in | [02](./mockups/02-registrer.svg) |
| Home | `/` | After log in or sign up; "Hjem" link on every inner page | HUD panel (XP, streak, checkpoint), list of study sets newest first, "Legg til" / "Legg til notater", "Logg ut". Empty state when there are no sets. Desktop adds the flame strip and a "how to check a card" strip. | [03](./mockups/03-hjem-tom.svg), [04](./mockups/04-hjem.svg), [16](./mockups/16-hjem-desktop.svg) |
| Add notes | `/legg-til` | "Legg til" on home | Tabs "PDF" / "Lim inn tekst", name field, PDF picker or text area, limits line, privacy notice for the current mode, "Lag studiesett" | [05](./mockups/05-legg-til.svg), [06](./mockups/06-legg-til-feil.svg) |
| Making a study set | `/lager/{id}` | "Lag studiesett" | Deck animation, set name, moving bar, time waited, max wait (AI mode only), "you can leave" notice, "Gå til hjem" | [07](./mockups/07-lager.svg) |
| Study set page | `/studiesett/{id}` | Opens by itself when the set is ready; card title on home | Name, item count and date, generation label, "fewer items" notice when it applies, "Start quiz", "Start kortrunde", "Slik sjekker du et kort", "Slett studiesett" | [08](./mockups/08-studiesett.svg) |
| Delete dialog | over the study set page | "Slett studiesett" | What is deleted, what is kept, "Avbryt", "Slett" | [09](./mockups/09-slett.svg) |
| Flashcard round | `/studiesett/{id}/kort` | "Kort" on home; "Start kortrunde" | Close ✕, "Kort 3 av 15", streak pod, level track, generation label, flashcard, evidence card after turning, "Neste kort" | [10](./mockups/10-kort-forside.svg), [11](./mockups/11-kort-bakside.svg) |
| Flashcard end screen | same route, after the last card | Last "Fullfør runden" | "Runden er ferdig!", full track, checkpoint reached, streak with "+1" when it went up, no-XP note, "Ta quizen", "Til hjem". No generation label. | [12](./mockups/12-kort-ferdig.svg) |
| Quiz | `/studiesett/{id}/quiz` | "Quiz" on home; "Start quiz"; "Ta quizen" | Close ✕, "Spørsmål 5 av 12", XP pod, level track, generation label, question, three options, feedback, evidence card, "Neste spørsmål" | [13](./mockups/13-quiz.svg), [14](./mockups/14-quiz-svar.svg) |
| Quiz end screen | same route, after the last answer | "Se resultatet" | "Quiz fullført!", score, recap track, reward tile (+XP and new total), streak, checkpoint, "Til hjem", "Ta quizen igjen". No generation label. | [15](./mockups/15-quiz-resultat.svg) |
| Leave round dialog | over flashcard round or quiz | Close ✕ | What is lost, "Fortsett", "Avslutt" [ASSUMPTION] | spine only |
| Not found | any unknown address, or another student's set (FR-4) | Typed or old link | Message and "Til hjem" (or "Til innlogging" when logged out) | spine only |
| Crash fallback | any server error | — | Message, "Prøv igjen", "Til hjem" (NFR-11) | spine only |

**Navigation.** There is no menu and no tab bar; the site is small. Every inner page has a back link "Hjem" at the top left. Flashcard and quiz pages have a close ✕ instead, which opens the leave round dialog. The browser back button always works and never shows a crash page (NFR-11).

**HUD on logged-in pages.** Every page after log in shows the HUD ({components.hud-panel} on home, {components.hud-pod} elsewhere):

- Home: full panel with XP total, streak, and today's checkpoint with one line of status.
- Add notes, making, study set page, dialogs: three pods (XP, streak, checkpoint flag).
- Flashcard round: streak pod only. Quiz: XP pod only. The pods show the values from when the round started; they do not change during the round.
- End screens: no pods; the new values are the content.
- The HUD is display only. It is not a link and not a button.

**Logged-out pages** (log in, sign up, not found when logged out) have no HUD.

## Voice and Tone

Microcopy rules. Brand posture lives in DESIGN.md, Brand & Style.

- Short, plain sentences in Bokmål. "Du" form. No exclamation marks except the two end-screen titles.
- Errors say **what is wrong** and **what to do**, in that order. Never a code, a stack trace, a file path or the word "error".
- The game voice is for rewards. The evidence voice is neutral: "Notatene dine gjelder."
- Numbers are concrete: "15 kort", "9 av 12", "+90 XP", "7 dager på rad".
- "KI" in the UI, never "AI" (except the product name).

| Do | Don't |
|---|---|
| «Vi fant ingen tekst i PDF-en.» | «Feil 422: ugyldig fil» |
| «Ingenting er lagret.» | «Opplastingen mislyktes.» |
| «Har ventet 0:24» · «Opptil 1:30 med KI» | «Ca. 2 min igjen» or a fake percentage |
| «Feil – ditt svar» with an X icon | Red colour alone |
| «Stemmer ikke svaret? Notatene dine gjelder.» | «KI-en har alltid rett» or no hint at all |

**[ASSUMPTION] All copy in the tables below is drafted for review.** The user confirms or changes it before the stories are written. `{n}` and `{navn}` are filled in by the site.

### Generation labels (FR-14)

Two lines: line 1 bold, line 2 muted. The badge shows "KI" for AI mode and a document icon otherwise.

| Case | Line 1 | Line 2 |
|---|---|---|
| AI mode | Laget av KI. | Kan inneholde feil – sjekk sitatet. |
| No AI key (test mode) | Laget uten KI (testmodus). | Ingen KI-nøkkel er satt opp. |
| AI service refused the request | Laget uten KI. | KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp. |
| AI service gave no answer in time | Laget uten KI. | KI-tjenesten svarte ikke i tide. |
| AI gave no usable items | Laget uten KI. | KI-en ga ingen kort vi kunne bruke. |
| Sample notes for the test user (FR-3) | Laget uten KI – eksempelnotater. | *(none)* |

### Upload errors (FR-9)

Shown under the PDF picker or the text area, with a warning icon. Every message ends with «Ingenting er lagret.» on its own line.

| Case | What is wrong | What to do |
|---|---|---|
| Not a PDF | Filen er ikke en PDF. | Velg en PDF-fil, eller lim inn teksten under «Lim inn tekst». |
| PDF without selectable text (scanned) | Vi fant ingen tekst i PDF-en. | Den ser ut til å være skannet. Åpne notatene i Word eller Google Docs, lagre som PDF og last opp den filen. |
| Damaged PDF | Vi klarte ikke å åpne PDF-en. Den kan være skadet. | Lagre notatene som PDF på nytt og last opp den nye filen. |
| Password-protected PDF | PDF-en er låst med passord. | Lagre en kopi uten passord og last opp den. |
| Over 10 MB | Filen er for stor. Grensen er 10 MB. | Lagre PDF-en i mindre størrelse, eller del den opp. |
| Over 30 pages | PDF-en har {n} sider. Grensen er 30 sider. | Del notatene opp i flere filer og last opp én om gangen. |
| No file chosen | Du har ikke valgt en fil. | Velg en PDF-fil først. |
| Empty pasted text | Tekstfeltet er tomt. | Lim inn notatene dine først. |
| Pasted text over 15 000 words | Teksten har {n} ord. Grensen er 15 000 ord. | Del teksten opp og lag ett studiesett for hver del. |
| No item can be made | Vi klarte ikke å lage noen kort fra disse notatene. | Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat. |
| Name too long (NFR-11) | Navnet er for langt. | Bruk høyst 80 tegn. [ASSUMPTION: limit not in PRD] |

### Fewer items (FR-13, FR-18)

A notice on the study set page, under the generation label. Info style, not an error.

| Case | Copy |
|---|---|
| Little text (both modes) | Vi laget {n} kort. Notatene hadde ikke nok tekst til flere. |
| AI mode, some items failed the checker | Vi laget {n} kort. De andre forslagene fra KI-en hadde sitater vi ikke fant i notatene, så vi tok dem bort. |

### Privacy notices (FR-8)

Notice title «Før du laster opp», above «Lag studiesett».

| Mode | Copy |
|---|---|
| AI mode | Teksten i notatene sendes til OpenRouter i USA, utenfor EØS, og videre til en KI-leverandør. Vi ber dem om ikke å lagre teksten og ikke trene på den. Noen leverandører kan likevel lagre den en kort tid for å oppdage misbruk, så vi kan ikke garantere det. Ikke legg inn sensitive personopplysninger, opplysninger om andre eller stoff du ikke har lov til å dele. |
| Test mode | Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI. |

### Other screens and messages

| Where | Copy |
|---|---|
| Empty home, heading | Første steg: notatene dine |
| Empty home, body | Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet fra notatene det bygger på. |
| Empty home, steps | 1 Legg til notater – PDF med tekst eller innlimt tekst · 2 Øv med kort eller quiz – Fem minutter holder · 3 Samle XP og bygg rekke – 10 XP per riktig quizsvar |
| Empty home, checkpoint line | Lag ditt første studiesett for å starte. |
| HUD, not reached (streak > 0) | Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde i dag gir {n+1} på rad. |
| HUD, not reached (streak 0) | Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde starter en ny rekke. |
| HUD, desktop, not reached | Dagens sjekkpunkt · Ikke nådd ennå · Fullfør én quiz eller én kortrunde i dag, så går rekken opp til {n+1}. · Dager regnes i norsk tid. Rekken går ned til 0 hvis en hel dag går uten øving. |
| HUD, reached | Dagens sjekkpunkt: nådd · I dag teller for rekken. |
| Making, AI mode | Lager studiesettet · KI-en lager kort og quiz fra notatene, og vi sjekker at hvert sitat står i teksten. · Har ventet {m:ss} · Opptil 1:30 med KI |
| Making, test mode | Lager studiesettet · Vi lager kort og quiz fra setninger i notatene. · Har ventet {m:ss} |
| Making, leave note | Du kan gå fra siden. Studiesettet dukker opp på hjemsiden når det er klart. |
| Delete dialog | Slette studiesettet? · «{navn}», notatene og de {n} kortene blir slettet for godt. · Du beholder XP og rekken. {xp} XP og {streak} dager på rad endres ikke. · [Avbryt] [Slett] |
| Leave round dialog [ASSUMPTION] | Avslutte runden? · Ingenting blir lagret. Neste gang starter du på kort 1. (quiz: «…på spørsmål 1, og du får ingen XP for denne runden.») · [Fortsett] [Avslutt] |
| Log in error (FR-2) | Feil brukernavn eller passord. |
| Sign up, username taken | Brukernavnet er tatt. Velg et annet. |
| Sign up, username invalid | Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _. |
| Sign up, password short | Passordet må ha minst 8 tegn. |
| Sign up, passwords differ | Passordene er ikke like. Skriv det samme passordet i begge feltene. |
| Logged out / session ended | Du er logget ut. Logg inn for å fortsette. |
| Not found (NFR-11, FR-4) | Vi finner ikke denne siden. · Adressen finnes ikke, eller siden er ikke din. · [Til hjem] |
| Crash fallback (NFR-11) | Noe gikk galt hos oss. · Det var ikke din feil. Prøv igjen, eller gå til hjem. · [Prøv igjen] [Til hjem] |
| Lost connection during a round | Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen. · [Prøv igjen] |
| Quiz feedback, screen reader | Riktig. · Feil. Riktig svar er: {svar}. |
| Flashcard end, no XP | Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene. |
| End screens, streak line | Kom tilbake i morgen for dag {n+1}. |

## Component Patterns

Behaviour. Visual specs are in DESIGN.md, Components.

| Component | Use | Behaviour rules |
|---|---|---|
| HUD | All logged-in pages | Display only. Values come from the server on page load. The checkpoint flag reads FR-26 for today in Europe/Oslo time. The streak follows FR-27, so it can show 6 in the morning before today counts. |
| Study set card | Home | The title links to the study set page. "Kort" starts a flashcard round, "Quiz" starts a quiz, both directly. Sets that are still being made are not listed (FR-15). Newest first (FR-28). |
| Pressable button | Everywhere | Real `<button>` or `<a>`. One primary per screen or per decision. While a request runs, the button is busy: label changes, it ignores more presses, focus stays on it. |
| Utility controls | Back link, close ✕, tabs, "Bytt", "Logg ut", "Slett studiesett" | Always a visible text label, or an accessible name for ✕ ("Avslutt runden"). |
| Action tile | Study set page | "Start quiz" and "Start kortrunde" are big buttons that start the round at once. The meta line states the count and the reward rule ("15 spørsmål · 10 XP per riktig svar", "15 kort · teller for rekken"). |
| Making progress bar | Making screen | Moves without a percentage, because the real progress is unknown. Paired with "Har ventet {m:ss}". Hidden from screen readers; the live region speaks instead. |
| Intro chips | Log in | Decorative teaser, not controls. Not focusable, `aria-hidden`. |
| Segmented tabs | Add notes | Two radio-like choices. Switching keeps the name field. Switching from text to PDF keeps the pasted text until the page is left. The privacy notice does not change with the tab; it changes with the mode. |
| Field + error | All forms | Label above, hint below. Errors are checked on submit, not while typing. On submit with errors, focus moves to the first field with an error. A field keeps its value after an error, except passwords (FR-1 keeps the username). |
| PDF picker | Add notes | Native file input styled as the 72 px field. Accepts `.pdf`. After choosing, shows file name, size and page count if the browser can tell; the server checks the limits (NFR-7). "Bytt" opens the file dialog again. |
| Generation label | Home rows, study set page, top of flashcard and quiz screens | Text is fixed per case (Voice and Tone). Never on end screens. Never hidden, never collapsed. |
| Evidence card | Flashcard back, quiz after answering | Appears only after the answer is shown, never before. The quote is shown as plain text (NFR-7). Page stamp only when the notes are a PDF (FR-11). |
| Level track | Flashcard round, quiz, quiz end screen | Display only. Not clickable; you cannot jump to a card. Has a text twin: "Kort 3 av 15" / "Spørsmål 5 av 12". |
| Flashcard | Flashcard round | The front is one big button. Tap, click, Enter or Space turns it (FR-21). Turning is one-way; the back stays until "Neste kort". |
| Quiz option | Quiz | Three options in the fixed, seeded order (FR-10): the same order every time and in every state. First pick locks all three (FR-23). |
| Notice | Add notes, making, study set page | Static text. Not dismissible. |
| Dialog | Delete, leave round | Native `<dialog>` as a modal. Focus starts on the safe choice ("Avbryt" / "Fortsett"). Esc and the safe button close it with no change. Focus returns to the button that opened it. Never two dialogs at once. |
| Flame strip | Desktop home only | Display only. Seven days ending today, from stored counting days (FR-26, FR-28 Should). |
| Reward tile, streak badge | End screens | Display only. "+1" shows only when the streak went up with this round. |

## State Patterns

| Surface | State | Treatment |
|---|---|---|
| Home | Empty (no sets) | Empty-home copy, three-step path, one primary "Legg til notater". HUD shows 0 XP and 0 days ([03](./mockups/03-hjem-tom.svg)). |
| Home | Filled | HUD + list newest first ([04](./mockups/04-hjem.svg)). |
| Home | A set is being made | Not listed until complete (FR-15). No placeholder row. [ASSUMPTION] |
| Log in / sign up | Error | Log in: one message above the button, not tied to one field (FR-2). Sign up: message under the field it belongs to ([02](./mockups/02-registrer.svg)). |
| Log in / sign up | Submitting | Button busy ("Logger inn …" / "Lager konto …"). |
| Add notes | Default | PDF tab selected, privacy notice for the current mode ([05](./mockups/05-legg-til.svg)). |
| Add notes | Upload error | Field border rose, message with icon under the field, «Ingenting er lagret.», form keeps name and mode ([06](./mockups/06-legg-til-feil.svg)). |
| Add notes | Submitting | "Lag studiesett" busy ("Sender …"), then the making screen opens. |
| Making | Waiting | Bar moves without a percentage; time waited counts up each second ([07](./mockups/07-lager.svg)). |
| Making | Ready | Study set page opens by itself (FR-15). |
| Making | Fallback happened | No special state; the set opens with its fallback label (FR-18). |
| Making | Left or reloaded | Leaving is safe. Reloading `/lager/{id}` shows the same wait, or the study set page if it is ready. No second set (FR-15). |
| Making | Failed (no items at all) | Back to add notes with the "No item can be made" message and «Ingenting er lagret.» |
| Study set page | Normal | Tiles, how-to-check notice ([08](./mockups/08-studiesett.svg)). |
| Study set page | Fewer than 10 items | "Fewer items" notice under the label (FR-13). |
| Study set page | Deleting | Dialog ([09](./mockups/09-slett.svg)); "Slett" busy; then home with the set gone. |
| Flashcard round | Front | Hint shown; no "Neste" yet ([10](./mockups/10-kort-forside.svg)). |
| Flashcard round | Back | Answer, evidence card, "Neste kort" ([11](./mockups/11-kort-bakside.svg)). On the last card the button reads "Fullfør runden". |
| Flashcard end | Done | Checkpoint reached, streak (+1 if it went up), no XP ([12](./mockups/12-kort-ferdig.svg)). |
| Quiz | Question | Options pressable, hint "Velg ett svar. Du kan ikke endre det etterpå." ([13](./mockups/13-quiz.svg)). |
| Quiz | Answered, wrong | Picked option "Feil – ditt svar" with X; correct option "Riktig svar" with check; third option locked; evidence card; "Neste spørsmål" ([14](./mockups/14-quiz-svar.svg)). |
| Quiz | Answered, right | Picked option "Riktig – ditt svar" with check; other two locked; evidence card; "Neste spørsmål". |
| Quiz | Last question answered | Button reads "Se resultatet". |
| Quiz end | Done | Score, recap track, +XP tile with sum and new total, streak, checkpoint ([15](./mockups/15-quiz-resultat.svg)). |
| Quiz end | 0 correct | Same screen; tile reads "+0 XP"; the round still counts for the streak (FR-26). |
| Flashcard / quiz | Reload or back button mid-round | Nothing saved. The round starts again at card or question 1 (FR-22, FR-23). No crash page (NFR-11). |
| Flashcard / quiz | Connection lost on an action | The "lost connection" message under the button, with "Prøv igjen". The current card or answer stays on screen. |
| Flashcard / quiz | Reload on the end screen | Results are already saved. The page shows the study set page instead of starting a round. [ASSUMPTION] |
| Any page | Unknown address, or someone else's set | Not-found page (FR-4, NFR-11). |
| Any page | Server error | Crash fallback page; message and a way home (NFR-11). |
| Any logged-in page | Session ended | Redirect to log in with "Du er logget ut. Logg inn for å fortsette." (FR-2). |

## Interaction Primitives

- **Tap, click, Enter, Space.** Every control works with all four where the platform allows. The flashcard front turns on tap, click, Enter or Space (FR-21).
- **"Neste" appears only after the back is shown.** Before that the button is not in the page at all, so it cannot be tabbed to (FR-21). In a quiz, "Neste spørsmål" appears only after an answer.
- **The answer locks.** The first pick is final. The options become `aria-disabled="true"` (not removed), so focus is not lost, and later presses do nothing (FR-23).
- **Double-click safety.** Every button that sends something to the server ignores presses while busy. "Lag studiesett" can never make two sets, even after a reload (FR-15). "Neste" ignores a second press until the next card is shown. "Slett" in the dialog acts once.
- **No keyboard shortcuts** beyond Tab, Shift+Tab, Enter, Space and Esc. Quiz keys 1–3 were rejected; letters A–C are labels only.
- **No swiping, no drag, no long-press.** Everything is a press.
- **Esc** closes the open dialog. On a flashcard or quiz page with no dialog open, Esc does nothing.

## Motion

Light motion (user decision, 2026-12-14). Three moments only. No sound.

| Moment | What moves | Duration |
|---|---|---|
| Pressable buttons | On press, the button moves `{spacing.press-offset-x}` × `{spacing.press-offset-y}` down onto its shadow, and the shadow goes away; it springs back on release | 80 ms in, 120 ms out, ease-out |
| Flashcard flip | The card turns around its vertical axis (or scales to zero width and back) to show the back; the evidence card fades in after it | 300 ms flip, 150 ms fade |
| Level complete (quiz end) | Confetti falls once; the "+90 XP" tile pops from 90 % to 100 % size; the "+1" streak badge pops 150 ms later | 900 ms confetti, 250 ms pop |

The flashcard end screen uses the static confetti and the "+1" pop, not the falling confetti. [ASSUMPTION]

**Reduced motion.** With `prefers-reduced-motion: reduce`, all three are off: buttons change without moving, the back of the card replaces the front at once, and the end screen shows static confetti with no pop. The making screen's bar stops moving and the text "Har ventet" still counts up.

**Never:** looping animations on the home page, count-up number animations that delay the real value, shaking on wrong answers, page transitions.

## Accessibility Floor

Behaviour that meets NFR-9 (basic WCAG 2.1 AA). Colour contrast is in DESIGN.md, Colors.

- **Keyboard only.** UJ-1, UJ-2 and UJ-3 can be done with the keyboard alone. Tab order follows reading order on every screen.
- **Focus ring.** Every focusable element shows a 3 px `{colors.focus}` ring with a `{spacing.focus-ring-gap}` gap, using `:focus-visible`. Never removed.
- **Focus moves on purpose.**
  - New page: focus starts at the top (normal page load). The page `<h1>` is the screen name.
  - New flashcard or quiz question: focus moves to the question heading.
  - Flashcard turned: focus moves to the answer text, so it is read next; Tab then reaches the evidence card and "Neste kort".
  - Quiz answered: focus stays on the picked option (it stays focusable via `aria-disabled`); Tab reaches "Neste spørsmål".
  - Form error: focus moves to the first field with an error.
  - Dialogs: see Component Patterns.
- **Live regions.** One polite live region per play screen:
  - Right or wrong: "Riktig." or "Feil. Riktig svar er: {svar}." right after the pick.
  - Progress: "Kort 4 av 15" / "Spørsmål 6 av 12" when the next one loads.
  - Busy and wait: "Lager studiesettet" once, then "Studiesettet er klart" (not every second).
  - Upload and form errors use `role="alert"` once on submit.
- **Labels tied to errors.** Every field has a visible `<label>`. Hints and errors are linked with `aria-describedby`, and a field with an error has `aria-invalid="true"`.
- **Not by colour alone.** Right, wrong, errors and the generation label always have an icon and a word. Track nodes have the text twin "Spørsmål 5 av 12".
- **Icons.** Icon-only controls have an accessible name ("Avslutt runden", "Vis passord"). Decorative icons and confetti are `aria-hidden`. The KI badge has the label text next to it, so the badge itself is hidden from screen readers.
- **HUD for screen readers.** Read as one sentence, for example "340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd."
- **Touch targets** at least `{spacing.touch-min}` (44 × 44 px) (NFR-9, stricter than AA).
- **200 % zoom.** All screens work at 200 % zoom and at 320 CSS px reflow with no sideways scroll. Buttons stay in the page flow (not fixed), so nothing covers content. Text sizes use `rem`.
- **Language.** `<html lang="nb">`. Items keep the notes' language; whether to mark item text with its own `lang` is open (see Open Questions).
- **Checked by** an automated accessibility checker and a manual keyboard test, logged in the manual test log (NFR-9).

## Responsive & Platform

| Width | Behaviour |
|---|---|
| 360–767 px (phone) | One column. Full HUD panel on home, pods elsewhere. Full-width main buttons low on the page. Study set cards stacked with two buttons in a row. No flame strip. |
| 768–1023 px (tablet) | One centred column, max 640 px. Same as phone otherwise. No flame strip. [ASSUMPTION] |
| 1024 px and up (desktop) | Top bar with logo, username and "Logg ut". Home: HUD column on the left with the **seven-day flame strip** (desktop only, FR-28 Should) and the streak rules in small text; study sets as wide rows on the right; "Legg til notater" as a primary button top right; a dashed "how to check a card" strip under the list. Other pages: one centred column ([16](./mockups/16-hjem-desktop.svg)). |

- Works in one current desktop and one current phone browser (Chrome on a laptop, Safari on an iPhone), with touch, mouse and keyboard (NFR-8).
- Phones reach the site over the same Wi-Fi as the computer that runs it (PRD 6.2). Nothing in the UX depends on being online beyond that local connection.
- The "Space" hint on the flashcard front shows only when a hover-capable pointer is present (`@media (hover: hover)`); phones show "Trykk på kortet". [ASSUMPTION]

## Inspiration & Anti-patterns

Rejected in the UX step (memlog, 2026-12-14):

- **Concepts A "Papir" and C "Avgang"** as directions. Their SVGs stay in `.working/` as process evidence.
- **Quiz keys 1–3** (from C). Rejected; Tab, Enter and Space are enough.
- **Generation label on end screens** (from A and C). Rejected; the label sits on every screen where items are shown.
- **"ca. N min" per study set** (from C). Rejected; the only time shown is the honest wait on the making screen.
- **Light theme.** Rejected for v1; dark only.
- **Sound, heavy motion.** Rejected; light motion only.

## Key Flows

Journeys use the PRD names (section 2.3). Screen numbers point to the mockups.

### UJ-1. Sara turns a week of lecture notes into flashcards.

1. Sara opens the link on her phone and lands on log in ([01](./mockups/01-logg-inn.svg)). She taps "Lag en konto".
2. She fills in sign up ([02](./mockups/02-registrer.svg)) and taps "Lag konto". She is logged in.
3. Home is empty ([03](./mockups/03-hjem-tom.svg)): 0 XP, 0 days, "Første steg: notatene dine". She taps "Legg til notater".
4. On add notes ([05](./mockups/05-legg-til.svg)) she keeps the PDF tab, names the set "Farmakologi uke 3", picks her 14-page PDF, reads "Før du laster opp" and taps "Lag studiesett".
5. The making screen ([07](./mockups/07-lager.svg)) shows the deck, "Har ventet 0:24" and "Opptil 1:30 med KI".
6. The study set page opens by itself ([08](./mockups/08-studiesett.svg)): 15 kort, "Laget av KI. Kan inneholde feil – sjekk sitatet." She taps "Start kortrunde".
7. Card by card ([10](./mockups/10-kort-forside.svg) → [11](./mockups/11-kort-bakside.svg)) she turns the card, reads the answer and the quote on "side 6", and checks one quote against her PDF.
8. **Climax:** after the last card she taps "Fullfør runden". The end screen ([12](./mockups/12-kort-ferdig.svg)) shows "Runden er ferdig!", "Dagens sjekkpunkt nådd" and a streak of 1 with "+1".

Failure: her next file is scanned. Add notes shows "Vi fant ingen tekst i PDF-en." with what to do and «Ingenting er lagret.» ([06](./mockups/06-legg-til-feil.svg)). The form keeps the name.

### UJ-2. Jonas keeps the streak going on the bus.

1. Jonas opens the site; he is still logged in. Home ([04](./mockups/04-hjem.svg)) shows "6 dager på rad" and "Dagens sjekkpunkt: ikke nådd".
2. He taps "Quiz" on "Mikroøkonomi – elastisitet". The quiz opens at "Spørsmål 1 av 12" with the generation label at the top ([13](./mockups/13-quiz.svg)).
3. For each question he taps one of three options. The answer locks, and the site shows right or wrong in words and icons, the correct answer and the quote with its page ([14](./mockups/14-quiz-svar.svg)).
4. One question looks odd. The quote on "side 4" shows the question got the notes wrong; the label at the top reminds him that AI items can contain errors.
5. He taps "Neste spørsmål" each time. After question 12 he taps "Se resultatet".
6. **Climax:** the end screen ([15](./mockups/15-quiz-resultat.svg)): "9 av 12", the "+90 XP" tile pops with "totalt 430 XP", the streak shows 7 with "+1", and the checkpoint is reached.

Failure: the bus arrives after question 8 and Jonas closes the browser. Nothing is saved; home still says "ikke nådd"; the next quiz starts at question 1. If he uses the close ✕ instead, the leave round dialog says the same before he leaves.

### UJ-3. Kari, an examiner, runs the site from the README.

1. Kari starts the site in test mode with no key, following the README, and logs in as the test user ([01](./mockups/01-logg-inn.svg)).
2. Home ([04](./mockups/04-hjem.svg)) already lists "Eksempelnotater" with "Laget uten KI – eksempelnotater."
3. She taps "Legg til". Add notes shows the **test-mode** privacy notice: "Notatene sendes ikke til noen KI-tjeneste." She uploads the Nynorsk sample PDF.
4. The making screen shows the test-mode text with no max wait. The study set page opens with "Laget uten KI (testmodus). Ingen KI-nøkkel er satt opp."
5. In a flashcard round she opens the PDF beside the site and finds each quote on the page the evidence card names.
6. **Climax:** she takes the quiz; the end screen shows the XP earned and the streak going up, which proves the full loop works without an AI key.

Edge case: the two-page sample PDF gives a set with a "Vi laget {n} kort. Notatene hadde ikke nok tekst til flere." notice on the study set page.

### UJ-4. Jonas's upload falls back to test mode.

1. Jonas adds new notes on add notes ([05](./mockups/05-legg-til.svg)); the site is in AI mode, so he sees the AI-mode privacy notice.
2. The making screen ([07](./mockups/07-lager.svg)) shows the normal wait. Behind the scenes OpenRouter refuses the key (no credit), and the site makes the set in test mode at once (FR-18).
3. **Climax:** the study set page opens as normal, but its label reads "Laget uten KI. KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp." Jonas sees why, and the fallback is never silent.
4. He practises as normal; flashcards and the quiz look and work the same as in AI mode (FR-20).

## Open Questions

1. **All [ASSUMPTION] copy** in Voice and Tone needs the user's review, mainly the generation labels and the upload errors.
2. **Privacy notice in the mocks.** Mocks [05](./mockups/05-legg-til.svg) and [06](./mockups/06-legg-til-feil.svg) show a shorter text that leaves out "utenfor EØS", the abuse-retention caveat, other people's data and material you may not share (all required by FR-8). The spine copy wins; the notice box will be about three lines taller when built.
3. **Max length of a study set name.** NFR-11 covers "very long names" but the PRD gives no limit. Proposed: 80 characters.
4. **`lang` on item text.** Items in English or Nynorsk inside an `nb` page may be read with the wrong voice. The PRD has no language detection (FR-12). Leave it as is, or store the language per study set?
5. **Routes.** The paths in Information Architecture are proposals for the architecture step.
6. **End-screen reload.** Proposed: a reload after the end screen shows the study set page. The architecture step decides how the result is kept.
7. **Leave round dialog.** Not in the PRD or the mocks. Proposed to stop a lost round by mistake; confirm or drop.
8. **Tablet and desktop widths** for pages other than home are proposals (max 640 px, 600 px for play screens).
