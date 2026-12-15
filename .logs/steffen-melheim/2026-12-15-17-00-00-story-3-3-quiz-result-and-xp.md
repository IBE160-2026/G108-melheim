# Story 3.3: Quiz result and XP

## 2026-12-15 kl. 17:00 — Steffen Melheim

### Oppgave
Bygge story 3.3 (quizresultat og XP) uten tilsyn i den autonome kjøringen. Brukerens prompt, ordrett: «gjennomfør oppgaven som står i GOAL.md». Delegert til en under-agent med: «You are building ONE story of the AI Study Buddy project, unattended. [...] Story key: 3-3-quiz-result-and-xp [...] Do NOT use the OpenRouter key in .env in this story.» Avgjort uten å spørre (delegert): XP-taket (se under).

### Plan
- bmad-build: `.docs/implementation-artifacts/spec-3-3-quiz-result-and-xp.md`; implementering delegert til en under-agent.
- Backend: quiz-gren i `practice.service.complete`, `answers_mismatch`, ny `progress`-slice med `GET /api/progress` (`total_xp`). Frontend: `QuizEnd`, POST med retry, kall til progress.
- bmad-code-review med fire parallelle lag, så rettinger.

### Resultat
- Beslutning (delegert): XP-tak per sett per Oslo-dag, bare de tre første quizene av et sett gir XP, så 0 XP (score lagres likevel); regelen er ført inn i PRD (FR-24/25), arkitekturen (AD-12) og `deferred-work.md`. Sluttskjermen viser en note når xp = 0 og riktige > 0.
- Commits: «Story 3.3: spec», «quiz completion with server scoring, XP cap and progress slice», «quiz end screen, completion POST with retry, progress call», «e2e tests, docs…», «code review fixes … mark done».
- Tester: pytest 317, Vitest 187, e2e (nye tester med axe og skjermbilder 3-3-* ved 360/1280, sett med Read) grønne.
- Feil funnet i KI-generert kode (review) og rettet:
  - Race på XP-taket: to parallelle POST kunne begge slippe under taket; brukerraden låses (`FOR UPDATE`) før telling.
  - Samme `attempt_id` med annen `kind` ga lagret resultat av feil type; nå 422.
  - `completed_at` og `oslo_day` fra to klokkeavlesninger kunne havne på hver sin side av midnatt; én avlesning.
  - Ingen test for 404/409 på quiz-resultat-POST; to DOM-tester lagt til.
  - Ubegrenset `answers`/`item_id`; `max_length` satt, openapi og typer regenerert.
  - Plassholder-assert (`assert given`) fjernet.
- Utsatt/avvist: tak per `set_id` nullstilles ved slett og gjenopprett (bevisst); misdannede answers-elementer gir 422 ikke `answers_mismatch`; checkpoint-tekst nevner rekken før 3.4; `replaceState` og stille `logged_out` som på rundesiden.

### Åpne punkter
- Manuell test av quizresultatet (tastatur, VoiceOver, ekte mobil 360 px, XP-tak-notens lesbarhet): to rader i `.docs/testing/manual-test-log.md`, resultat ikke fylt inn.
- Story 3.4: sluttskjermen til quizen og runden ignorerer `first_today`; legg til «+1», streak-pod og erstatt sjekkpunktteksten.
