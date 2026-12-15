# Story 1.2: Stilet startside med tilgjengelighetssjekker

## 2026-12-15 kl. 04:18 — Steffen Melheim (autonom kjøring, Claude)

### Oppgave
Bygge story 1.2 (`1-2-styled-start-page-with-accessibility-checks`) uten menneske i loopen: designtokens, selvhostede fonter, stilet startside i Lommearkade-stil og et nytt e2e-nivå med Playwright + axe som kjøres med én README-kommando, uten nøkkel og uten internett.

**Brukerens prompts (ordrett):**
1. Steffen startet kjøringen med: «gjennomfør oppgaven som står i GOAL.md»
2. Orkestratoren (hovedøkten) ga denne story-subagenten oppdraget (gjengitt ordrett, forkortet med […], uten miljødetaljer):
   > You are building ONE story of the AI Study Buddy project, unattended. […] Story key: 1-2-styled-start-page-with-accessibility-checks (story 1.2; see .docs/implementation-artifacts/sprint-status.yaml, epics/stories and UX docs in .docs/planning-artifacts). […] THIS story adds the Playwright + axe e2e tier. Make it runnable by one documented command (e.g. a compose service or script), offline, and document it in README. […] UI stories also run the e2e tier (Playwright + axe) and save Playwright screenshots of the changed screens at 360 px and desktop width in .screenshots/. Look at each screenshot with the Read tool and fix layout problems […] Run the bmad-code-review skill on the branch and fix the findings. […] Only when all tests (unit + e2e) pass and the review is logged: push the branch; open a PR […]; merge with `gh pr merge <n> --merge` […]

### Plan
- bmad-build: spec [spec-1-2-styled-start-page-with-accessibility-checks.md](../../.docs/implementation-artifacts/spec-1-2-styled-start-page-with-accessibility-checks.md) skrevet fra story-AC-ene, DESIGN.md og epic 1-konteksten. Epic-konteksten ble brukt som den var: planleggingsfilene var nyere bare fordi story 1.1 endret dem, og konteksten ble oppdatert i samme commit.
- Beslutninger tatt av Claude på delegert fullmakt (ingen spurt, jf. GOAL.md):
  - **E2E-mekanisme (AD-15):** `docker compose -f compose.e2e.yml up --build --exit-code-from e2e`. Eget Compose-prosjekt som arver `db`, `backend` og `frontend` fra `docker-compose.yml`, med internt nettverk uten internett, ingen publiserte porter, ingen `.env` og tom nøkkel. `e2e`-tjenesten bygger på `mcr.microsoft.com/playwright:v1.66.0-noble`.
  - **Fonter:** statiske latin-WOFF2-filer fra Fontsource (Rubik 500/600/700/800, Source Serif 4 400) med OFL-lisens, ingen CDN.
  - **Startsideinnhold:** header med logo og navnelenke, `<main>` med logo, h1, pitch fra EXPERIENCE.md og tre `aria-hidden` introbrikker (som mockup 01). Ingen knapper før auth (1.3/1.4).
  - **200 % zoom** emuleres som 640 CSS px med skala 2 (det et 1280 px-vindu får ved 200 %).
  - Implementert direkte i build-økten i stedet for i en ny implementerings-subagent (økten hadde all kontekst; reviewen brukte egne subagenter).
  - Skjermbilder av startsiden lagt i `.docs/images/` og vist i README (utsatt fra story 1.1).

### Resultat
- Commits på `story/1-2-styled-start-page-with-accessibility-checks`: 5d527a7 (spec), aef96a4 (tokens + test), f358d84 (fonter, globale stiler, fokusring), 6fb4a2f (startside), 777172e (e2e-nivå), a0cd97f (README, AD-15, manuelle rader), d486cbd (notater), 8da31f1, 694bdd1, 9d73400, 9fe6c58, 3431a4f (rettinger etter review), 2df940f (triage-logg, status done), 96ec3d1 (README-skjermbilde).
- **Tester:** testkommandoen gir exit 0: backend ruff + 27 pytest, frontend ESLint + Prettier + `tsc` + 24 Vitest (nye: 19 farger, typeskala, spacing/radius, ingen `prefers-color-scheme`, ingen min-width på html/body, fokusring, reduced motion, fonter lokale med `font-display: swap`). E2E-kommandoen gir exit 0 med 7 Playwright-tester: axe 0 brudd ved 360, 1280, 320 og 200 % zoom; farger; ingen sidelengs scrolling; fokusring 3 px `#8FD3FF` med 4 px avstand; fonter bare fra eget domene. En bevisst feil tittel ga exit 1 (sjekket og tilbakestilt).
- **Skjermbilder** (360, 320, 1280, 200 %) sett gjennom: ved 1280 px sto «XP.» alene på andre linje i pitchen; rettet med `text-wrap: balance`. Ingen andre layoutfeil.
- **Dokumenter oppdatert:** README (e2e-kommando, opprydding, skjermbilder, mappestruktur, status), spinen AD-15 (e2e-kommandoen, og at UI-stories må bestå den før merge), epic-1-kontekst (konvensjoner for senere stories), manuell testlogg (to rader for Steffen).

**Feil funnet i KI-generert kode og hvordan de ble rettet** (kodegjennomgang med fire lag; alle 20 funn i specens Review Triage Log):
1. Testen «ingen min-width på html/body» brukte et regulært uttrykk som slukte hver `}`, så annenhver CSS-regel, også `body`, ble aldri sjekket, og regler i `@media` ble oversett. Testen så ut som en vakt, men var det ikke. Skrevet om; bevist at den nå feiler på `body { min-width }` inne i `@media`.
2. Lisensfila for Source Serif 4 sa «Google Inc.» i stedet for Adobes copyright, og Rubik-fila hadde en rotete første linje. Kopiert ukritisk fra Fontsource. Rettet (OFL krever riktig merknad).
3. `compose.e2e.yml` var en håndkopi av hovedfila og ville drevet fra den. Bruker nå `extends` med `!reset` for porter, `.env` og volum.
4. E2E-nivået var ikke del av merge-porten i dokumentene. AD-15 og epic-konteksten krever det nå for UI-stories.
5. Mindre: zoom-testen sjekket bare h1 (nå alle blokker i `<main>` + axe + skjermbilde), font-testen krevde eksakt liste (ville brutt i senere stories), ikonstreker under 2,2 px, filnavnet `icons.tsx` brøt `PascalCase`-regelen, død CSS og en upresis README-setning. Alle rettet.

Avvist (begrunnet i triage-loggen): introbrikkene er `aria-hidden` etter UX-dokumentene, navnet står bevisst både i header og h1, root-eide skjermbilder bare på Linux, manuelle rader venter på Steffen med vilje.

### Åpne punkter
- Steffen: tastaturtest av startsiden og 360 px-sjekk på ekte mobil (og 200 % zoom på PC); fyll inn radene i `.docs/testing/manual-test-log.md`.
