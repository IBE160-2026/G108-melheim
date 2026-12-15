# Story 2.3: lag settet i bakgrunnen

## 2026-12-15 kl. 10:14 — Steffen Melheim

### Oppgave
Autonom bygging av story 2.3 (status making/ready, idempotensnøkkel, `/lager/{id}`). Opprinnelig prompt: «gjennomfør oppgaven som står i GOAL.md». Delegert til en underagent med nøkkelen `2-3-make-the-set-in-the-background`; OpenRouter-nøkkelen er ikke brukt.

### Plan
- Spec: [spec-2-3-make-the-set-in-the-background.md](../../.docs/implementation-artifacts/spec-2-3-make-the-set-in-the-background.md). Branch `story/2-3-make-the-set-in-the-background`.
- Migrasjon 0005, 202 + `BackgroundTasks`-jobb, `GET /status`, 409 `set_not_ready`, oppstartsgjenoppretting, nøkkel i `sessionStorage`, lagerskjerm med polling.
- Delegerte valg: polling hvert 2. s; nøkkelen fjernes etter suksess og etter alle besvarte 4xx; manglende header = ingen deduplisering; jobbens repo-funksjoner er ikke eierskopet.

### Resultat
- Commits: 47c2cc5 (backend + frontend), 2fd56a3 (e2e), ba6e82a (dokumenter, README, manuelle rader), 08954d8 (kodegjennomgang).
- Tester: pytest 212 bestått, Vitest 100 bestått, e2e 54 bestått (axe + skjermbilder 360/1280 px sett og i orden). Begge kommandoene kjører uten nøkkel.
- Dokumenter: AD-14-avviket og AD-5 oppdatert (202 gjelder nå; multipart kommer i 2.4), README, deferred-work, to rader i manual-test-log (ikke utfylt).
- Kodegjennomgang (underagent, 12 funn). Feil i KI-generert kode som ble rettet: (1) en jobbfeil slettet settet og ga misvisende «fant ikke siden» — settet blir nå `making` til oppstartsgjenoppretting; (2/3) en gammel nøkkel ga gammelt sett for endrede notater, og en gjentatt nøkkel hoppet over validering — nøkkelen lagres med fingeravtrykk, og body valideres først; (5) én 5xx stoppet pollingen — ventes ut fem ganger på rad; (6) reload nullstilte ventetiden — `SetStatus.created_at` starter klokka; (8) en test med navn som lovet mer enn den testet — erstattet; (10) nøkkelregel for 4xx/5xx enhetstestet; (12) dobbel `<title>` fjernet, `aria-atomic` og axe i lang-ventetid-tilstand. Ikke rettet: flere workere (v1 kjører én), klokke ikke nullstilt ved retry, ekte Postgres-kappløp (unik-constraint er vakten), senere ruter må sjekke `status` (deferred-work).
- Egne feil underveis: ruff-import- og linjelengdefeil, og `sed` på macOS endret ikke 201-assertions; begge fanget av testkjøringen.

### Åpne punkter
- Tastaturtest av lagerskjermen og sjekk på ekte mobil/200 % zoom; fyll inn de to radene i `.docs/testing/manual-test-log.md`.
- Et sett der jobben feilet uventet blir stående `making` til neste oppstart; vurder synlig feiltilstand/retry og karensperiode i 4.1/2.6.
- Liste-, fullførings- og DELETE-rutene (2.6, 3.1) må sjekke `status == ready` og bruke eierskopede repo-funksjoner.
- «Opptil 1:30 med KI»-teksten kommer med 4.1.
