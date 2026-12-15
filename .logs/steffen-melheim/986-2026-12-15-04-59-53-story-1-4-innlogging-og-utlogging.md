# Story 1.4: innlogging og utlogging

## 2026-12-15 kl. 04:59 — Steffen Melheim

### Oppgave
Del av den autonome byggekjøringen. Brukerens prompt, ordrett: «gjennomfør oppgaven som står i GOAL.md». Hovedøkten ga denne storyen til en subagent: bygg story 1.4 (`1-4-log-in-and-log-out`) med bmad-build, kjør bmad-code-review, logg og merge når alle tester er grønne. Det som var igjen av readiness-funnet M4 (feilkodene for 401 og 500) skulle også gjøres ferdig. Ingen kunne svare på spørsmål, så valgene er tatt og logget som delegerte.

### Plan
- bmad-build. Epic-1-konteksten var gyldig, for den ble oppdatert i samme commit som planleggingsdokumentene i story 1.3. Spec: [spec-1-4-log-in-and-log-out.md](../../.docs/implementation-artifacts/spec-1-4-log-in-and-log-out.md), cirka 1 700 tokens. Den ble beholdt samlet fordi den har ett brukermål. Implementert direkte i økten, som i story 1.2 og 1.3.
- Backend: `sessions`-tabellen (migrasjon `0003`) og disse endepunktene: `POST /api/auth/login`, `POST /api/auth/logout` og `GET /api/me`. I tillegg `current_user` og koden `invalid_credentials`. Registrering logger nå inn med en gang.
- Frontend:
  - `/logg-inn`, `LoggedInShell` med «Logg ut» i den felles headeren (`PageFrame` med `headerActions`) og `src/proxy.ts`.
  - 401-regelen i `client.ts`.
  - Registreringssiden fikk tilbakelenken og «Du blir logget inn med en gang.».
- Kodegjennomgang med fire lag (blind hunter, edge case hunter, verification gap, acceptance auditor). Funnene er rettet, og dokumentene er oppdatert der koden avviker.

Delegerte beslutninger (ingen å spørre):
- **Startsiden blir innloggingssiden.** `/` er nå hjemmesiden for innloggede. Logo, pitch og brikker flyttet til `/logg-inn`, slik mockup 01 viser. Til story 1.5 lager tomtilstanden, viser hjem «Hjem» og «Du er logget inn som {brukernavn}.».
- **Sjekken «allerede innlogget?»** på `/logg-inn` og `/registrer` sender ikke videre ved 401 (`redirectOn401: false`). Ellers ville en ny besøkende fått beskjeden «Du er logget ut». Ført inn i AD-11.
- **Full sidelasting** (`window.location`) etter innlogging, registrering, utlogging og 401. Klientruteren i Next.js husket omdirigeringen fra før cookien fantes. Ført inn i AD-11.
- **Proxyen** beskytter alle sider unntatt `/logg-inn` og `/registrer`. Story 1.5 kan justere dette for not-found-siden.
- **Ingen egne koder for 403 og 429.** Ingenting svarer 403, og rate limiting er utsatt i spinen. Med det er M4 avsluttet: `not_authenticated` brukes av `current_user`, `server_error` av krasjhåndteringen. Ført inn i AD-14.

### Resultat
Commits på `story/1-4-log-in-and-log-out`:
- 5ee29c3: spec
- daa7844: backend
- 233b342: frontend
- dc90d8e: rettinger og e2e
- 8456e76: dokumentasjon
- 7360004: notater i spec-en
- 12c9602: rettinger etter kodegjennomgangen, og storyen merket done

Tester: den ene testkommandoen er grønn (pytest 79, Vitest 49, ruff, ESLint, Prettier og tsc). E2e-nivået er grønt (37 Playwright-tester med axe). Alt kjører uten nøkkel og uten nett. Jeg så gjennom skjermbildene i `.screenshots/1-4-*` på 360 og 1280 px:
- Feilen ved innlogging viste ikke den røde rammen på feltene. Rettet: `TextField` tegner rammen også når den som bruker feltet, merker det som ugyldig.
- Skjermbildet for `utlopt` var tatt i feil bredde. Rettet.

Dokumenter oppdatert:
- README: status, skjermbilde av innloggingen, hvordan man logger inn og ut, mappetreet.
- PRD FR-1: noten om innlogging etter registrering.
- Spine AD-11: det som ble bygget og to avvik med begrunnelse.
- Spine AD-14: `invalid_credentials` og at 403/429 ikke får egne koder.
- epics.md (note), epic-konteksten og tre nye rader i `.docs/testing/manual-test-log.md`.

**Feil funnet i KI-generert kode, og hvordan de ble rettet:**
- *Før gjennomgangen, fanget av verktøyene:*
  - Etter innlogging ble siden stående på `/logg-inn` (5 e2e-feil), fordi klientruteren husket omdirigeringen. Rettet med full sidelasting.
  - Sesjonstestene telte én rad, men registreringen lager nå også en sesjon. Testene finner nå raden via token-hashen.
  - Den nye tilbakelenken gjorde at testen av tastaturrekkefølgen feilet. Testen er oppdatert.
  - Rammen manglet ved feil på begge feltene, sett på skjermbildet.
- *Fra gjennomgangen (18 funn: 6 rettet, 3 utsatt, 9 avvist med begrunnelse i spec-en):*
  1. Et feil passord slettet cookien til en gyldig sesjon. Det går mot epics-AC-en og AD-11, og testen som skulle fange det, kunne aldri feile. Nå tømmes cookien bare ved `not_authenticated`, og nye tester sjekker dette.
  2. Utløpte sesjonsrader ble aldri slettet. De slettes nå når de blir funnet.
  3. Feiltilstandene i `LoggedInShell` var ikke testet. To nye e2e-tester: utlogging uten nett, og 500 fra `/api/me`.
  4. Beskjeden «Du er logget ut» sto ved siden av en innloggingsfeil. Den skjules nå ved første innsending.
  5. Lenketesten hadde mistet sjekken av `<h1>`. Den er lagt tilbake.
  6. Mappetreet i README var utdatert. Oppdatert.
- *Utsatt* (i `deferred-work.md`):
  - automatisk test av skjulingen i bfcache;
  - prøv-igjen-knapp når `/api/me` feiler (krasjsiden i 1.5);
  - proxy-unntak for fremtidige filer i `public/` og en `next`-parameter.

Lukket i `issues.md`: punktet om at innloggingen må bruke `normalize_password`. Det er gjort og testet med et NFD-passord.

### Åpne punkter
- Manuelle tester for story 1.4 (Steffen) er klare som rader i `.docs/testing/manual-test-log.md`. Resultatene er ikke fylt inn:
  - tastaturtest av innlogging og utlogging;
  - tilbakeknappen etter utlogging på ekte mobil og PC;
  - test med skjermleser.
- Story 1.5: prøv-igjen-knapp når `/api/me` feiler (krasjsiden), en not-found-side for utloggede som proxyen slipper gjennom, og eventuelt en `next`-parameter etter innlogging.
- 413 trenger fortsatt egen kode når opplasting kommer i 2.4. 403/429 er avgjort uten egne koder (punktet fra story 1.1 står åpent for 413).
