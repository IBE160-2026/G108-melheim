# Forberedelse til autonom bygging

## 2026-12-15 kl. 00:30 — Steffen Melheim

### Oppgave
Steffen vil bygge alle epics og stories automatisk med `/goal` og `--dangerously-skip-permissions`, uten menneske i loopen, og med én subagent per story. Først ville han ha en liste over hva han må gjøre på forhånd (API-nøkler, CLI-verktøy osv.).

**Brukerens prompts (ordrett):**
1. «jeg ønsker å bruke goal kommandoen for å gjennomføre alle epics og stories automatisk, uten human in the loop. men før vi kna gjøre det må vi klargjøre hva jeg kan gjøre i forkant. blant annet at API nøkler er på plass og at nødvendige cli programmer er på plass. lag en liste over hva jeg må gjøre slik at du kan gjennomføre alle stories automatisk. du skal da bruke subagenter for hver story.»
2. «my plan is to run it wit dangerousli skip permission on. are there any steps i can skip now because that will handle it?»
3. «what does this do?»
4. «sure. add this»

### Plan
- Sjekket verktøyene på maskinen (docker, compose, node, python, uv, gh, git), gh-innlogging, `.gitignore` for `.env`, og hva arkitekturspinen og `epics.md` krever av nøkkel, bilder og manuelle steg.
- Lagde sjekklisten i chatten: Docker Desktop, OpenRouter-nøkkel med kredittgrense, verktøy, tillatelser, beslutninger, manuelle oppgaver og drift under kjøringen.

### Resultat
- **Verktøy:** Docker 29.8 og Compose 5.5.1 er installert, men Docker-daemonen kjørte ikke. git 2.55, gh 2.101 (innlogget), uv 0.12 og Node 26 er på plass. Python 3.9 på maskinen er greit, fordi appen kjører Python 3.13 i container. `.env` er gitignorert.
- **Godtatt av Steffen:** med `--dangerously-skip-permissions` trengs ikke tillatelseslisten i `.claude/settings.local.json`. Regelen i `CLAUDE.md` om å spørre før push og PR gjelder likevel, så den trenger en skriftlig unntaksregel.
- **`CLAUDE.md`:** ny midlertidig seksjon «Autonomous build run (temporary)». Den gir Claude lov til å pushe story-brancher, åpne PR og merge til main med merge-commit, men bare etter at alle tester er grønne og kodegjennomgangen er kjørt og logget. Commit `f7722aa` på main, ikke pushet.

### Åpne punkter
- Start Docker Desktop og slå på «Start Docker Desktop when you sign in» før den autonome kjøringen.
- Lag OpenRouter-konto og nøkkel: kjøp ca. $5 kreditt, sett en grense på ca. $4 på nøkkelen, slå av prompt-logging og trening, sjekk at `openai/gpt-6-luna` har ZDR og strukturert output, og legg nøkkelen i `.env` (trengs bare for epic 4).
- Bestem før kjøringen: merge hver PR etter grønne tester (anbefalt), rett M1–M5 i storyen som berører dem (anbefalt), og eventuelt legg ekte forelesnings-PDF-er i en gitignorert mappe for story 2.4.
- Bekreft hvordan `/goal` virker i denne Claude Code-versjonen før kjøringen starter.
- Fjern seksjonen «Autonomous build run (temporary)» fra `CLAUDE.md` når kjøringen er ferdig.
