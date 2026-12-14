# Concept brief: AI Study Buddy, round 1 (three divergent SVG concepts)

Shared by all three concept agents. Product truth comes from the PRD
(`.docs/planning-artifacts/prds/prd-ai-study-buddy-2026-12-06/prd.md`, sections 1–4 and NFR-8, NFR-9, NFR-12).
Read those sections yourself before drawing.

## Product in one paragraph

A website (not an app) that turns a Norwegian student's own notes (PDF or pasted text) into
flashcards and short three-option quizzes. Every item shows a **reference**: a quote of at most
40 words from the notes plus the page number ("side 6"), so the student can check AI-made items.
Correct quiz answers give 10 XP each; completing a quiz or flashcard round makes today a
**counting day**, and consecutive counting days form a **streak**. Every study set carries a
**generation label** saying whether it was made by AI ("can contain errors, check the quote") or
without AI (test mode, fallback, sample notes). It competes with the phone in a 5–10 minute gap
(bus, between lectures), so practice should feel like a short, rewarding game. Students are at
Norwegian universities and mostly on phones.

## Surfaces to draw (one SVG each, phone frame 390 × 844 unless noted)

1. `01-logg-inn.svg` — Log in (username + password, link to sign up). Shows the test-user hint is NOT on screen; just a clean form.
2. `02-registrer.svg` — Sign up (username, password, confirm password), with one inline field error visible.
3. `03-hjem-tom.svg` — Home, empty state: XP 0, streak 0, short explanation of the first step, **Legg til notater** button.
4. `04-hjem.svg` — Home, filled: total XP (e.g. 340 XP), streak 6, "today not yet a counting day" status, list of 3 study sets newest first; each row shows name, date, number of items, generation label, buttons Kort (flashcards) and Quiz. One set is the sample set labelled as made without AI.
5. `05-legg-til.svg` — Add notes: tabs or choice PDF / Lim inn tekst, name field, privacy notice above the upload button (show the AI-mode version), upload control.
6. `06-legg-til-feil.svg` — Add notes with an error: scanned PDF without selectable text, message says what is wrong and what to do (export to PDF from Word or Google Docs). Nothing saved.
7. `07-lager.svg` — Making a study set: work-in-progress state, honest about the wait (up to ~90 s in AI mode), says you can leave and it will appear on the home page.
8. `08-studiesett.svg` — Study set page: name, 15 items, generation label, buttons for flashcard round and quiz, delete action (secondary).
9. `09-slett.svg` — Delete confirmation dialog over the study set page (says XP and streak are kept).
10. `10-kort-forside.svg` — Flashcard, front: generation label at top, progress "3 av 15", question, hint to tap / press Space.
11. `11-kort-bakside.svg` — Flashcard, back: correct answer, reference (quote + "side 6"), **Neste** button.
12. `12-kort-ferdig.svg` — Flashcard round end screen: round complete, today is a counting day, streak shown. No XP.
13. `13-quiz.svg` — Quiz question: progress "5 av 12", question, three options.
14. `14-quiz-svar.svg` — Quiz after a WRONG answer: picked option marked wrong in text + icon (not colour alone), correct answer marked, reference quote + page, Neste.
15. `15-quiz-resultat.svg` — Quiz result: "9 av 12", +90 XP, streak 7 (went up today).
16. `16-hjem-desktop.svg` — Home at desktop size, 1440 × 900, showing how the layout widens.

## Content to use (no lorem ipsum)

UI language: Norwegian Bokmål, short plain sentences. Items keep the notes' language.

- Students: Sara (nursing, 2nd year), Jonas (economics, 1st year).
- Study sets: "Farmakologi uke 3" (15 kort, 9. des, Laget av KI), "Mikroøkonomi – elastisitet" (12 kort, 4. des, Laget av KI), "Eksempelnotater" (10 kort, Laget uten KI – eksempelnotater).
- Generation label AI: «Laget av KI. Kan inneholde feil – sjekk sitatet.»
- Generation label test mode: «Laget uten KI (testmodus).»
- Example flashcard (Farmakologi): Q «Hva er halveringstiden til et legemiddel?» A «Tiden det tar før konsentrasjonen i blodet er halvert.» Quote «Halveringstid er tiden det tar før plasmakonsentrasjonen av et legemiddel er redusert til det halve.» — side 6.
- Example quiz (Mikroøkonomi): Q «Hva skjer med etterspurt mengde når prisen øker og etterspørselen er elastisk?» Options: «Den faller mer enn prisen øker» (correct), «Den holder seg uendret», «Den øker litt». Quote «Når etterspørselen er elastisk, faller etterspurt mengde prosentvis mer enn prisen øker.» — side 4.
- Privacy notice (AI mode, short): «Teksten i notatene sendes til OpenRouter i USA og videre til en KI-leverandør. Vi ber dem ikke lagre eller trene på den, men kan ikke garantere det. Ikke legg inn sensitive personopplysninger.»
- Upload limits: PDF med tekst, maks 30 sider og 10 MB; eller lim inn inntil 15 000 ord.

## Hard constraints (all concepts)

- Text contrast ≥ 4.5:1. Right / wrong / labels never by colour alone (icon + word).
- Touch targets ≥ 44 × 44 px. Visible focus marker shown on at least one screen (e.g. focused option in 13).
- Works from 360 px; the phone frames are 390 wide.
- The generation label is visible on home list rows, the study set page and the top of every flashcard/quiz screen.
- Easy-to-medium build difficulty: concepts must be buildable with plain web tech by students. No 3D, no heavy illustration systems that cannot be built.
- Do NOT imitate a real product or brand (no Duolingo, Quizlet, Anki, Ruter, Vy look-alikes).

## Deliverable format

- Hand-written SVG files, valid XML, `viewBox` set, real text in `<text>` elements, `font-family` stacks that fall back to system fonts (you may name a free web font first, e.g. from Google Fonts, but it must look acceptable in the fallback).
- Put a `<title>` and a short `<desc>` in each SVG.
- Plus a `README.md` in your concept folder: concept name, 3–5 sentence rationale, palette with hex + role, type choices, signature element(s), and how it serves the bus/phone scenario and the "check the quote" trust principle.
