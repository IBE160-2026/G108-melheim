# Story 3.1: Flashcard round

## 2026-12-15 kl. 14:30 — Steffen Melheim

### Oppgave
Implementere spec `spec-3-1-flashcard-round.md` (fase 2 frontend og fase 3 dokumentasjon; fase 1 backend var ferdig). Prompt, ordrett: «Read .docs/implementation-artifacts/spec-3-1-flashcard-round.md fully and implement it — the spec is the sole source of truth (also read the story text in .docs/planning-artifacts/epics.md, Story 3.1, and the project CLAUDE.md). Load every file listed in its frontmatter `context:` before you start. Phase 1 (backend) is already done and committed. Do phase 2 (frontend: round page, end screen, leave dialog, «Kort» button, «Start kortrunde» tile, Vitest, e2e with axe and screenshots at 360 and 1280 px; look at the screenshots with the Read tool and fix layout problems; format with Prettier) and phase 3 (README, manual-test-log rows without results, doc notes where code deviates). Run both test commands from the spec's Verification until green […]. Never use the OpenRouter key. Make small commits […] Do not push.»

### Plan
- Ren tilstandslogikk (`roundState.ts`) som kan testes i Vitest (node, statisk markup), tynne komponenter rundt.
- `src/modules/practice/` (RoundView, FlashcardRound, Flashcard, EvidenceCard, LevelTrack, RoundEnd, api), route `/studiesett/[id]/kort`, `SecondaryLink`, `ActionTile`, «Kort»-knapp og «Start kortrunde»-flis.
- e2e `e2e/tests/practice-round.spec.ts` med axe og skjermbilder; README, manual-test-log, deferred-work og epics-notat.

### Resultat
- Commits: 3a61010 (frontend), 8ce7166 (dekor utenfor frontknappen + e2e), db2eddf (README, testlogg, notater).
- Verifisert: `compose.test.yml` grønn (292 pytest, 147 Vitest, lint/format/tsc); `compose.e2e.yml` grønn (75 tester, inkl. 4 nye for runden). Skjermbilder 360/1280 sett med Read; layout OK.
- Feil funnet underveis (KI-generert kode): axe `label-content-name-mismatch` på frontknappen (synlig tekst ≠ navn) – løst ved å flytte sett-navn, nummer og hint til et aria-hidden lag over knappen. e2e-strictmode-treff på «Kort 1 av 15» (skjult beskrivelses-span) og på «Eldste notater» (nye «Kort: …»-lenker) – rettet i testene. Race: Space trykket før fokus var på kortet – ventet på fokus i testen.
- Avvik dokumentert i `.docs/implementation-artifacts/deferred-work.md` og notat i epics.md.
- Ikke pushet.

### Åpne punkter
- Manuell tastatur-/VoiceOver-test og 360 px/200 % zoom av kortrunden; to rader i `.docs/testing/manual-test-log.md` uten resultat.
- Story 3.4: streak-pod i rundehodet og streaktall/«+1» på sluttskjermen; story 3.2: «Ta quizen».
