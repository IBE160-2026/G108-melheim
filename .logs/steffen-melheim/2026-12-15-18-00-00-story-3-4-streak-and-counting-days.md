# Story 3.4: Streak og tellende dager

## 2026-12-15 kl. 18:00 — Steffen Melheim

### Oppgave
Prompt fra Steffen: «gjennomfør oppgaven som står i GOAL.md». GOAL.md ber om at alle stories bygges uten tilsyn; denne økten bygde story 3.4 (streak, tellende dager, HUD på hjem, «+1» og streak-pod på begge sluttskjermene) med bmad-build, uten OpenRouter-nøkkelen.

### Plan
- Branch `story/3-4-streak-and-counting-days`, spec: `.docs/implementation-artifacts/spec-3-4-streak-and-counting-days.md`.
- Backend: `practice.service.counting_days`, `progress.service.streak_of`/`get_progress`, full `Progress` (`total_xp`, `streak`, `today_counted`, `last_7_days`).
- Frontend: `HudPanel` på hjem, `StreakResult` + `useProgress` på rundens og quizens sluttskjerm, `FlameIcon outline` og `FlagIcon reached`.
- Tester med frosset klokke (seks PRD-tilfeller, DST-dager, 25-timersdagen), Vitest, e2e + axe + skjermbilder `3-4-*`.
- Kodegjennomgang med bmad-code-review (fire parallelle reviewere).

### Resultat
- Commits: 9e36910 (backend), 9c4b5d1 (HUD, sluttskjermer, tester), 906f6b7 (spec, docs, README, manuelle testrader), 5f93241 og f94bffc (review-rettelser, triage-logg, status done).
- Enhetstester: 333 backend + 205 frontend grønne. e2e: 94 av 95 grønne i et kjør; den ene feilen var `notes.spec.ts` «FR-15 long-wait» (tidsfølsom, urelatert), se åpne punkter. Siste e2e-kjør etter review-rettelsene og kjøringene på main står i PR-en.
- Feil funnet i KI-generert kode og hvordan de ble rettet:
  - «1 dager på rad» (uriktig norsk) i HUD, pod og skjermleserlinje: rettet til «1 dag på rad» (avviker fra UX-teksten som bare har «dager»).
  - «+1» kunne vises ved siden av streak 0 / etter midnatt: nå bare når `first_today` og streak > 0.
  - `firstToday` var valgfri prop på `RoundEnd` (kan glemmes stille): gjort påkrevd.
  - Død kode: `since`-parameter i `repo.counting_days` og ubrukt `streakText`: fjernet/samlet.
  - `.srOnly` i `StreakResult` uten posisjonert forelder: `position: relative`.
  - Streak-test nr. 6 postet en runde, ikke en quiz: byttet til quiz; la til tester for badge-forsinkelse 150 ms/0 ms.
  - Egen feil underveis: «+1»-merket fikk `opacity` i pop-animasjonen, og axe fant color-contrast mid-animasjon (fjernet opacity).
- Avvik fra dokumentene (alle beskrevet): spine AD-12 fikk et tillegg om streak-utledning; README oppdatert; «ingen sett og ingen fullføringer» avgjøres fra `Progress` alene (deferred-work.md); HUD er én kolonne også på desktop (3.5 tar desktop).
- Sjekkpunktteksten «Sjekkpunkt nådd: i dag teller for rekken» beholdt på begge sluttskjermer (AC sier ikke at den skal fjernes), pod og «Kom tilbake i morgen for dag {n+1}» kom i tillegg.

### Åpne punkter
- Manuell test av HUD/skjermleser, 360 px mobil og reduced motion, og dagskifte ved ekte midnatt (tre rader i `.docs/testing/manual-test-log.md`).
- `notes.spec.ts` «FR-15: after 2:00 the long-wait line…» feilet én gang (`Har ventet 2:05` ikke synlig); virker tidsfølsom og urelatert til 3.4. Bør undersøkes hvis den feiler igjen.
- Story 3.5 må vite: `Progress` har allerede `last_7_days` (eldst først, i dag sist); `HudPanel` er enkeltkolonne og skal bygges om til desktop-kolonnen med flammestripe og pods.
