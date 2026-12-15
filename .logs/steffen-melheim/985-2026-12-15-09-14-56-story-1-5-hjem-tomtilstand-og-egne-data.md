# Story 1.5: hjem med tomtilstand, og bare egne data

## 2026-12-15 kl. 09:14 — Steffen Melheim

### Oppgave
Del av den autonome byggekjøringen. Brukerens prompt, ordrett: «gjennomfør oppgaven som står i GOAL.md». Hovedøkten ga denne storyen til en subagent: bygg story 1.5 (`1-5-home-page-with-empty-state-and-own-data-only`), den siste storyen i epic 1, med bmad-build, kjør bmad-code-review, logg og merge når alle tester er grønne, og merk både storyen og epic 1 som done. Økten ble avbrutt én gang av bruksgrensen; koordinatoren ba subagenten fortsette der den stoppet (branchen var ren, bare spec-arbeidet var i gang). Ingen kunne svare på spørsmål, så valgene er tatt og logget som delegerte.

### Plan
- bmad-build. Epic-1-konteksten var gyldig (oppdatert i samme commit som planleggingsdokumentene i story 1.4). Spec: [spec-1-5-home-page-with-empty-state-and-own-data-only.md](../../.docs/implementation-artifacts/spec-1-5-home-page-with-empty-state-and-own-data-only.md). Implementert direkte i økten, som i story 1.2–1.4.
- Backend: fixturen `two_students` i `tests/conftest.py` (to innloggede studenter med hver sin klient) og `test_identity_own_data.py` (FR-4).
- Frontend:
  - Tomtilstanden «Første steg: notatene dine» med tre steg i `src/modules/study_sets/` (mockup 03).
  - Brukernavnet i toppfeltet på desktop (≥ 1024 px), ikke på mobil.
  - Not-found-side (`src/app/not-found.tsx`) og krasjside (`src/app/error.tsx` og feiltilstanden i `LoggedInShell` med «Prøv igjen»), felles `MessageView` som flytter fokus til `<h1>`.
  - `src/proxy.ts` beskytter nå bare sidene i `src/lib/routes.ts`, så utloggede når not-found-siden.
- Kodegjennomgang med fire lag (blind hunter, edge case hunter, verification gap, acceptance auditor). Funnene er rettet, og dokumentene er oppdatert der koden avviker.

Delegerte beslutninger (ingen å spørre):
- **Proxyen** har en liste over innloggede sider i stedet for «alt unntatt gjesteside». En Vitest-test feiler hvis en `page.tsx` ikke står i noen av listene, så senere stories ikke glemmer å beskytte siden sin. Ført inn i AD-11.
- **Knappen på not-found** velges med `GET /api/me` uten omdirigering: 200 gir «Til hjem», 401 gir «Til innlogging», annen feil gir «Til hjem».
- **Sidetitler:** «Fant ikke siden – AI Study Buddy» og «Noe gikk galt – AI Study Buddy».
- **Mistet nett** på en innlogget side viser samme oppsett som krasjsiden, med teksten for mistet forbindelse delt i overskrift og brødtekst (samme ord).
- **Ingen `next`-parameter** etter innlogging ennå: bare `/` er beskyttet. Står i `deferred-work.md`.
- **Fokusringen** på `<h1>` som får fokus fra kode, beholdes (EXPERIENCE.md: ringen fjernes aldri).

### Resultat
Commits på `story/1-5-home-page-with-empty-state-and-own-data-only`:
- 03d7bb0: spec
- 0cce939: fixtur og tester for egne data (backend)
- bc6a860: frontend (hjem, toppfelt, not-found, krasjside, proxy)
- 59f8df8: e2e-tester med axe og skjermbilder
- 99d4134: ruff-formatering
- 3935705: dokumentasjon
- 3ad98db: rettinger etter kodegjennomgangen
- 055a635: triagelogg og notater i spec-en, storyen og epic 1 merket done

Tester: den ene testkommandoen er grønn (pytest 81, Vitest 62, ruff, ESLint, Prettier og tsc). E2e-nivået er grønt (43 Playwright-tester med axe). Alt kjører uten nøkkel og uten nett. Jeg så gjennom skjermbildene i `.screenshots/1-5-*` på 360 og 1280 px: ingen overlapp, avkuttet tekst eller sidelengs rulling.

Dokumenter oppdatert:
- README: status (epic 1 ferdig), hva hjem viser, not-found, mappetreet.
- Spine AD-10 (fixturen) og AD-11 (proxy-listen, not-found for utloggede, krasjside med «Prøv igjen», med begrunnelse).
- epics.md (note), epic-konteksten, `deferred-work.md` og tre nye rader i `.docs/testing/manual-test-log.md`.

**Feil funnet i KI-generert kode, og hvordan de ble rettet:**
- *Før gjennomgangen, fanget av verktøyene:*
  - Den nye backendtesten var ikke ruff-formatert (testkommandoen feilet). Formatert.
  - Et ESLint-direktiv som ikke trengtes. Fjernet.
  - En test i den delte mappen `components/ui/` importerte en rutefil. Flyttet til `src/app/NotFoundView.test.tsx`.
  - En meningsløs backendtest (B sender A sin cookie) ble fjernet før commit.
- *Fra gjennomgangen (18 funn: 11 rettet, 7 avvist med begrunnelse i spec-en):*
  1. Krasjsiden på hjem beholdt tittelen «Hjem – AI Study Buddy». Nå settes «Noe gikk galt – AI Study Buddy».
  2. Etter «Prøv igjen» forsvant knappen og fokus havnet på `<body>`. Fokus flyttes nå til sidens `<h1>`.
  3. `error.tsx` ble aldri testet. Ny Vitest-test; propnavnet `retry` er sjekket mot dokumentasjonen til Next 16.
  4. «Til hjem» på krasjsiden var bare sjekket som synlig. E2e sjekker nå `href` og klikker den.
  5. Grenen «annen feil gir Til hjem» på not-found var ikke testet. Ny e2e-test med 500 fra `/api/me`.
  6. En `/*`-oppføring i rutelisten dekket ikke selve grunnsiden. Rettet og enhetstestet.
  7. `UtilityLink fullLoad` godtok alle Link-props og en objekt-`href`. Typen er strammet inn.
  8. Den prikkete stien mellom stegene kunne krysse markøren når teksten bryter. Stegene er nå toppjustert.
  9. Skjermlesere kunne lese steg-tittel og detalj i ett ord. Mellomrom lagt inn.
  10. Tekst-testen sammenlignet konstanter med seg selv. Sjekker nå de godkjente ordlydene.
  11. Eksempelet i fixturens docstring brukte `/api/sets`. Rettet til `/api/study-sets`.

Lukket i `issues.md`: punktet fra story 1.4 om prøv-igjen, not-found for utloggede og `next`-parameter (de to første er gjort; `next` står i `deferred-work.md` og som eget åpent punkt).

### Åpne punkter
- Manuelle tester for story 1.5 (Steffen) er klare som rader i `.docs/testing/manual-test-log.md`. Resultatene er ikke fylt inn:
  - tastaturtest av hjem og not-found (innlogget og utlogget);
  - hjem på ekte mobil og PC over 1024 px (toppfelt med brukernavn), og 200 % zoom;
  - krasjsiden med stoppet backend og «Prøv igjen».
- `next`-parameter etter innlogging når de første dype lenkene (studiesett) kommer i epic 2.
- Hver story som lager en innlogget side, må legge den inn i `PROTECTED_PAGES` i `frontend/src/lib/routes.ts` (testen minner om det).
