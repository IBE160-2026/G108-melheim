# Story 3.5: Desktop home and progress details

## 2026-12-15 kl. 23:50 — Steffen Melheim

### Oppgave
Prompt (autonom bygging): «gjennomfør oppgaven som står i GOAL.md». Subagent bygde story 3.5: tokolonners hjem på desktop med HUD-kolonne og flammestripe, HUD-pods på indre sider og tall (XP og rekke) i slettedialogen.

### Plan
- Spec: `.docs/implementation-artifacts/spec-3-5-desktop-home-and-progress-details.md` (med delegerte beslutninger og triage-logg).
- `HudPanel` blir én `<aside aria-label="Din fremgang">`; desktop-delene byttes med CSS ved 1024 px. Delt `HudPods` i `components/ui/`. `PageFrame`/`LoggedInShell` får `wide` for hjem.
- Vitest + e2e (axe, skjermbilder 360/800/1024/1280/1440 i `.screenshots/3-5-*`).

### Resultat
- Commits: 17df374, 8e72100, ff8486f, 0325c91 (branch `story/3-5-desktop-home-and-progress-details`).
- Frontend: to kolonner (360 px aside, 48 px gap, 792 px liste), lang sjekkpunkttekst, flammestripe (`role="img"`), kortrad på nytt (navn/dato/etikett venstre, to 130 px knapper høyre), pods på legg til, lager, studiesett (alle tre), runde (streak) og quiz (XP, frosset ved start), ingen på sluttskjermer. Slettedialogen: «Du beholder XP og rekken. {xp} XP og {streak} dager på rad endres ikke.»
- Backend uendret: FR-29-slettetest og to-studenter-test fantes fra 3.3/3.4 (`test_progress_streak.py`, `test_progress.py`).
- Flaky `notes.spec.ts` long-wait: ventetekst er nå regex `2:05`–`2:19` (årsak: `created_at` settes før den falske klokka starter).
- Tester: enhet 333 backend + 221 frontend grønne før review-fiksene; e2e 98 grønne (før siste review-fiks). Se PR for sluttresultat.
- Avvik dokumentert: HUD-rolle `region` -> `complementary`; «1 dag på rad» (fra 3.4); README, manuelle testrader, deferred-work.
- Kodegjennomgang (bmad-code-review, 4 parallelle lag). Feil funnet i KI-generert kode og rettet:
  1. Telefonlinjen mistet `.status`-typografi når den lange desktoptekster fantes (klassebytte i stedet for tillegg).
  2. Stripe-nøkkel fra visningstekst og ukjent ukedag kunne gi «undefined» (indeksnøkkel + `?? ""`).
  3. `.main:only-child` som full bredde-fallback var skjør (eksplisitt `mainFull`-klasse).
  4. Pods på lager-siden manglet test (ny e2e med mocka «making»-status).
  5. Eget e2e-funn under bygging: pods-raden som `div[aria-hidden]` brøt en eksisterende nivåsporlokator (raden er nå `span`), og strip-/pods-tester talte feil elementer.

### Åpne punkter
- Manuell test av desktop-hjem, pods (skjermleser, ekte mobil) og slettedialogen: tre rader i `.docs/testing/manual-test-log.md` (status pending).
- Pods leses før sidetittelen av skjermleser (DOM-rekkefølge); akseptert, vurder å flytte etter `<h1>` hvis manuell test tilsier det.
