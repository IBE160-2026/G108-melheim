# Bruk av sensorveiledning i prosessen

## 2026-11-28 kl. 22:49 — Steffen Melheim

### Oppgave
Prompt: «jeg har sensorveiledning for prosjektet her [PDF: Sensorveiledning IBE160 - Del 1] hvordan kan vi bruke denne på en best mulig måte gjennom hele prosessen»

### Plan
- Lese sensorveiledningen for del 1 (7 sider).
- Sammenligne den med dagens repo: historikk, planleggingsdokumenter, logger og `.gitignore`.
- Foreslå hvordan kriteriene kan brukes i hvert steg av BMAD-flyten.

### Resultat
- Anbefalte: korte regler i `CLAUDE.md` og en egen sjekkliste, kriteriene som inndata til hvert BMAD-steg, sporbarhet fra krav til test og commit, branch og pull request per story, og en «prøvesensur» fra ren klone før levering.
- Funn i repoet: `technology.md` (commit `3bdf974`, Bård Pettersen) beskriver en annen app; `addendum.md`, `.memlog.md`, `_bmad/` og BMAD-skillene er ikke versjonert; det finnes bare `main`-branch; egne commits er fordelt på 2026-09-27 og 2026-11-28.
- Ingen prosjektfiler er endret utover denne loggen og `issues.md`.

### Åpne punkter
- Notere innleveringsfristen i prosjektet, slik at arbeidet kan planlegges mot den.
- Beslutte om sensorveiledningen skal inn i prosjektet (regler i `CLAUDE.md` og sjekkliste).
- PRD må beskrive en testmodus der kjerneflyten (last opp PDF, få flashcards med sidehenvisning) virker uten API-nøkkel.
- Lagre prompts ordrett i sesjonsloggene, med hva som ble godtatt, avvist eller rettet.
