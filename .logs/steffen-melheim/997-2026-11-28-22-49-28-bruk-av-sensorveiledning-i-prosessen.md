# Bruk av sensorveiledning i prosessen

## 2026-11-28 kl. 22:49 — Steffen Melheim

### Oppgave
Prompt: «jeg har sensorveiledning for prosjektet her [PDF: Sensorveiledning IBE160 - Del 1] hvordan kan vi bruke denne på en best mulig måte gjennom hele prosessen»

Oppfølging, prompt: «yes do that. the deadline is 15.th of december»

Oppfølging, prompt: «er dette beste måten å utnytte denne på? den burde ikke vere i readme f.eks? bare hele filen liksom med sensorveiledning? jeg bare spør. Og ja fristen for refleksjonsrapporten er også 15.des»

Oppfølging, prompt: «jeg må adde fien en plass slik a den alltid leses av ai-en for hver melding som sendes så den kan ha den i nakhodet»

Oppfølging, prompt: «yes» (svar på om filene skulle committes og refleksjonsrapporten legges inn i tidsplanen)

Oppfølging, prompt: «its no problem that this is public»

Oppfølging, prompt: «yes» (svar på om branchen skulle pushes og pull request åpnes)

Oppfølging, prompt: «kan ikke du bare gjøre det?» (svar på å se over og merge pull request #1)

Oppfølging, prompt: «yes» (svar på om branchen skulle pushes, få pull request og merges, og om notat om flerspiller skulle legges til)

Oppfølging, prompt: «/bmad-help» (status og neste steg)

Oppfølging, prompt: «OK merge the branch if you think it looks ok»

### Plan
- Lese sensorveiledningen for del 1 (7 sider).
- Sammenligne den med dagens repo: historikk, planleggingsdokumenter, logger og `.gitignore`.
- Foreslå hvordan kriteriene kan brukes i hvert steg av BMAD-flyten.
- Legge vurderingsregler i `CLAUDE.md` og lage en kort sjekkliste i `.docs/`.
- Vurdere om veiledningen hører hjemme i README eller som hel fil i repoet, og sjekke om BMAD-skillene kan laste faste dokumenter.
- Legge PDF-en og en tekstversjon i `.docs/course/`, og importere tekstversjonen i `CLAUDE.md`.
- Oppdatere tidsplanen og committe veiledning, `CLAUDE.md` og sjekkliste på en egen branch.
- Registrere avklaringen om offentlig repo.
- Kontrollere innholdet, pushe `docs/sensorveiledning` og åpne pull request mot `main`.
- Merge pull request #1 med merge-commit, oppdatere `main` og committe BMAD-filer og brief-notater på egen branch.
- Pushe, åpne og merge pull request for BMad-filene, og merke redusert omfang i brief-notatene på ny branch.
- Se status for BMad-flyten, gå gjennom diffen på `docs/merk-endret-omfang` og merge den via pull request.

### Resultat
- Anbefalte: korte regler i `CLAUDE.md` og en egen sjekkliste, kriteriene som inndata til hvert BMAD-steg, sporbarhet fra krav til test og commit, branch og pull request per story, og en «prøvesensur» fra ren klone før levering.
- Funn i repoet: `technology.md` (commit `3bdf974`, Bård Pettersen) beskriver en annen app; `addendum.md`, `.memlog.md`, `_bmad/` og BMAD-skillene er ikke versjonert; det finnes bare `main`-branch; egne commits er fordelt på 2026-09-27 og 2026-11-28.
- Godtatt: brukeren godkjente å legge sensorveiledningen inn i prosjektet. Innleveringsfrist: 15. desember 2026.
- `CLAUDE.md` har fått seksjonen «Assessment rules (IBE160 part 1)», inkludert ordrett lagring av prompts.
- Ny fil `.docs/assessment-checklist.md`: sju kriterier, varseltegn, foreslått tidsplan (KI-forslag, ikke bekreftet) og prøvesensur.
- `CLAUDE.md` og sjekklisten er ikke committet. Ingen kode eller tester.
- Anbefalte: ikke i README; legge original-PDF-en i `.docs/` ved siden av sjekklisten (sjekklisten utelater bl.a. nivåene C–F); eventuelt `persistent_facts` i `_bmad/custom/` for BMAD-skillene. Ikke utført, brukeren spurte bare.
- Fristen for refleksjonsrapporten er 15. desember 2026. Tidsplanen har ennå ikke satt av tid til den.
- Ny `.docs/course/sensorveiledning-del1.pdf` (identisk kopi) og `.docs/course/sensorveiledning-del1.md` (tekstversjon laget av KI).
- `CLAUDE.md` importerer tekstversjonen med `@`, så den lastes i hver ny økt.
- Ordsammenligning mot PDF-teksten: avvik bare i sidehoder/-bunner, gjentatte tabelloverskrifter, nummerering og innledende merknad.
- Ikke committet. At importen lastes er ikke prøvd i en ny økt.
- Godtatt: brukeren godkjente commit og tid til refleksjonsrapporten. Tidsplanen i sjekklisten har fått egen kolonne for rapporten.
- Branch `docs/sensorveiledning`: commit `1367513` (veiledning) og `4f2a5d0` (regler, sjekkliste, tidsplan). Dette erstatter «ikke committet» over. Ikke pushet.
- Sjekket med `gh`: GitHub-repoet er offentlig.
- Korrigert av brukeren: det er ikke noe problem at sensorveiledningen blir offentlig. Ikke pushet; push og pull request er ikke bedt om ennå.
- Godtatt: push og pull request. Branchen er pushet og https://github.com/IBE160-2026/G108-melheim/pull/1 er åpnet (ikke merget; brukeren ser over og merger).
- Før push: ingen treff i et enkelt mønstersøk etter hemmeligheter i endringene.
- Korrigert av brukeren: Claude skulle merge selv. PR #1 merget (`5cf02c7`). Ingen egen gjennomgang fra brukeren eller kodegjennomgang er registrert på PR-en.
- Branch `docs/bmad-og-brief-notater`: BMad-rammeverk/skills og `addendum.md`/`.memlog.md` committet i to commits. Ikke pushet. Ignorerte brukerfiler er holdt utenfor; mønstersøk etter hemmeligheter ga ingen treff.
- Observert: `addendum.md` og `.memlog.md` er fra september og beskriver fortsatt flerspiller, som senere er kuttet.
- Godtatt: PR #2 (https://github.com/IBE160-2026/G108-melheim/pull/2) åpnet og merget av Claude (`4d39475`), uten registrert gjennomgang.
- Branch `docs/merk-endret-omfang`: datert notat i `addendum.md` og ny linje i `.memlog.md`; tidligere tekst er beholdt. Ikke pushet.
- `/bmad-help`: product brief finnes (fortsatt `draft`); neste påkrevde steg er PRD. Anbefalinger, ikke utført: flytte eller fjerne `technology.md`, avklare XP-/streak-regler og testmodus i PRD, rydde i briefen.
- Gjennomgang før merge (Claude, hele diffen mot `main`): kun dokumentasjon i 4 filer, `git diff --check` uten funn, ingen hemmeligheter sett, notatet stemmer med omfanget i `brief.md`. Ingen feil funnet som måtte rettes. Ingen tester å kjøre.
- Godtatt: push, pull request og merge. https://github.com/IBE160-2026/G108-melheim/pull/3 er åpnet; merges med merge-commit etter at denne loggen er pushet. Dette erstatter «ikke pushet» over. Ingen egen menneskelig gjennomgang er registrert.
- Bekreftet at sensorveiledningen lastes via `CLAUDE.md`: innholdet lå i konteksten i en ny økt.

### Åpne punkter
- PRD må beskrive en testmodus der kjerneflyten (last opp PDF, få flashcards med sidehenvisning) virker uten API-nøkkel.
- Bekrefte den foreslåtte tidsplanen i `.docs/assessment-checklist.md`.
- Avklare i PRD om ny gjennomføring av samme quiz gir XP, og hva som teller som en fullført flashcard-runde.

## 2026-11-30 kl. 22:23 — Steffen Melheim

### Oppgave
Prompt: «/bmad-help» (status og neste steg)

Oppfølging, prompt: «was the proposed timeline made by you or someone else?»

Oppfølging, prompt: «just screw that one. delete it. i dont work out from a timeline. i just work when i have time»

Oppfølging, prompt: «yes» (svar på om endringen skulle committes, pushes og få pull request)

Oppfølging, prompt: «yes» (svar på om pull request #4 skulle merges)

### Plan
- Se status for BMad-flyten og anbefale neste steg.
- Finne opphavet til tidsplanen i git-historikken og denne loggen.
- Slette tidsplanen og henvisningene til den på branchen `docs/fjern-tidsplan`.
- Gå gjennom diffen mot `main`, committe, pushe og åpne pull request.

### Resultat
- `/bmad-help`: product brief er fortsatt `draft`; neste påkrevde steg er PRD. Ingen appkode ennå. `technology.md` (commit `3bdf974`, Bård Pettersen, 2026-11-12) ligger fortsatt i et offentlig repo; anbefalte å spørre om formålet før arkitektursteget.
- Svar om opphav: tidsplanen var et KI-forslag fra 2026-11-28 (commit `4f2a5d0`), og datoene var ikke bekreftet.
- Avvist av brukeren: tidsplanen. Brukeren arbeider når det er tid, ikke etter en plan.
- Fjernet seksjonen «Proposed timeline» og setningen som viste til den i `.docs/assessment-checklist.md`, og henvisningen i `CLAUDE.md`. Fristen 15. desember 2026 og avsnittet om prøvesensur står igjen.
- Søk i `.docs`, `CLAUDE.md` og `README.md` etter «timeline»/«tidsplan» ga ingen treff. Eldre logger er ikke endret.
- Godtatt: commit, push og pull request. Endringen er committet (`b1a6e58`) og https://github.com/IBE160-2026/G108-melheim/pull/4 er åpnet.
- Godtatt: merge av PR #4. Merges av Claude med merge-commit etter at denne loggen er pushet. Ingen egen menneskelig gjennomgang er registrert.
- Gjennomgang (Claude, hele diffen mot `main`): kun dokumentasjon i 4 filer, `git diff --check` uten funn, ingen hemmeligheter sett. Ingen kode eller tester.
- Lukket i `issues.md`: bekrefte den foreslåtte tidsplanen.

### Åpne punkter
Ingen nye.
