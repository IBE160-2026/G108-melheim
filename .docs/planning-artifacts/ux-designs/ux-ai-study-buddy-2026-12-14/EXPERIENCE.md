---
name: AI Study Buddy
status: final
created: 2026-12-14
updated: 2026-12-14
design: ./DESIGN.md
sources:
  - ../../prds/prd-ai-study-buddy-2026-12-06/prd.md
  - ../../briefs/brief-ai-study-buddy-2026-09-27/brief.md
---

# AI Study Buddy — Experience Spine

> How the site works: screens, words, states, interaction, accessibility and journeys. [DESIGN.md](./DESIGN.md) owns how it looks. Requirements are cited by their PRD id (FR-n, NFR-n, UJ-n) and not repeated here. The mockups in [`mockups/`](./mockups/) are illustrations. **If a mockup and this file disagree, this file wins.**
>
> **Process trail.** Round-1 concepts A, B and C: [`.working/concepts.html`](./.working/concepts.html) (brief: [`.working/concept-brief.md`](./.working/concept-brief.md)). The user chose B on 2026-12-14; A and C were rejected. Every decision, with the user's prompts: [`.memlog.md`](./.memlog.md). Review findings and fixes: [`validation-report.md`](./validation-report.md).

## Foundation

- **Form factor:** a website, not an app. Mobile-first (phones are the main device, PRD section 2), and it works from 360 px wide to desktop with touch, mouse and keyboard (NFR-8).
- **Theme:** dark only. No light theme, no `prefers-color-scheme` switch.
- **UI system:** none assumed. Plain HTML, CSS and inline SVG icons; no component library. The architecture step picks the framework. Native HTML elements come first (`button`, `a`, `form`, `label`, `input type="radio"`, `dialog`), so keyboard and screen reader support comes for free.
- **Visual reference:** DESIGN.md, concept B "Lommearkade". Tokens are cited by path in curly braces, for example {colors.coin}.
- **Language:** the whole interface is Norwegian Bokmål (NFR-12). Items keep the language of the notes (FR-12).
- **Server-rendered truth:** XP, streak, counting days and scores come from the server (NFR-7). The page never shows a number the server has not confirmed.

**Terms.** The spines use a few words that the PRD glossary does not. Each means the same as its PRD term:

| Spine term | PRD term (glossary or FR) | UI word |
|---|---|---|
| checkpoint | whether today is a counting day (FR-26, FR-28) | «Dagens sjekkpunkt: nådd / ikke nådd» |
| rekke | streak (FR-27) | «{n} dager på rad», «Rekke» |
| kort (as a count) | item | «15 kort» |
| evidence card | reference: quote + page number (FR-11) | «Sitat fra notatene dine», «side 6» |
| level track | progress (FR-21, FR-23) | «Kort 3 av 15», «Spørsmål 5 av 12» |
| HUD | XP, streak and counting-day status on the home page (FR-28) | — |
| making screen | making a study set (FR-15) | «Lager studiesettet» |
| flame strip | the last seven days (FR-28 Should) | «Siste sju dager» |

## Information Architecture

Eight screens and two end screens (PRD 4.8), plus two fallback pages and two dialogs. Routes are a proposal for the architecture step. [ASSUMPTION]

| Screen | Route | Reached from | What is on it | Mockup |
|---|---|---|---|---|
| Log in | `/logg-inn` | Start when logged out; after log out | Logo, one-line pitch, intro chips, username, password, "Logg inn", link "Lag en konto" | [01](./mockups/01-logg-inn.svg) |
| Sign up | `/registrer` | "Lag en konto" | Username (with rule hint), password (with rule hint), confirm password, "Lag konto", back link to log in | [02](./mockups/02-registrer.svg) |
| Home | `/` | After log in or sign up; "Hjem" link or button on inner pages | HUD panel (XP, streak, checkpoint), list of study sets newest first, "Legg til" / "Legg til notater", "Logg ut". Empty state when there are no sets. Desktop adds the top bar, the flame strip and the "how to check a card" strip. | [03](./mockups/03-hjem-tom.svg), [04](./mockups/04-hjem.svg), [16](./mockups/16-hjem-desktop.svg) |
| Add notes | `/legg-til` | "Legg til" on home | Choice "PDF" / "Lim inn tekst" (segmented tabs), name field, language choice «Språk i notatene» (Bokmål / Nynorsk / Engelsk, default Bokmål; FR-12), PDF picker or text area, limits line, privacy notice for the current mode, "Lag studiesett" | [05](./mockups/05-legg-til.svg), [06](./mockups/06-legg-til-feil.svg) |
| Making a study set | `/lager/{id}` | "Lag studiesett", after the checks pass | Static deck picture, set name, striped bar (moves for 5 s), time waited, max wait (AI mode only), "you can leave" notice, "Gå til hjem" | [07](./mockups/07-lager.svg) |
| Study set page | `/studiesett/{id}` | Opens by itself when the set is ready; card title on home | Name, item count and date, generation label, "fewer items" notice when it applies, "Start quiz", "Start kortrunde", "Slik sjekker du et kort", "Slett studiesett" | [08](./mockups/08-studiesett.svg) |
| Delete dialog | over the study set page | "Slett studiesett" | What is deleted, what is kept, "Avbryt", "Slett" | [09](./mockups/09-slett.svg) |
| Flashcard round | `/studiesett/{id}/kort` | "Kort" on home; "Start kortrunde" | Close ✕, "Kort 3 av 15", streak pod, level track, generation label, flashcard, evidence card after turning, "Neste kort" | [10](./mockups/10-kort-forside.svg), [11](./mockups/11-kort-bakside.svg) |
| Flashcard end screen | same route, after the last card | Last "Fullfør runden" | "Runden er ferdig!", full track, checkpoint reached, streak with "+1" when it went up, no-XP note, "Ta quizen", "Til hjem". No generation label. | [12](./mockups/12-kort-ferdig.svg) |
| Quiz | `/studiesett/{id}/quiz` | "Quiz" on home; "Start quiz"; "Ta quizen" | Close ✕, "Spørsmål 5 av 12", XP pod, level track, generation label, question, three options, feedback, evidence card, "Neste spørsmål" | [13](./mockups/13-quiz.svg), [14](./mockups/14-quiz-svar.svg) |
| Quiz end screen | same route, after the last answer | "Se resultatet" | "Quiz fullført!", score, recap track, reward tile (+XP and new total), streak, checkpoint, "Til hjem", "Ta quizen igjen". No generation label. | [15](./mockups/15-quiz-resultat.svg) |
| Leave round dialog | over flashcard round or quiz | Close ✕ | What is lost, "Fortsett", "Avslutt" [ASSUMPTION] | spine only |
| Not found | any unknown address, or another student's set (FR-4) | Typed or old link | Message and "Til hjem" (or "Til innlogging" when logged out) | spine only |
| Crash fallback | any server error | — | Message, "Prøv igjen", "Til hjem" (NFR-11) | spine only |

**Navigation.** There is no menu and no tab bar; the site is small. Inner pages have a back link "Hjem" at the top left, with three exceptions: the making screen has a "Gå til hjem" button instead, flashcard and quiz pages have a close ✕ that opens the leave round dialog, and the end screens have a "Til hjem" button. The browser back button always works and never shows a crash page (NFR-11).

**Landmarks.** Every page has a `<header>` (top bar, HUD pods or back link) and one `<main>`. On desktop home the HUD column is an `<aside aria-label="Din fremgang">`. No skip link is needed; there are few tab stops before `<main>`.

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
- Never state a cause the site does not know. Say what the site did, not why something else happened.

| Do | Don't |
|---|---|
| «Vi fant ingen tekst i PDF-en.» | «Feil 422: ugyldig fil» |
| «Ingenting er lagret.» | «Opplastingen mislyktes.» |
| «Har ventet 0:24» · «Opptil 1:30 med KI» | «Ca. 2 min igjen» or a fake percentage |
| «Feil – ditt svar» with an X icon | Red colour alone |
| «Stemmer ikke svaret? Notatene dine gjelder.» | «KI-en har alltid rett» or no hint at all |

**[ASSUMPTION] All copy in the tables below is drafted for review.** The user accepted it as is on 2026-12-14; it gets one Norwegian read-through before the stories are written. `{n}` and `{navn}` are filled in by the site.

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

All checks run when the student taps "Lag studiesett", before the making screen opens (FR-15). Messages are shown on add notes, under the PDF picker or the text area, with a warning icon. Every message ends with «Ingenting er lagret.» on its own line.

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
| No item can be made (found by the quick test-mode check) | Vi klarte ikke å lage noen kort fra disse notatene. | Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat. |
| Name too long (FR-7, NFR-11) | Navnet er for langt. | Bruk høyst 80 tegn. |

### Fewer items (FR-13, FR-18)

A notice on the study set page, under the generation label. Info style, not an error. The copy says what the site did, so it is true whatever the cause.

| Case | Copy |
|---|---|
| Test mode (incl. fallback and sample notes) | Vi laget {n} kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet. |
| AI mode | Vi laget {n} kort. KI-en kan lage opptil 15, men bare {n} besto kontrollen vår. Kontrollen sjekker blant annet at sitatet står i notatene. |

### Privacy notices (FR-8)

Notice title «Før du laster opp», above «Lag studiesett».

| Mode | Copy |
|---|---|
| AI mode | Teksten i notatene sendes til OpenRouter i USA, utenfor EØS, og videre til en KI-leverandør. Vi ber dem om ikke å lagre teksten og ikke trene på den. Noen leverandører kan likevel lagre den en kort tid for å oppdage misbruk, så vi kan ikke garantere det. Ikke legg inn sensitive personopplysninger, opplysninger om andre eller stoff du ikke har lov til å dele. |
| Test mode | Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI. |

### Other screens and messages

| Where | Copy |
|---|---|
| Page title (`<title>`) | {skjermnavn} – AI Study Buddy (for a study set: {navn} – AI Study Buddy) |
| Log in, pitch | Notatene dine blir kort og quiz. Øv fem minutter, samle XP. |
| Log in and sign up, account note | Ingen e-post. Bare brukernavn og passord. |
| Sign up, hints (username · password; *changed 2026-12-15 in Story 1.3: no field-name prefix, since the label names the field*) | 3–30 tegn: bokstaver, tall, - og _ · Minst 8 tegn. |
| Sign up, under the button | Du blir logget inn med en gang. |
| Password toggle (accessible name) | Vis passord · Skjul passord |
| Empty home, heading | Første steg: notatene dine |
| Empty home, body | Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet fra notatene det bygger på. |
| Empty home, steps | 1 Legg til notater – PDF med tekst eller innlimt tekst · 2 Øv med kort eller quiz – Fem minutter holder · 3 Samle XP og bygg rekke – 10 XP per riktig quizsvar |
| Empty home, checkpoint line | Lag ditt første studiesett for å starte. |
| HUD, XP caption | XP totalt (desktop: XP totalt. 10 XP per riktig quizsvar.) |
| HUD, not reached (streak > 0) | Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde i dag gir {n+1} på rad. |
| HUD, not reached (streak 0) | Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde starter en ny rekke. |
| HUD, desktop, not reached | Dagens sjekkpunkt · Ikke nådd ennå · Fullfør én quiz eller én kortrunde i dag, så går rekken opp til {n+1}. · Dager regnes i norsk tid. Rekken går ned til 0 hvis en hel dag går uten øving. |
| HUD, reached | Dagens sjekkpunkt: nådd · I dag teller for rekken. |
| HUD, screen-reader sentence | {xp} XP. {streak} dager på rad. Dagens sjekkpunkt er nådd / ikke nådd. |
| Flame strip, caption (desktop) | Siste sju dager. Flamme = dagen teller. |
| Flame strip, text alternative | Siste sju dager: tirsdag telte, onsdag telte ikke, … i dag ikke ennå. |
| Home, list heading (desktop) | Studiesettene dine · {n} studiesett. Nyeste først. |
| Home, after a delete | «{navn}» er slettet. |
| Home, how-to-check strip (desktop) | Hvert kort viser et sitat fra notatene dine, med sidetall når notatene er en PDF. · Laget av KI? Sjekk sitatet før du stoler på svaret. |
| Add notes, choice legend | Hvordan vil du legge til notatene? |
| Add notes, name hint | PDF: Tomt navn? Da bruker vi filnavnet. · Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten. |
| Add notes, limits line | PDF: PDF med tekst, maks 30 sider og 10 MB. · Tekst: Maks 15 000 ord. Hele setninger gir best kort. |
| Add notes, busy button | Sjekker notatene … |
| Making, AI mode | Lager studiesettet · KI-en lager kort og quiz fra notatene, og vi sjekker at hvert sitat står i teksten. · Har ventet {m:ss} · Opptil 1:30 med KI |
| Making, test mode | Lager studiesettet · Vi lager kort og quiz fra setninger i notatene. · Har ventet {m:ss} |
| Making, leave note | Du kan gå fra siden. Studiesettet dukker opp på hjemsiden når det er klart. |
| Making, long wait (after 2:00) | Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden. |
| Study set page, how to check | Slik sjekker du et kort · Hvert kort og spørsmål viser et sitat fra notatene dine, med sidetall når notatene er en PDF. Ser noe rart ut? Les sitatet. Notatene dine gjelder. |
| Flashcard front, hint | Snu kortet · Trykk på kortet (with a hover pointer: Trykk på kortet eller [Space]) · Neste kommer når du har sett svaret. |
| Delete dialog | Slette studiesettet? · «{navn}», notatene og de {n} kortene blir slettet for godt. · Du beholder XP og rekken. {xp} XP og {streak} dager på rad endres ikke. · [Avbryt] [Slett] |
| Leave round dialog | Avslutte runden? · Ingenting blir lagret. Neste gang starter du på kort 1. (quiz: «…på spørsmål 1, og du får ingen XP for denne runden.») · [Fortsett] [Avslutt] |
| Log in error (FR-2, code `invalid_credentials`) | Feil brukernavn eller passord. |
| Log in, empty field | Skriv inn brukernavn og passord. |
| Sign up, username taken | Brukernavnet er tatt. Velg et annet. |
| Sign up, username invalid | Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _. |
| Sign up, password short | Passordet må ha minst 8 tegn. |
| Sign up, passwords differ (code `passwords_differ`) | Passordene er ikke like. Skriv det samme passordet i begge feltene. |
| Sign up, password too long (code `password_too_long`; over 72 bytes) | Passordet er for langt. Bruk høyst 72 tegn. Æ, ø og å teller som to. |
| Any form, other bad or missing field (code `invalid_input`) | Noe er ikke fylt ut riktig. Sjekk feltet og prøv igjen. |
| Study set, round or quiz still being made (code `set_not_ready`; the page normally goes to `/lager/{id}` instead) | Studiesettet er ikke klart ennå. Vent litt, eller gå til hjem. |
| Quiz end, answers not accepted (code `answers_mismatch`) | Vi fikk ikke med alle svarene dine. Ta quizen på nytt fra spørsmål 1. |
| Logged out / session ended (code `not_authenticated`) | Du er logget ut. Logg inn for å fortsette. |
| Not found (NFR-11, FR-4; code `not_found`) | Vi finner ikke denne siden. · Adressen finnes ikke, eller siden er ikke din. · [Til hjem] |
| Crash fallback (NFR-11; code `server_error`) | Noe gikk galt hos oss. · Det var ikke din feil. Prøv igjen, eller gå til hjem. · [Prøv igjen] [Til hjem] |
| Lost connection during a round | Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen. · [Prøv igjen] |
| Quiz feedback, screen reader | Riktig. · Feil. Riktig svar er: {svar}. |
| Flashcard end, no XP | Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene. |
| End screens, streak line | Kom tilbake i morgen for dag {n+1}. |

*Changed 2026-12-14 at the epics step: added texts for the backend codes `password_too_long`, `invalid_input`, `set_not_ready` and `answers_mismatch`, which the stories use and this file lacked, and named the codes for the log-in and passwords-differ texts. The frontend's `src/lib/errors.ts` must have a text for every code (architecture AD-14).*

*Changed 2026-12-15 in Story 1.1: named the codes `not_authenticated`, `not_found` and `server_error` for the session-ended, not-found and crash texts (readiness finding M4).*

## Component Patterns

Behaviour only. Visual specs are in DESIGN.md, Components, with the same names in the same order.

| Component | Use | Behaviour rules |
|---|---|---|
| Pressable button | Everywhere | Real `<button>` or `<a>`. One primary per screen or per decision. While a request runs, the button is busy: label changes, `aria-disabled="true"` is set (never the `disabled` attribute), more presses are ignored and focus stays on it. |
| Utility controls | Back link, close ✕, tabs, "Bytt", "Logg ut", "Slett studiesett", password toggle | Always a visible text label, or an accessible name for ✕ ("Avslutt runden"). Hit area at least `{spacing.touch-min}` even when only text is drawn. |
| Action tile | Study set page | "Start quiz" and "Start kortrunde" are big buttons that start the round at once. The meta line states the count and the reward rule ("15 spørsmål · 10 XP per riktig svar", "15 kort · teller for rekken"). |
| HUD | All logged-in pages | Display only. Values come from the server on page load. The checkpoint flag shows whether today counts (FR-26), in Europe/Oslo time. The streak follows FR-27, so it can show 6 in the morning before today counts. |
| Desktop top bar | Home and inner pages, 1024 px and up | Logo (links to home), username as plain text, "Logg ut" as a utility control. Inside `<header>`. |
| Study set card | Home | The title links to the study set page. "Kort" starts a flashcard round, "Quiz" starts a quiz, both directly. Their accessible names are "Kort: {navn}" and "Quiz: {navn}" (visible word first, the rest visually hidden), so rows can be told apart. Sets that are still being made are not listed (FR-15). Newest first (FR-28). |
| Flame strip | Desktop home only | Display only. Seven days ending today, from stored counting days (FR-26, FR-28 Should). One `role="img"` with the text alternative from Voice and Tone; the circles inside are `aria-hidden`. |
| How-to-check strip | Desktop home, under the list | Static text, not a control. |
| Field + error | All forms | Label above, hint below. Errors are checked on submit, not while typing. On submit with errors, focus moves to the first field with an error. A field keeps its value after an error, except passwords (FR-1 keeps the username). `autocomplete`: log in `username` and `current-password`; sign up `username`, `new-password`, `new-password`. |
| Password toggle | Log in, sign up | A `<button type="button">` next to the field. Its name swaps between "Vis passord" and "Skjul passord". Focus stays on it. The field goes back to hidden after submit. |
| Text area | Add notes, "Lim inn tekst" | Native `<textarea>` with a visible label "Notatene dine". No live word counter (it would be noisy for screen readers); the limits line states the limit, and the server counts on submit (FR-6). An empty name uses the first five words (FR-7). |
| Select | Add notes, «Språk i notatene» | Native `<select>` with a visible `<label>`, styled as {components.field}. Options Bokmål (default), Nynorsk and Engelsk (FR-12). Shown in both modes; switching between PDF and text keeps the choice. The choice is stored with the study set and sets `lang` on item text (Accessibility Floor). Native keyboard use; no custom dropdown. |
| PDF picker | Add notes | Native file input styled as the 72 px field. Accepts `.pdf`. After choosing, shows file name, size and page count if the browser can tell; the server checks the limits (NFR-7). "Bytt" opens the file dialog again. |
| Segmented tabs | Add notes | Two native `<input type="radio">` in a `<fieldset>` with the legend "Hvordan vil du legge til notatene?", styled as segments. Arrow keys move between them (native). The choice shows the PDF picker or the text area. Switching keeps the name field. Switching from text to PDF keeps the pasted text until the page is left. The privacy notice does not change with the choice; it changes with the mode. |
| Generation label | Home rows, study set page, top of flashcard and quiz screens | Text is fixed per case (Voice and Tone). Never on end screens. Never hidden, never collapsed. |
| Level track | Flashcard round, quiz, quiz end screen | Display only and `aria-hidden="true"`. Not clickable; you cannot jump to a card. The text twin "Kort 3 av 15" / "Spørsmål 5 av 12" carries the meaning. |
| Flashcard | Flashcard round | (Story 3.1 build: the set name, card number and hint are an `aria-hidden` layer over the button, not inside it, so the visible text of the button equals its name.) The front is **one native `<button>`**. Its accessible name is the question (`aria-labelledby` on the question text); its description is the progress and "Snu kortet" (`aria-describedby`). Nothing inside it is focusable and there is no heading inside it; the set name, card number, hint and key chip inside it are `aria-hidden`. Tap, click, Enter or Space turns it (FR-21). Turning is one-way: the front is then removed from the page, and the back stays until "Neste kort". Before the turn, the back and the evidence card are not in the page at all. |
| Quiz option | Quiz | Three options in the fixed, seeded order (FR-10): the same order every time and in every state. They sit in `role="group"` labelled by the question. Letter chips are `aria-hidden` (labels only). First pick locks all three (FR-23). |
| Evidence card | Flashcard back, quiz after answering | Not in the page until the answer is shown. The quote is shown as plain text (NFR-7). Page stamp only when the notes are a PDF (FR-11). Static text, never a tab stop. |
| Notice | Add notes, making, study set page, home after a delete | Static text. Not dismissible. |
| Dialog | Delete, leave round | Native `<dialog>` opened with `showModal()`. `aria-labelledby` points to the title and `aria-describedby` to the body text. Focus starts on the safe choice ("Avbryt" / "Fortsett"). Esc and the safe button close it with no change. Focus returns to the button that opened it. Never two dialogs at once. |
| Lost-connection message | Under the button on flashcard and quiz pages | Inserted under the button that failed, with "Prøv igjen". `role="alert"` (announced once); focus moves to "Prøv igjen". The current card or answer stays on screen. |
| Making a study set | Making screen | The bar moves without a percentage for the first 5 s, then stands still (WCAG 2.2.2); "Har ventet {m:ss}" keeps counting. The deck picture is static. Bar and counter are hidden from screen readers. |
| Reward tile and streak badge | End screens | Display only. "+1" shows only when the streak went up with this round, which the server reports as `first_today` (architecture AD-12; *changed 2026-12-14 at the epics step*). |
| Intro chips | Log in | Decorative teaser, not controls. Not focusable, `aria-hidden`. |

## State Patterns

| Surface | State | Treatment |
|---|---|---|
| Home | Empty (no sets) | Empty-home copy, three-step path, one primary "Legg til notater". HUD shows 0 XP and 0 days ([03](./mockups/03-hjem-tom.svg)). |
| Home | Filled | HUD + list newest first ([04](./mockups/04-hjem.svg)). |
| Home | A set is being made | Not listed until complete (FR-15). No placeholder row. Making cannot fail after the checks, so nothing is lost. [ASSUMPTION] |
| Home | Just deleted a set | Notice «{navn}» er slettet. at the top of the list; focus moves to it (`tabindex="-1"`). |
| Log in / sign up | Error | Log in: one message above the button (FR-2). It is linked to **both** fields with `aria-describedby`, both get `aria-invalid="true"`, and focus moves to the username field, so the message is tied to the fields without saying which one was wrong. Sign up: message under the field it belongs to ([02](./mockups/02-registrer.svg)). |
| Log in | Empty field | Same as the log-in error, with «Skriv inn brukernavn og passord.» |
| Log in / sign up | Submitting | Button busy ("Logger inn …" / "Lager konto …"). |
| Log in / sign up | Visited while logged in | Redirect to home. |
| Add notes | Default | PDF chosen, privacy notice for the current mode ([05](./mockups/05-legg-til.svg)). |
| Add notes | Text chosen | Text area instead of the PDF picker; name hint and limits line in their text version. No mockup; this file is the spec. |
| Add notes | Checking | "Lag studiesett" busy ("Sjekker notatene …"). The server runs every FR-9 check, including a quick test-mode dry run that proves at least one item can be made (FR-15). In test mode this takes at most a few seconds (NFR-10). |
| Add notes | Upload error | Shown here, never later. Field border rose, message with icon under the field, «Ingenting er lagret.», form keeps name and mode ([06](./mockups/06-legg-til-feil.svg)). Client code shows the error and moves focus to the field with the error, and the message reaches the screen reader through `aria-describedby`. *Changed 2026-12-14 at the epics step: pages are client components and the architecture has no server rendering.* |
| Add notes | Checks passed | The making screen opens. |
| Making | Waiting | Bar moves for 5 s, then stands still; time waited counts up each second ([07](./mockups/07-lager.svg)). |
| Making | Long wait (after 2:00) | Adds «Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden.», announced once in a polite live region. "Gå til hjem" stays. |
| Making | Ready | Study set page opens by itself (FR-15). Its `<title>` and `<h1>` tell the student where they are; there is no separate "ready" announcement. |
| Making | Fallback happened | No special state, and the making text does not change; the set opens with its fallback label (FR-18). |
| Making | Left or reloaded | Leaving is safe. Reloading `/lager/{id}` shows the same wait, or the study set page if it is ready. No second set (FR-15). |
| Making | Cannot fail | The checks on add notes proved that an item can be made, so making always ends in a study set (FR-15, FR-18). There is no failure screen after add notes. |
| Study set, round or quiz | Visited while the set is still being made | Redirect to `/lager/{id}`. |
| Study set page | Normal | Tiles, how-to-check notice ([08](./mockups/08-studiesett.svg)). |
| Study set page | Fewer than 10 items | "Fewer items" notice under the label (FR-13). |
| Study set page | Deleting | Dialog ([09](./mockups/09-slett.svg)); "Slett" busy; then home with the set gone and the "slettet" notice. |
| Flashcard round | Front | Hint shown; no "Neste" yet ([10](./mockups/10-kort-forside.svg)). |
| Flashcard round | Back | Answer, evidence card, "Neste kort" ([11](./mockups/11-kort-bakside.svg)). On the last card the button reads "Fullfør runden". |
| Flashcard end | Done | Checkpoint reached, streak (+1 if it went up), no XP ([12](./mockups/12-kort-ferdig.svg)). |
| Quiz | Question | Options pressable, hint "Velg ett svar. Du kan ikke endre det etterpå." ([13](./mockups/13-quiz.svg)). |
| Quiz | Answered, wrong | Picked option "Feil – ditt svar" with X; correct option "Riktig svar" with check; third option locked; evidence card; "Neste spørsmål" ([14](./mockups/14-quiz-svar.svg); the mockup shows mouse use, so no focus ring). |
| Quiz | Answered, right | Picked option "Riktig – ditt svar" with check; other two locked; evidence card; "Neste spørsmål". |
| Quiz | Last question answered | Button reads "Se resultatet". |
| Quiz end | Done | Score, recap track, +XP tile with sum and new total, streak, checkpoint ([15](./mockups/15-quiz-resultat.svg)). |
| Quiz end | 0 correct | Same screen; tile reads "+0 XP"; the round still counts for the streak (FR-26). |
| Flashcard / quiz | Reload or back button mid-round | Nothing saved. The round starts again at card or question 1 (FR-22, FR-23). No crash page (NFR-11). |
| Flashcard / quiz | Connection lost on an action | The lost-connection message under the button, with "Prøv igjen" (see Component Patterns). |
| Flashcard / quiz | Reload on the end screen | Results are already saved. The page shows the study set page instead of starting a round (NFR-11). [ASSUMPTION] |
| Any page | Unknown address, or someone else's set | Not-found page (FR-4, NFR-11). |
| Any page | Server error | Crash fallback page; message and a way home (NFR-11). |
| Any logged-in page | Session ended | Redirect to log in with "Du er logget ut. Logg inn for å fortsette." (FR-2). The architecture step sets the session length; it must be at least 20 hours, so a round is not cut off (WCAG 2.2.1). |

## Interaction Primitives

- **Tap, click, Enter, Space.** Every control works with all four where the platform allows. The flashcard front turns on tap, click, Enter or Space (FR-21).
- **"Neste" appears only after the back is shown.** Before that the button is not in the page at all, so it cannot be tabbed to (FR-21). In a quiz, "Neste spørsmål" appears only after an answer.
- **The answer locks.** The first pick is final. The options become `aria-disabled="true"` (not removed), so focus is not lost, and later presses do nothing (FR-23).
- **Double-click safety.** Every button that sends something to the server ignores presses while busy. "Lag studiesett" can never make two sets, even after a reload (FR-15). "Neste" ignores a second press until the next card is shown. "Slett" in the dialog acts once.
- **No keyboard shortcuts** beyond Tab, Shift+Tab, Enter, Space and Esc, plus the native arrow keys inside the PDF / text radio group on add notes. Quiz keys 1–3 were rejected; letters A–C are labels only.
- **No swiping, no drag, no long-press.** Everything is a press.
- **Esc** closes the open dialog. On a flashcard or quiz page with no dialog open, Esc does nothing.

## Motion

Light motion (user decision, 2026-12-14): three moments, plus the making-screen bar, which stops by itself. No sound.

| Moment | What moves | Duration |
|---|---|---|
| Pressable buttons | On press, the button moves `{spacing.press-offset-x}` × `{spacing.press-offset-y}` down onto its shadow, and the shadow goes away; it springs back on release | 80 ms in, 120 ms out, ease-out |
| Flashcard flip | The card turns around its vertical axis (or scales to zero width and back) to show the back (Story 3.1 build: the back plays an entrance turn, 90 to 0 degrees in 300 ms, instead of a two-sided flip, because the front and the back are never in the page together, which keeps focus and screen reader order simple); the evidence card fades in after it. The front leaves the page when the flip ends. | 300 ms flip, 150 ms fade |
| Level complete (quiz end) | Confetti falls once; the "+90 XP" tile pops from 90 % to 100 % size; the "+1" streak badge pops 150 ms later | 900 ms confetti, 250 ms pop |
| Making-screen bar | The striped bar slides, then stands still (WCAG 2.2.2: nothing moves for more than 5 s next to other content) | 5 s, then static |

The flashcard end screen uses the static confetti and the "+1" pop, not the falling confetti. [ASSUMPTION]

**Reduced motion.** With `prefers-reduced-motion: reduce`, all of these are off: buttons change without moving, the back of the card replaces the front at once, the end screen shows static confetti with no pop, and the making screen's bar never moves while "Har ventet" still counts up.

**Never:** looping animations on the home page, count-up number animations that delay the real value, shaking on wrong answers, page transitions.

## Accessibility Floor

Behaviour that meets NFR-9 (basic WCAG 2.1 AA). Colour contrast is in DESIGN.md, Colors.

- **Keyboard only.** UJ-1, UJ-2 and UJ-3 can be done with the keyboard alone. Tab order follows reading order on every screen.
- **Focus ring.** Every focusable element shows a `{spacing.focus-ring-width}` `{colors.focus}` ring with a `{spacing.focus-ring-gap}` gap, using `:focus-visible`. On pressables it sits outside the hard shadow (DESIGN.md, Elevation & Depth). Never removed.
- **Page titles.** Every screen has a unique `<title>` in the form "{skjermnavn} – AI Study Buddy" (Voice and Tone), and its `<h1>` is the screen name.
- **Focus moves on purpose.**
  - New page: focus starts at the top (normal page load).
  - Content swapped without a page load (end screens, if the architecture renders them that way): focus moves to the new `<h1>` (`tabindex="-1"`), for example "Runden er ferdig!" or "Quiz fullført!".
  - New flashcard (after "Neste kort"): focus moves to the **front button** itself. A screen reader hears the question, then "Kort 4 av 15. Snu kortet." from its description. Space or Enter turns it at once.
  - Flashcard turned: the front leaves the page and focus moves to the answer text (`tabindex="-1"`), so the answer is read first. Reading order then reaches the evidence card; Tab reaches "Neste kort".
  - New quiz question: focus moves to the question heading (`<h2 tabindex="-1">`), which starts with the visually hidden text "Spørsmål 6 av 12:".
  - Quiz answered: focus stays on the picked option (it stays focusable via `aria-disabled`); Tab reaches "Neste spørsmål".
  - Form error after submit: the page shows the error and focus goes to the first field with an error.
  - Lost connection: focus moves to "Prøv igjen".
  - Dialogs: see Component Patterns.
- **Announcements: one channel each.**
  - Progress is part of what gets focus (above), never also announced in a live region.
  - Right or wrong: one polite live region on the quiz page says "Riktig." or "Feil. Riktig svar er: {svar}." right after the pick.
  - Making screen: the `<h1>` "Lager studiesettet" is enough on load; the long-wait line is announced once (polite). Nothing is announced every second, and there is no "ready" announcement (the new page's title says it).
  - Form errors after submit: client code shows the message and moves focus to the first field with an error; the message is reached through focus and `aria-describedby`, not a live region, so it is not read twice. `role="alert"` is used only for the lost-connection message, in a container that is already in the page. *Changed 2026-12-14 at the epics step: pages are client components and the architecture has no server rendering, so no page is "rendered again by the server".*
- **Labels tied to errors.** Every field has a visible `<label>`. Hints and errors are linked with `aria-describedby`, and a field with an error has `aria-invalid="true"`. The log-in error is tied to both fields (State Patterns).
- **Not by colour alone.** Right, wrong, errors and the generation label always have an icon and a word. Track nodes have the text twin "Spørsmål 5 av 12".
- **Icons.** Icon-only controls have an accessible name ("Avslutt runden"; the password toggle swaps "Vis passord" / "Skjul passord"). Decorative icons and confetti are `aria-hidden`. The KI badge has the label text next to it, so the badge itself is hidden from screen readers.
- **HUD for screen readers.** Each HUD (panel or pods) has one visually hidden sentence, for example "340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd."; the visible numbers and icons are `aria-hidden`. It is not a live region, because the values do not change while the page is open.
- **Touch targets** at least `{spacing.touch-min}` (44 × 44 px) (NFR-9, stricter than AA), also for text-only controls such as "Hjem", "Lag en konto" and "Logg ut".
- **200 % zoom and reflow.** All screens work at 200 % zoom and at 320 CSS px reflow with no sideways scroll. There is no CSS `min-width` on the page. Heights in DESIGN.md are minimums, so boxes grow with their text. Buttons stay in the page flow (not fixed), so nothing covers content. Text sizes use `rem`.
- **Language.** `<html lang="nb">`. Items keep the notes' language (FR-12). The question, options, answer and quote carry `lang` from the study set's language choice: `nb`, `nn` or `en` (WCAG 3.1.2). The choice is the select «Språk i notatene» on add notes (Component Patterns). The mockups do not show it; this file wins.
- **Checked by** an automated accessibility checker and a manual keyboard test, logged in the manual test log (NFR-9).

## Responsive & Platform

Widths, margins and column sizes are in DESIGN.md, Layout & Spacing. This table holds behaviour.

| Width | Behaviour |
|---|---|
| Phone | One column. Full HUD panel on home, pods elsewhere. Full-width main buttons low on the page. Study set cards stacked with two buttons in a row. No flame strip. |
| Tablet | One centred column. Same as phone otherwise. No flame strip. [ASSUMPTION] |
| Desktop | Desktop top bar with logo, username and "Logg ut". Home: HUD column on the left with the **seven-day flame strip** (desktop only, FR-28 Should) and the streak rules in small text; study sets as wide rows on the right; "Legg til notater" as a primary button top right; the how-to-check strip under the list. Other pages: one centred column ([16](./mockups/16-hjem-desktop.svg)). |

- Target browsers and input methods: NFR-8.
- Phones reach the site over the same Wi-Fi as the computer that runs it (PRD 6.2). Nothing in the UX depends on being online beyond that local connection.
- The "Space" hint on the flashcard front shows only when a hover-capable pointer is present (`@media (hover: hover)`); phones show "Trykk på kortet". [ASSUMPTION]

## Inspiration & Anti-patterns

Rejected in the UX step ([`.memlog.md`](./.memlog.md), 2026-12-14):

- **Concepts A "Papir" and C "Avgang"** as directions. Their SVGs stay in `.working/` as process evidence; see [`.working/concepts.html`](./.working/concepts.html).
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
4. On add notes ([05](./mockups/05-legg-til.svg)) she keeps PDF, names the set "Farmakologi uke 3", picks her 14-page PDF, reads "Før du laster opp" and taps "Lag studiesett". The button shows "Sjekker notatene …" for a moment.
5. The checks pass. The making screen ([07](./mockups/07-lager.svg)) shows the deck, "Har ventet 0:24" and "Opptil 1:30 med KI".
6. The study set page opens by itself ([08](./mockups/08-studiesett.svg)): 15 kort, "Laget av KI. Kan inneholde feil – sjekk sitatet." She taps "Start kortrunde".
7. Card by card ([10](./mockups/10-kort-forside.svg) → [11](./mockups/11-kort-bakside.svg)) she turns the card, reads the answer and the quote on "side 6", and checks one quote against her PDF.
8. **Climax:** after the last card she taps "Fullfør runden". The end screen ([12](./mockups/12-kort-ferdig.svg)) shows "Runden er ferdig!", "Dagens sjekkpunkt nådd" and a streak of 1 with "+1".

Failure: her next file is scanned. Add notes shows "Vi fant ingen tekst i PDF-en." with what to do and «Ingenting er lagret.» ([06](./mockups/06-legg-til-feil.svg)). The form keeps the name.

Edge case: notes with only bullet points. When she taps "Lag studiesett", the quick check finds that no item can be made, so the making screen never opens. Add notes shows «Vi klarte ikke å lage noen kort fra disse notatene.» with what to do and «Ingenting er lagret.» (FR-9, FR-15).

Variant: her notes for another course are in a Google Doc. On add notes she picks "Lim inn tekst", pastes the text and leaves the name empty. The limits line says «Maks 15 000 ord.» and the name hint says the first five words are used (FR-6, FR-7). Her evidence cards show quotes without a page stamp (FR-11).

### UJ-2. Jonas keeps the streak going on the bus.

1. Jonas opens the site; he is still logged in. Home ([04](./mockups/04-hjem.svg)) shows "6 dager på rad" and "Dagens sjekkpunkt: ikke nådd".
2. He taps "Quiz" on "Mikroøkonomi – elastisitet". The quiz opens at "Spørsmål 1 av 12" with the generation label at the top ([13](./mockups/13-quiz.svg)).
3. For each question he taps one of three options. The answer locks, and the site shows right or wrong in words and icons, the correct answer and the quote with its page ([14](./mockups/14-quiz-svar.svg)).
4. One question looks odd. The quote on "side 4" shows the question got the notes wrong; the label at the top reminds him that AI items can contain errors.
5. He taps "Neste spørsmål" each time. After question 12 he taps "Se resultatet".
6. **Climax:** the end screen ([15](./mockups/15-quiz-resultat.svg)): "9 av 12", the "+90 XP" tile pops with "totalt 430 XP", the streak shows 7 with "+1", and the checkpoint is reached.

Failure: the bus arrives after question 8 and Jonas closes the browser. Nothing is saved; home still says "ikke nådd"; the next quiz starts at question 1. If he uses the close ✕ instead, the leave round dialog says the same before he leaves.

### UJ-3. Kari, an examiner, runs the site from the README.

1. Kari starts the site in test mode with no key, following the README, and logs in as the test user on her laptop. The log-in mockup ([01](./mockups/01-logg-inn.svg)) shows the phone layout; on a laptop the page is one centred column.
2. Home on her laptop is the desktop layout ([16](./mockups/16-hjem-desktop.svg)); it lists only "Eksempelnotater" with "Laget uten KI – eksempelnotater." (the mockups show a fuller list than the test user has).
3. She clicks "Legg til notater". Add notes shows the **test-mode** privacy notice: "Notatene sendes ikke til noen KI-tjeneste." She uploads the Nynorsk sample PDF.
4. The making screen shows the test-mode text with no max wait. The study set page opens with "Laget uten KI (testmodus). Ingen KI-nøkkel er satt opp."
5. In a flashcard round she opens the PDF beside the site and finds each quote on the page the evidence card names.
6. **Climax:** she takes the quiz; the end screen shows the XP earned and the streak going up, which proves the full loop works without an AI key.

Edge case: the two-page sample PDF gives a set with the notice «Vi laget {n} kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet.» on the study set page.

### UJ-4. Jonas's upload falls back to test mode.

1. Jonas adds new notes on add notes ([05](./mockups/05-legg-til.svg)); the site is in AI mode, so he sees the AI-mode privacy notice. The checks pass.
2. The making screen ([07](./mockups/07-lager.svg)) shows the normal wait. Behind the scenes OpenRouter refuses the key (no credit), and the site makes the set in test mode at once (FR-18).
3. **Climax:** the study set page opens as normal, but its label reads "Laget uten KI. KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp." Jonas sees why, and the fallback is never silent.
4. He practises as normal; flashcards and the quiz look and work the same as in AI mode (FR-20).

### Sara deletes an old study set (FR-29)

Not a PRD journey; it covers the delete dialog.

1. On the study set page for an old set ([08](./mockups/08-studiesett.svg)) Sara taps "Slett studiesett".
2. The delete dialog opens ([09](./mockups/09-slett.svg)) with focus on "Avbryt". It says what is deleted and that XP and the streak are kept.
3. She taps "Slett". The button is busy once.
4. Home opens without the set and with the notice "«{navn}» er slettet."; her XP and streak are unchanged.

Failure: she changes her mind and presses Esc. The dialog closes, nothing changes, and focus returns to "Slett studiesett".

## Open Questions

Resolved on 2026-12-14 and logged in [`.memlog.md`](./.memlog.md): routes, the 80-character name limit, the leave round dialog, the end-screen reload, unfinished sets hidden on home, the field border, the tablet and desktop widths, and all FR-9 checks before the making screen. Items that came from the agent rather than the PRD keep their [ASSUMPTION] tag so the source stays visible. The ones that change product rules are now in the PRD (FR-7, FR-15, NFR-11).

1. **Norwegian copy read-through.** All [ASSUMPTION] copy in Voice and Tone was accepted as is; it gets one read-through by the user before the stories are written, mainly the generation labels and the upload errors.
2. **Privacy notice in the mockups.** Mockups [05](./mockups/05-legg-til.svg) and [06](./mockups/06-legg-til-feil.svg) show a shorter text that leaves out "utenfor EØS", the abuse-retention caveat, other people's data and material you may not share (all required by FR-8). The spine copy wins; the notice box will be about three lines taller when built.
3. **`lang` on item text: resolved 2026-12-14.** English or Nynorsk sentences inside an `nb` page fail WCAG 3.1.2, and the PRD has no language detection (FR-12). The options were (a) a language choice on add notes, stored per study set, or (b) a known deviation from 3.1.2 recorded in the PRD. The user chose (a), the accessibility reviewer's advice. See Component Patterns (Select), Accessibility Floor and PRD FR-12.
