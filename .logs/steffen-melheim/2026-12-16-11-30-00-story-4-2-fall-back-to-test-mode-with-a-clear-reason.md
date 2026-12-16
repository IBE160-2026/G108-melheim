# Story 4.2: Fall back to test mode with a clear reason

## 2026-12-16 kl. 11:30 — Steffen Melheim

### Oppgave
Ordrett prompt: «gjennomfør oppgaven som står i GOAL.md». Delegert til en underagent som bygde story 4.2 uten nøkkel og uten nettverk: egne årsaker (`ai_refused`, `timeout`, `no_usable_items`), ett nytt forsøk, 90 s totalt, valgfri reservemodell og rettelse av readiness-funn M5 (4xx-ordlyden i AD-8).

### Plan
- Spec: [spec-4-2](../../.docs/implementation-artifacts/spec-4-2-fall-back-to-test-mode-with-a-clear-reason.md). Ingen UI-endring: `labels.ts` har allerede tekst for hver årsak, og lagelsesskjermen har ingen egen tilstand.
- Adapteren rapporterer `status`/`retry_after`; `make_items` mapper til årsak, prøver én gang til og logger.
- Tester med `fake_clock` og falske transporter. Kodegjennomgang med bmad-code-review (fire parallelle lag).

### Resultat
- Kode: `generation/service.py` (årsaker, retry, 10 s-regel, `Retry-After`, reservemodell, logglinjer), `openrouter.py` (tid igjen, total frist), `types.py`, `core/clock.py` (`sleep`), `core/settings.py` + `.env.example` + compose (`OPENROUTER_BACKUP_MODEL`).
- Alle 4xx unntatt 408/429 gir `ai_refused` uten retry; 408/429/5xx/tidsavbrudd/nettverk gir ett forsøk til og så `timeout`; ubrukelig svar gir `no_usable_items`.
- Dok: AD-8 og epics-inventaret fikk 4xx-ordlyden fra AD-9 (M5 lukket) pluss en «How Story 4.2 does it»-avsnitt; README oppdatert. Ingen nye feilkoder (AD-14 uendret, bevisst).
- Tester: pytest 407+ grønne (enhetskommandoen), e2e kjørt mot siste tilstand (se PR). Ingen nøkkel brukt, ingen nettverkskall.
- Kodegjennomgang, feil funnet i KI-generert kode og rettelser:
  1. Totalfristen på 90 s var bare per httpx-fase og en stopp mellom bytes kunne gi ca. 2x. Rettet: forespørselen kjører i en arbeidstråd og kalleren venter høyst `time_left`; sjekk også etter siste chunk. Ny test med stoppet server.
  2. Ubegrenset svarlegeme. Rettet: over 2 MB er `unusable`.
  3. Korrupt kropp (`DecodingError`) ble stemplet «svarte ikke i tide». Rettet: `unusable`.
  4. `Retry-After: inf/nan` ble godtatt. Rettet: kun endelige tall.
  5. Overflødig alias `MAX_TOTAL_SECONDS`. Fjernet.
  6. README lovde at tidsavbrudd prøves igjen; et kall som brukte hele 90 s har ingenting igjen. Ordlyden rettet.
  Avvist med begrunnelse: egen årsak for 400/422 (spesifikasjonen sier alle 4xx), 501/505 spesialbehandlet, tak på ventetid (jobben går i bakgrunnen). Hemmelighetssjekk: ingen nøkkel i diff, fixturer, logger eller dok (kun dummynøkkel `sk-or-v1-000…` i testen).
- Screenshot av KI-modus i README er ikke lagt til: ingen skjerm endret, og en falsk leverandør i e2e finnes ikke; blir med 4.3.

### Åpne punkter
- Ingen nye for Steffen utover 4.3 (modellsjekk og manuell gjennomgang av 30 KI-elementer).
