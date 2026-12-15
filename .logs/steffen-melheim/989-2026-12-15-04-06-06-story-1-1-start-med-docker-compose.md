# Story 1.1: Start nettstedet med Docker Compose

## 2026-12-15 kl. 04:06 — Steffen Melheim (autonom kjøring, Claude)

### Oppgave
Bygge story 1.1 (`1-1-start-the-site-with-docker-compose`) uten menneske i loopen: skjelettet fra arkitekturen (AD-1) med Compose, backend, frontend, én testkommando, linter/formatter (M2) og feilkoder for 401/500 (M4).

**Brukerens prompts (ordrett):**
1. Steffen startet kjøringen med: «gjennomfør oppgaven som står i GOAL.md»
2. Orkestratoren (hovedøkten) ga denne story-subagenten oppdraget (gjengitt ordrett, uten miljødetaljer):
   > You are building ONE story of the AI Study Buddy project, unattended. […] Story key: 1-1-start-the-site-with-docker-compose (story 1.1, from .docs/implementation-artifacts/sprint-status.yaml; epics/stories are in .docs/planning-artifacts). Steps: 1. Start from an up-to-date main […], create branch story/1-1-start-the-site-with-docker-compose. 2. Invoke the Skill tool with skill "bmad-build" for this story and follow it fully. Small commits named like "Story 1.1: <what>". 3. Tests: one test command that passes with no API key and no network; document it in README. […] This story should establish the test command, the linter/formatter (readiness finding M2) and the 401/500 error codes if they belong here (M4 […]). 4. Run the bmad-code-review skill on the branch. Fix findings. Record in the session log which errors were found in AI-generated code and how they were fixed. 5. Update README […]. 6. Mark the story done in sprint-status.yaml […]. 7. Write the session log with the sesjonslogg skill […]. 8. Only when all tests pass and the review is logged: push the branch, open a PR […], merge […], then […] run the test command on main to confirm it is green. […]
3. Etter at bruksgrensen stoppet kodegjennomgangen: «The usage limit has reset: please continue story 1.1 from where you stopped. […] re-run the bmad-code-review step. Then go on with the remaining steps from your original instructions […]»

### Plan
- bmad-build: epic 1-kontekst kompilert av subagent ([epic-1-context.md](../../.docs/implementation-artifacts/epic-1-context.md)), spec skrevet ([spec-1-1-start-the-site-with-docker-compose.md](../../.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md)), implementering av en ny subagent som bare fikk specen.
- Beslutninger tatt av Claude på delegert fullmakt (ingen spurt, jf. GOAL.md):
  - **M2:** ruff (lint + format) i backend, ESLint (`eslint-config-next`) + Prettier i frontend, alle kjørt av testkommandoen. ESLint låst til 9.39.5 fordi en plugin i Next-oppsettet ikke støtter ESLint 10 ennå.
  - **M4:** feilkodene `not_authenticated` (401 → teksten «Du er logget ut. Logg inn for å fortsette.»), `server_error` (500 → krasjteksten), pluss `not_found` og `invalid_input`. Arkitektur-utkast brukte `internal` for 500; `server_error` ble valgt fordi det er tydeligere.
  - **Testkommando (AD-15):** `docker compose -f compose.test.yml up --build --abort-on-container-failure` — eget Compose-prosjekt med `backend-test` og `frontend-test`, begge uten nettverk og med tom nøkkel.
  - Skjemasjekken er delt i to: pytest sjekker at committet `openapi.json` = fersk eksport, Vitest sjekker at `schema.d.ts` = fersk generering fra den.
  - Feil HTTP-metode (405) gir koden `not_found`. Nettverksfeil i frontend gir `ApiError` med status 0 (`isNetworkError`).
- bmad-code-review med fire lag (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor), triage og retting.

### Resultat
- Commits på `story/1-1-start-the-site-with-docker-compose`: 70b3af8 (spec), da21fee (backend), a34ebd1 (frontend), 75f82c2 (Compose + testkommando), a349af7 (README), 150cfbb (spine/EXPERIENCE: M2, M4), 5deb5bd, dd3a445, 8f865af, 4581460 (rettinger etter review), 9d44d14 (triage-logg, status done).
- **Tester:** testkommandoen gir exit 0: backend ruff + 27 pytest, frontend ESLint + Prettier + `tsc --noEmit` + 14 Vitest. Ingen nøkkel, ingen nettverk.
- **Kjørt sjekk:** `docker compose up --build --wait` → db, backend, frontend healthy i rekkefølge, bare port 3000 publisert, `/api/health` = `{"status":"ok"}`, `/api/mode` = `{"ai_mode":false}`, startsiden har `lang="nb"`, tittel «Start – AI Study Buddy» og h1 «AI Study Buddy». Skjermbilder i 360 px og 1280 px i `.screenshots/` (gitignorert); siden er bevisst ustilt til story 1.2, ingen layoutfeil.
- **Avvik fra dokumentene (oppdatert):** spinen AD-14 sier nå «one place in `core`», AD-15 tillater FR-, NFR- eller AD-ID i testnavn, og feilkodene er ført inn i AD-14 og EXPERIENCE.md. Grunn: valg og funn i denne storyen.
- **Ny manuell testlogg:** `.docs/testing/manual-test-log.md` med Claudes kjørte sjekker og én rad for Steffen (ren maskin etter README).

**Feil funnet i KI-generert kode og hvordan de ble rettet:**
1. 500-handleren brukte `logger.exception` utenfor `except`-blokken, så loggen viste `NoneType: None` og stacktracen forsvant. Funnet av en test under implementering; rettet med `exc_info=exc`.
2. Healthchecken for db (`pg_isready` uten `-h`) kunne melde klar mens Postgres' init-server bare lyttet på unix-socket, slik at migrering over TCP kunne feile ved første start. Rettet med `-h 127.0.0.1`.
3. Frontendens healthcheck testet bare `/`, så en ødelagt `/api`-omskriving ble ikke oppdaget. Den sjekker nå `/api/health`.
4. OpenRouter-nøkkelen var en vanlig `str` og ville vist seg i klartekst i en utskrift av innstillingene. Nå `SecretStr`, med test.
5. Ugyldig `LOG_LEVEL` krasjet backend med uklar feil, og tom `DATABASE_URL=` ødela oppstarten. Rettet med `Literal`-type og `env_ignore_empty`.
6. Seed-skriptet logget til stderr og ignorerte `LOG_LEVEL`. Felles `app/core/logging.py`.
7. Feilhandleren mistet HTTP-headere (405 uten `Allow`). Kopieres nå; 401/503-mapping har fått tester.
8. FastAPIs `/docs`, `/redoc` og `/openapi.json` lå utenfor `/api` (brudd på AC). Flyttet under `/api`.
9. Frontend-klienten godtok ukjente feilkoder (tom feiltekst), mistet headere gitt som `Headers`, kastet rå `SyntaxError` ved ikke-JSON-svar, gjorde avbrudd om til feil og brukte krasjteksten ved brutt forbindelse. Alle rettet, med 5 nye tester.
10. Dev-databasen var publisert på alle nettverkskort med fast passord. Nå bare `127.0.0.1`.
11. Mindre: ny `sessionmaker` per forespørsel (nå bufret), manglende `render_as_batch` for SQLite-migreringer, `.env*` manglet i frontendens `.dockerignore`.

Avvist eller utsatt (begrunnet i specens Review Triage Log): dobbel logging av krasj (bare støy), root-bruker i imagene, README-skjermbilde (til 1.2), 403/413/429-mapping (til 1.3/2.4), test mot ekte Postgres (når tabeller finnes). Utsatte punkter står i `.docs/implementation-artifacts/deferred-work.md`.

### Åpne punkter
- Steffen: kjør README fra en ren maskin (NFR-1) og fyll inn resultatet i `.docs/testing/manual-test-log.md`.
- M4 for 403/413/429: gi egne koder når auth (1.3/1.4) og opplasting (2.4) lager slike svar.
