# Story 3.1: Flashcard round

## 2026-12-15 kl. 15:00 — Steffen Melheim

### Oppgave
Bygge story 3.1 (kortrunde) uten tilsyn som del av den autonome kjøringen. Brukerens prompt, ordrett: «gjennomfør oppgaven som står i GOAL.md». Delegert til en under-agent med: «You are building ONE story of the AI Study Buddy project, unattended. [...] Story key: 3-1-flashcard-round [...] Decided for this story: fix readiness finding M3 (first_today on a repeated completion) here; [...] Do NOT use the OpenRouter key in .env in this story.» Avgjort uten å spørre: `first_today` er utledet (ikke lagret); «sjekkpunkt nådd» på sluttskjermen = dagen teller for rekken.

### Plan
- bmad-build: epic-3-context.md og spec-3-1-flashcard-round.md; fase 1 backend (practice-slice, migrasjon 0006, rute), fase 2 frontend + e2e, fase 3 dokumentasjon.
- bmad-code-review med fire parallelle lag (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor), så rettinger.

### Resultat
- Backend: `completions`-tabell, `POST /api/study-sets/{id}/completions` (idempotent på `attempt_id`, eierskopet, 409 `set_not_ready`), `first_today` utledet som tidligste (completed_at, attempt_id) for eier og Oslo-dag (readiness M3).
- Frontend: `/studiesett/{id}/kort`, sluttskjerm, forlat-dialog, «Kort: {navn}»-knapp og «Start kortrunde»-flis. Tester: pytest 296, Vitest 154, e2e 77 (axe + skjermbilder 360/1280, sett med Read). Begge testkommandoer grønne.
- Feil funnet i KI-generert kode og rettet:
  - Axe `label-content-name-mismatch` på frontknappen: sett-navn, nummer og hint flyttet til aria-hidden lag over knappen.
  - Repeat POST ga 404/409 etter at resultatet var lagret (set sjekket før lagret forsøk): lagret forsøk slås opp først; forsøk for annet sett gir 404.
  - FK-race ved sletting midt i innsending ga 500: gir nå 404 `not_found`.
  - `role="alert"` var `display:none` når tom, så skjermleser ikke leste opp: nå visuelt skjult i tilgjengelighetstreet.
  - Holdt Enter (key repeat) kunne rase gjennom kortene: `event.repeat` ignoreres.
  - Lukk-knappen virket mens fullføringen ble sendt, og fokus hoppet bak dialogen: sperret.
  - Manglende `key` på runden ved bytte av sett; manglende `<h1>` på rundesiden: begge lagt til.
  - Migrasjon vs. modell var ikke testet: ny pytest kjører Alembic og sjekker `set_id` NULL etter sletting.
  - Manglende tester: Vitest DOM-test for fokus og retry, e2e for set i `making` og slettet sett (testtittel som lovet for mye rettet).
- Avvist/utsatt (deferred-work.md): tak mot «farming» av fullføringer før 3.3, `get_set` laster alle kort for å telle, rekkefølge-tvetydighet ved samtidige commits, `type: ignore` og ubrukt `finished`-parameter.
- Avvik dokumentert: vending er en inngangsanimasjon, hint ligger i aria-hidden lag (DESIGN.md, EXPERIENCE.md, AD-12-notat, epics.md-notat).

### Åpne punkter
- Manuell test av kortrunden (tastatur, VoiceOver, ekte mobil 360 px, 200 % zoom): to rader i `.docs/testing/manual-test-log.md`, resultat ikke fylt inn.
- Story 3.4 legger til streak-pod i rundehodet og streaktall/«+1»; story 3.2 legger til «Ta quizen».
