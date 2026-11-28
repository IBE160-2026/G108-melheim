# Bruk av sensorveiledning i prosessen

## 2026-11-28 kl. 22:49 — Steffen Melheim

### Oppgave
Prompt: «jeg har sensorveiledning for prosjektet her [PDF: Sensorveiledning IBE160 - Del 1] hvordan kan vi bruke denne på en best mulig måte gjennom hele prosessen»

Oppfølging, prompt: «yes do that. the deadline is 15.th of december»

Oppfølging, prompt: «er dette beste måten å utnytte denne på? den burde ikke vere i readme f.eks? bare hele filen liksom med sensorveiledning? jeg bare spør. Og ja fristen for refleksjonsrapporten er også 15.des»

### Plan
- Lese sensorveiledningen for del 1 (7 sider).
- Sammenligne den med dagens repo: historikk, planleggingsdokumenter, logger og `.gitignore`.
- Foreslå hvordan kriteriene kan brukes i hvert steg av BMAD-flyten.
- Legge vurderingsregler i `CLAUDE.md` og lage en kort sjekkliste i `.docs/`.
- Vurdere om veiledningen hører hjemme i README eller som hel fil i repoet, og sjekke om BMAD-skillene kan laste faste dokumenter.

### Resultat
- Anbefalte: korte regler i `CLAUDE.md` og en egen sjekkliste, kriteriene som inndata til hvert BMAD-steg, sporbarhet fra krav til test og commit, branch og pull request per story, og en «prøvesensur» fra ren klone før levering.
- Funn i repoet: `technology.md` (commit `3bdf974`, Bård Pettersen) beskriver en annen app; `addendum.md`, `.memlog.md`, `_bmad/` og BMAD-skillene er ikke versjonert; det finnes bare `main`-branch; egne commits er fordelt på 2026-09-27 og 2026-11-28.
- Godtatt: brukeren godkjente å legge sensorveiledningen inn i prosjektet. Innleveringsfrist: 15. desember 2026.
- `CLAUDE.md` har fått seksjonen «Assessment rules (IBE160 part 1)», inkludert ordrett lagring av prompts.
- Ny fil `.docs/assessment-checklist.md`: sju kriterier, varseltegn, foreslått tidsplan (KI-forslag, ikke bekreftet) og prøvesensur.
- `CLAUDE.md` og sjekklisten er ikke committet. Ingen kode eller tester.
- Anbefalte: ikke i README; legge original-PDF-en i `.docs/` ved siden av sjekklisten (sjekklisten utelater bl.a. nivåene C–F); eventuelt `persistent_facts` i `_bmad/custom/` for BMAD-skillene. Ikke utført, brukeren spurte bare.
- Fristen for refleksjonsrapporten er 15. desember 2026. Tidsplanen har ennå ikke satt av tid til den.

### Åpne punkter
- PRD må beskrive en testmodus der kjerneflyten (last opp PDF, få flashcards med sidehenvisning) virker uten API-nøkkel.
- Bekrefte den foreslåtte tidsplanen i `.docs/assessment-checklist.md`.
- Sette av tid til refleksjonsrapporten (frist 15. desember 2026) i tidsplanen i `.docs/assessment-checklist.md`.
- Beslutte om sensorveiledningen (PDF) skal inn i `.docs/`.
