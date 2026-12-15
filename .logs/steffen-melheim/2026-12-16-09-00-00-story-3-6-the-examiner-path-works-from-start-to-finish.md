# Story 3.6: The examiner path works from start to finish

## 2026-12-16 kl. 09:00 — Steffen Melheim

### Oppgave
Prompt (autonom bygging): «gjennomfør oppgaven som står i GOAL.md». Subagent bygde story 3.6 (siste story i epic 3): e2e-test av examiner-stien (UJ-1, UJ-2, UJ-3) med axe, README som matcher, forberedte manuelle sjekker.

### Plan
- Spec: `.docs/implementation-artifacts/spec-3-6-the-examiner-path-works-from-start-to-finish.md` (delegerte beslutninger: manuelle sjekker forberedt, ikke utfylt; AI-modus-punkter venter til 4.1; UJ-3 legger til én fullføring for `testbruker`, endrer ingen sett).
- Ny `e2e/tests/examiner-path.spec.ts` kun via nettleseren: UJ-1 (registrering, tom skjema-feil, for langt navn, PDF-opplasting, lagerskjerm, studiesett, kortrunde), UJ-2 (quiz, avslutt-dialog, reload/tilbake, resultat, XP, rekke på hjem, sletting, ikke-funnet), UJ-3 (feil passord, innlogging som `testbruker`, quiz). Axe + 360/1280 px-skjermbilder (`.screenshots/3-6-*`) på hver skjerm.
- README: «Quick path for the examiner», lite testmodus-skjermbilde (`.docs/images/study-set-phone.png`), «Not built»-tabell, status oppdatert.

### Resultat
- Commits på branch `story/3-6-the-examiner-path-works-from-start-to-finish` (se PR). Sprint-status: 3.6 og epic-3 `done`.
- Tester: enhet 333 backend + 221 frontend grønne; e2e 102 grønne (første kjøring) og se PR for sluttkjøring etter review-fiksene.
- Skjermbilder lest (360 og 1280 px): ingen layoutproblemer.
- Kodegjennomgang (bmad-code-review, 4 parallelle lag). Feil funnet og rettet:
  1. UJ-1 nådde aldri lagerskjermen, så den manglet axe: statuspolling gir nå «making» to ganger (ekte svar med endret status).
  2. Test for for langt navn sjekket ikke meldingen (kun at «Noe gikk galt» manglet): sjekker nå «Navnet er for langt.».
  3. Quiz-hjelperen antok tre alternativer og matchet spørsmål med `includes` uten å kreve ett treff; bruker nå `options.length` og krever nøyaktig ett treff. Utdaterte kommentarer rettet.
  4. Svartilstand i quizen (låste valg, «Riktig»/«Feil», sitat) hadde ingen axe-sjekk: lagt til i UJ-2 og UJ-3.
  5. UJ-3 forutsatte rekke 1; mønsteret er nå `\d+ dag(er)? på rad`. Escape-dialog og `goBack` sjekkes nå eksakt (dialog skjult, URL lik set-URL). To ikke-funnet-skjermbilder overskrev hverandre (nå nummerert).
  6. README: urealistisk «cd»-kobling og manglende merknad om at e2e-bildet er ca. 1 GB og at quiz på testbrukeren gir XP.
  7. Eksisterende KI-generert backendtest `test_fr24_quiz_is_scored_...` hardkodet datoen 2026-12-15 uten `fake_clock` og feilet 16. desember; rettet ved å bruke `fake_clock`.
- Utsatt: UJ-3 sjekker ikke eksakt XP for `testbruker` (UJ-2 dekker det eksakt); axe på kortrundens avslutt-dialog og på feilsituasjonen «Prøv igjen» er dekket av tidligere stories' e2e-tester, ikke gjentatt her.

### Åpne punkter
- Fem manuelle rader i `.docs/testing/manual-test-log.md` (README på ren maskin innen 15 min, tastaturtest UJ-1/2/3, mobil 360 px/200 % zoom, Chrome/Safari/Firefox/Edge, tidtaking mot 1 s) er `pending`; resultater må fylles inn av deg, og «Not built» i README oppdateres med det som feiler. Alle AC-ledd som krever en person er derfor ikke avkrysset.
- AI-modus-punkter i README (nøkkel, AI-skjermbilde) kommer i story 4.1.
