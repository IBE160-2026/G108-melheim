# Story 2.7: testbruker med ferdig sett

## 2026-12-15 kl. 11:30 — Steffen Melheim

### Oppgave
Del av den autonome byggekjøringen. Opprinnelig prompt: «gjennomfør oppgaven som står i GOAL.md». Deloppgave: bygg story 2.7 (testbruker `testbruker` / `testpassord` med ferdig studiesett laget av testmodus, uten nøkkel og nettverk), den siste storyen i epic 2. OpenRouter-nøkkelen ble ikke brukt.

### Plan
- Branch `story/2-7-test-user-with-a-ready-made-set`; spec: `.docs/implementation-artifacts/spec-2-7-test-user-with-a-ready-made-set.md`.
- `python -m app.seed` lager brukeren via `identity.service.register` og settet via `study_sets.service.create_ready_set` (samme lagringsvei som bakgrunnsjobben, årsak `sample`).
- Tester: seed-idempotens, `sample`-årsak, golden-filer for tekst og PDF, sitat-på-side, e2e med innlogging, axe og skjermbilder.

### Resultat
- Delegerte beslutninger: eksempelfila er `sample-notes/notat-nb.pdf` (`nb-eksempel.pdf` i storyteksten fantes aldri; epics.md rettet). Settet lages når testbrukeren ikke har noe ferdig sett, så et slettet sett kommer tilbake ved neste start (aksepterer lesing L-10; spine, README og spec oppdatert). Ny innstilling `SAMPLE_NOTES_DIR` (`.env.example`).
- Kode: `backend/app/seed.py`, `study_sets/service.py` (`create_ready_set`, `count_sets`), `repo.count_sets`, `settings.py`. Nye tester `backend/tests/test_seed.py`, PDF-golden `backend/tests/golden/notat-{nb,nn,en}-pdf.json`, utvidet `test_sample_notes.py`, `e2e/tests/test-user.spec.ts`. CSS: datoen på studiesettkortet brytes ikke lenger over to linjer på desktop (funnet på skjermbilde).
- README: testbrukerens innlogging, at passordet er funnet på, og at eksempelnotatene er laget for prosjektet.
- Skjermbilder 360 og 1280 px sett; layoutfeil på 1280 rettet.
- Kodegjennomgang (bmad-code-review, 4 parallelle lag). Feil funnet i KI-generert kode og rettelser:
  1. Seeden kunne stoppe hele oppstarten ved manglende eksempelfil eller feil under laging (`&&`-kjeden i Dockerfile) — nå fanget og logget, siden starter.
  2. `count_sets` talte sett i alle statuser, så et sett som ble stående i `making` aldri ble reparert (og ville fått feil årsak `no_key` fra oppstartsgjenoppretting) — teller nå bare `ready`; `create_study_set` gir tilbake det eksisterende settet via idempotensnøkkelen og `finish_set` setter `sample`.
  3. Manglende tester for disse banene — lagt til to tester (manglende mappe, sett i `making`).
  4. Datoen på kortet ble brutt midt i («15. / des») på desktop — `white-space: nowrap`.
  Ikke endret: testbruker som allerede finnes med et annet passord (bare ved gammel database, dokumentert via `down -v`); e2e antar at ingen test endrer `testbruker`.
- Tester etter review: enhetstester 272 backend + 131 frontend grønne, e2e 71 grønne (begge kommandoer, uten nøkkel og nettverk).

### Åpne punkter
- Manuell lesing av de tre PDF-golden-filene og manuell test av testbrukeren på ren maskin/mobil (rader i `.docs/testing/manual-test-log.md`, status pending).
- Sett som feilet og blir stående i `making` vises fortsatt ikke og kan ikke slettes (utsatt til 4.1, som før).
