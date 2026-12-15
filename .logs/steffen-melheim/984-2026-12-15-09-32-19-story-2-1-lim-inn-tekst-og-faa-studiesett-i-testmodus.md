# Story 2.1: lim inn tekst og få et studiesett i testmodus

## 2026-12-15 kl. 09:32 — Steffen Melheim

### Oppgave
Del av den autonome byggekjøringen. Brukerens prompt, ordrett: «gjennomfør oppgaven som står i GOAL.md». Hovedøkten ga denne storyen til en subagent: bygg story 2.1 (`2-1-paste-text-and-get-a-study-set-in-test-mode`), første story i epic 2, med bmad-build, kjør bmad-code-review, logg og merge når alle tester er grønne. Epic 2 ble satt til in-progress.

### Plan
- bmad-build. Epic-2-konteksten ble kompilert ([epic-2-context.md](../../.docs/implementation-artifacts/epic-2-context.md)), spec: [spec-2-1-paste-text-and-get-a-study-set-in-test-mode.md](../../.docs/implementation-artifacts/spec-2-1-paste-text-and-get-a-study-set-in-test-mode.md). Implementert direkte i økten.
- Backend: tre nye slices (`notes`, `generation`, `study_sets`), migrasjon 0004 (`study_sets`, `note_pages`, `items`), synkron `POST /api/study-sets`, `GET /api/study-sets/{id}`, feilkodene `text_empty`, `text_too_long`, `name_too_long`, `no_items`.
- Frontend: `/legg-til`, `/studiesett/[id]`, delte komponenter (`Notice`, `GenerationLabel` med `labels.ts`, `TextAreaField`, `SelectField`, `BackLink`), «Legg til notater»-knapp på tom hjem, begge nye sider i `PROTECTED_PAGES`.
- Kodegjennomgang med en uavhengig subagent (15 funn).

Delegerte beslutninger (ingen å spørre):
- `POST /api/study-sets` tar JSON i denne storyen; 2.4 bytter til multipart og 2.3 til `202`. Ført inn i AD-14 som avvik fra AD-5.
- Testmodusgeneratoren stokker de tre alternativene med `Random(f"{seed}:{i}")`, så riktig svar ikke alltid står først. Story 2.2 flytter rekkefølgen til kontrolløren.
- Ugyldig UUID i adressen gir `404 not_found`, som ukjent id.
- Feilmeldingene har to linjer pluss «Ingenting er lagret.»; tall formateres med hard mellomrom («15 001»).
- «Færre kort»-boksen fikk tittelen «Færre kort enn vanlig» (EXPERIENCE.md har ingen).
- Feiler `GET /api/mode`, vises den strengere KI-teksten for personvern.
- `next`-parameter etter innlogging (dype lenker) er ikke gjort her; ingen AC krever det, og punktet står videre i `deferred-work.md` og `issues.md` for 2.6.

### Resultat
Commits på `story/2-1-paste-text-and-get-a-study-set-in-test-mode`: be13bea (kontekst, spec), ff7d142 (backend), b949083 (frontend og tester), 8722342 (README, AD-14, e2e-rettelse, manuelle rader), 6bab087 (rettinger etter gjennomgangen), pluss merknader og logg.

Tester: den ene testkommandoen er grønn (pytest 111, Vitest 82, ruff, ESLint, Prettier, tsc, OpenAPI-sjekk) og e2e-nivået er grønt (49 Playwright-tester med axe). Alt kjører uten nøkkel og uten nett. Skjermbildene i `.screenshots/2-1-*` (360 og 1280 px) er sett gjennom: ingen overlapp, avkuttet tekst eller sidelengs rulling.

Dokumenter oppdatert: README (status, hvordan man lager et sett, mappetre), AD-14 (nye koder og avviket), epic-2-kontekst, spec, `deferred-work.md`, tre rader i `.docs/testing/manual-test-log.md`.

**Feil funnet i KI-generert kode, og hvordan de ble rettet:**
- *Før gjennomgangen:* kodegeneratorens e2e-test brukte `page.request` til å lage student B, som også logget nettleseren inn og brøt innloggingssiden (rettet: gå rett til hjem). `StudySetView` satte state synkront i en effekt (ESLint; delt i `fetchSet` og `retry`). Den første XSS-testen hadde en alltid-sann påstand (`or`); erstattet med en reell sjekk. Stor-tekst-testen laget ingen elementer fordi ordforrådet var for lite til å gi gale alternativer; testdataene ble gjort rikere.
- *Fra gjennomgangen (15 funn: 9 rettet, 6 avvist eller utsatt med begrunnelse i spec-en):*
  1. NUL-tegn eller enslig surrogat i navn/tekst ga 500 (nå renset i `notes.service.clean`, testet).
  2. Blankingsregexen delte «e-post» og ga «e-_____»; nå med bindestrek og apostrof i grensene.
  3. Tekst uten punktum ble ett gigantisk kort; setninger over 40 ord hoppes over.
  4. Svaret kunne være det samme ordet som første ord, så spørsmålet startet med en blank.
  5. Navnelengde ble talt etter NFC-normalisering; nå før.
  6. Død kode (`count_items`, `pages_for_set`, `pages_of`) fjernet; `Cause` og `MAX_ITEMS` defineres ett sted.
  7. Tom side mens settet lastes; fikk en statuslinje.
  8. `key={line}` kunne kollidere; bruker indeks.
  9. Manglende tester lagt til (lang lagret, POST uten innlogging, 15 000-ords-tid, flere blankinger).

### Åpne punkter
- Manuelle tester for story 2.1 (Steffen) er klare som tre rader i `.docs/testing/manual-test-log.md`: tastatur, mobil og 200 % zoom, og gjennomlesing av sett fra egne notater. Resultatene er ikke fylt inn.
- Ingen størrelsesgrense på forespørselen før ordsjekken (`deferred-work.md`).
- To trykk etter tapt svar kan gi to sett til 2.3 får idempotensnøkkel.
- `next`-parameter etter innlogging for dype lenker (studiesett) er fortsatt ikke gjort; vurder i 2.6.
- Hver story som lager en innlogget side, må legge den i `PROTECTED_PAGES`.
