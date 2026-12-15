# Forberedelse til autonom bygging

## 2026-12-15 kl. 00:30 — Steffen Melheim

### Oppgave
Steffen vil bygge alle epics og stories automatisk med `/goal` og `--dangerously-skip-permissions`, uten menneske i loopen, og med én subagent per story. Først ville han ha en liste over hva han må gjøre på forhånd (API-nøkler, CLI-verktøy osv.).

**Brukerens prompts (ordrett):**
1. «jeg ønsker å bruke goal kommandoen for å gjennomføre alle epics og stories automatisk, uten human in the loop. men før vi kna gjøre det må vi klargjøre hva jeg kan gjøre i forkant. blant annet at API nøkler er på plass og at nødvendige cli programmer er på plass. lag en liste over hva jeg må gjøre slik at du kan gjennomføre alle stories automatisk. du skal da bruke subagenter for hver story.»
2. «my plan is to run it wit dangerousli skip permission on. are there any steps i can skip now because that will handle it?»
3. «what does this do?»
4. «sure. add this»
5. «yes» (push av CLAUDE.md-endringen)
6. «we can drop the databasa for now as i will run it locally first, databasa will come after when i have said the app looks ok. so I guess I only need the openrouter key(s)?»
7. «im not dropping the database, but im dropping it for this nightrun where i will use goal commando. i will implement it later»
8. «lets do A. i have now opend docker, what do do now»
9. «jeg har nå kopiert nøkkelen, skal jeg bare lime den inn i env filen?»
10. «I think it should be ther enow»
11. «what do you mean, credit at 5 dollars is fine for me, lets just stivk with that»
12. (skjermbilde av OpenRouter) «where»
13. «done»
14. «so what about the cli. which do you need»
15. «sure, use your reccomendations but dont start the run yet»

### Plan
- Sjekket verktøyene på maskinen (docker, compose, node, python, uv, gh, git), gh-innlogging, `.gitignore` for `.env`, og hva arkitekturspinen og `epics.md` krever av nøkkel, bilder og manuelle steg.
- Lagde sjekklisten i chatten: Docker Desktop, OpenRouter-nøkkel med kredittgrense, verktøy, tillatelser, beslutninger, manuelle oppgaver og drift under kjøringen.

### Resultat
- **Verktøy:** Docker 29.8 og Compose 5.5.1 er installert, men Docker-daemonen kjørte ikke. git 2.55, gh 2.101 (innlogget), uv 0.12 og Node 26 er på plass. Python 3.9 på maskinen er greit, fordi appen kjører Python 3.13 i container. `.env` er gitignorert.
- **Godtatt av Steffen:** med `--dangerously-skip-permissions` trengs ikke tillatelseslisten i `.claude/settings.local.json`. Regelen i `CLAUDE.md` om å spørre før push og PR gjelder likevel, så den trenger en skriftlig unntaksregel.
- **`CLAUDE.md`:** ny midlertidig seksjon «Autonomous build run (temporary)». Den gir Claude lov til å pushe story-brancher, åpne PR og merge til main med merge-commit, men bare etter at alle tester er grønne og kodegjennomgangen er kjørt og logget. Commit `f7722aa` på main, pushet sammen med loggen.
- **Database i nattkjøringen:** Steffen vurderte å droppe PostgreSQL for nattkjøringen. Claude forklarte at PostgreSQL startes automatisk av Docker Compose og ikke krever oppsett fra ham, og ga to valg: A (behold planen, Docker Desktop kjører) eller B (SQLite uten Docker, med avvik å rette senere). **Steffen valgte A**, så planen er uendret.
- **Docker:** Docker Desktop er startet, og en testcontainer kjørte. Bildene `postgres:18.7`, `python:3.13-slim`, `node:24-alpine` og `mcr.microsoft.com/playwright:v1.66.0-noble` er lastet ned på forhånd (ca. 4,8 GB).
- **OpenRouter:** Claude lagde `.env` (gitignorert, sjekket med `git check-ignore`) med tom nøkkel og `OPENROUTER_MODEL=openai/gpt-6-luna`. Steffen limte inn nøkkelen selv. Claude sjekket formatet uten å vise nøkkelen og spurte OpenRouter (gratis oppslag) om status. Nøkkelen virket, men kontoen hadde $0 i kreditt. Steffen kjøpte $5, og ny sjekk viser `total_credits: 5`. `openai/gpt-6-luna` tilbys av flere leverandører med strukturert output. ZDR kunne ikke sjekkes herfra, men det kreves i hver forespørsel (AD-8) og sjekkes i story 4.3.
- **Avvik godtatt av Steffen:** grensen på nøkkelen er $5 (ca. 55 NOK) i stedet for de anbefalte ca. $4. Dette er litt over taket på 50 NOK i OQ-2 og arkitekturspinens AD-8. Det må oppdateres i spinen og PRD-en (se åpne punkter).
- **CLI:** alle verktøyene kjøringen trenger, er allerede installert (docker/compose, git, gh, uv, curl, claude, caffeinate). Python 3.13, Node 24, Playwright og PostgreSQL kjører i containere.
- **Steffens beslutninger (Claudes anbefalinger godtatt):** merge hver PR etter grønne tester og logget gjennomgang; rett M1–M5 i storyen de gjelder; ingen ekte forelesnings-PDF-er, bare egne eksempelnotater. Retrospektiver hoppes over.
- **Startprompt** for kjøringen lagret i `.docs/implementation-artifacts/autonomous-run-prompt.md` (commit `3a4a518`): én subagent per story med `bmad-build`, tester, `bmad-code-review`, sesjonslogg, PR og merge. Oppgaver som krever en person, forberedes og føres som åpne punkter. Kjøringen ble **ikke** startet, etter Steffens ønske.

### Åpne punkter
- Oppdater taket i OQ-2 (PRD) og AD-8 (arkitekturspinen) fra 50 NOK / ca. $4 til $5 (Steffens beslutning 2026-12-15), f.eks. i story 4.1.
- Bestem før kjøringen: merge hver PR etter grønne tester (anbefalt), rett M1–M5 i storyen som berører dem (anbefalt), og eventuelt legg ekte forelesnings-PDF-er i en gitignorert mappe for story 2.4.
- Bekreft hvordan `/goal` virker i denne Claude Code-versjonen før kjøringen starter.
- Fjern seksjonen «Autonomous build run (temporary)» fra `CLAUDE.md` når kjøringen er ferdig.

## 2026-12-15 kl. 01:01 — Steffen Melheim

### Oppgave
Steffens prompter, ordrett:
- «/bmad-help»
- «I want to use the goal command so it can run overnight and to all the implementation locally»
- «but dont dnt start it yet, i will tell you when to start@»

Steffen vil kjøre hele implementeringen over natten med `/goal` på sin egen Mac, men starter den selv.

### Plan
- `bmad-help`: alle 21 stories står som `backlog`, så neste steg er `bmad-build` for story 1.1.
- Sjekke hvordan `/goal` virker (offisiell dokumentasjon: code.claude.com/docs/en/goal) og tilpasse startprompten.
- Avklare hva «locally» betyr for GitHub-flyten.

### Resultat
- **Beslutning (Steffen):** «Push + PR + merge (Recommended)». Koden bygges og testes lokalt, og hver story får fortsatt branch, PR og merge på GitHub som før.
- **`/goal`:** etter hver tur leser en liten modell betingelsen og samtalen og avgjør om den er «met», «not yet met» eller «impossible». Den kan ikke kjøre kommandoer eller lese filer. Det finnes ikke noe innebygd tak på turer, tid eller kostnad. Bruksgrenser setter målet på pause, og kjøringen fortsetter når grensen nullstilles. Betingelsen kan være maks 4 000 tegn. Stoppes med `/goal clear`. Dokumentasjonen sier ikke noe om `--dangerously-skip-permissions`, men `/goal` endrer ikke tillatelsesmodusen.
- **Startprompten** (`.docs/implementation-artifacts/autonomous-run-prompt.md`, commit `e5f8389`, ikke pushet) har fått en bruksanvisning: `caffeinate -i claude --dangerously-skip-permissions`, deretter `/goal ` og den innlimte teksten (3 136 tegn). Promptteksten har fått en sjekkbar sluttbetingelse: hver story står som done, eller som blocked med logget grunn og et åpent punkt, og Claude viser siste testkjøring på main og `sprint-status.yaml` før oppsummeringen.
- **Push:** Steffen svarte «yes» på spørsmålet om å pushe; `e5f8389` og loggen ble pushet til main.
- **Klarsjekk** (prompt: «så er alt klart for å ta overnightrunnet nå, jeg har alle apper og cli jeg trenger»): git rent og likt med origin, Docker kjører, `gh` er innlogget med `repo`-tilgang, `.env` har nøkkel og er gitignorert, Mac-en lader, 96 GB ledig.
- **Caffeinate** (prompt: «kan du sette på caffinate moden her i denne chatten»): `caffeinate -i -w` startet mot denne Claude-prosessen; slås av når økten lukkes.
- **Bruksgrenser** (prompt: «will the ai continiue after i reach my limit when i get my limit back again?»): ifølge dokumentasjonen settes målet på pause og fortsetter etter nullstilling, så lenge økten er åpen. Tom kreditt fjerner målet. Ikke testet her.
- **Playwright** (prompt: «Har jeg playright som du kan bruke til å sjekke og teste appen på underveis?»): ja, via det nedlastede Docker-imaget, slik arkitekturen beskriver. Claude foreslo skjermbilder i UI-stories; Steffen svarte «ok perect». Startprompten har fått en linje om skjermbilder på 360 px og desktop som Claude ser på og retter etter (commit `9b4570a`, 3 378 tegn).
- Kjøringen ble **ikke** startet, etter Steffens ønske.

### Åpne punkter
- Start nattkjøringen når Steffen sier fra (se bruksanvisningen i startprompten).

## 2026-12-15 kl. 01:21 — Steffen Melheim

### Oppgave
Steffens prompter, ordrett:
- «hvor finner jeg goal prompten»
- «sensor har en egen goal.md fil. burde jeg ha det? og burde jeg ha helhetlig sjekk av appen med playwright?»
- «ja, legg det til og commit»

Steffen ville finne startprompten, vite om han trenger en egen goal.md, og om nattkjøringen bør ende med en helhetlig Playwright-sjekk av hele appen.

### Plan
- Vise hvor startprompten ligger.
- Vurdere goal.md mot det som allerede finnes.
- Legge til et siste steg i startprompten for en helhetlig sjekk og holde den under 4 000 tegn.

### Resultat
- Startprompten ligger i `.docs/implementation-artifacts/autonomous-run-prompt.md`.
- **goal.md:** Claude rådet imot. Startprompten er allerede versjonert, datert og koblet til beslutningsloggen, og en kopi ville gitt to versjoner å holde i sync. Sensorveiledningen er grunnlaget for vurderingen og lastes allerede via CLAUDE.md.
- **Helhetlig sjekk:** Claude foreslo et siste steg, og Steffen godtok det uendret. Etter siste story skal kjøringen lage branchen `story/final-check`, starte appen fra en ren klone kun etter README.md og uten API-nøkkel, og skrive én Playwright-e2e-test som kjører kjerneflytene fra PRD-en fra start til slutt, med feil input, gjentatte handlinger og axe. Den skal også ta skjermbilder på 360 px og desktop, rette det den finner, og deretter gjennomgås, logges og merges som en story. Sluttbetingelsen krever nå også at den sjekken er merget eller blocked. Grunn: hver story tester bare sine egne skjermer, mens sensor følger README og går gjennom hele flyten.
- Promptteksten er nå 3 807 tegn (grensen er 4 000). Commit `3ba9286`, ikke pushet.
- **Nødbrems** (prompt: «Nødbrems. Sensor stopper hvis fem stories på rad ender som blocked, og hvis CI på main er rød etter fem forsøk på å rette den. Uten en slik regel kan du oppfylle målet ditt på papiret ved at alt blir merket blocked. Det er et svakt mål. legg til disse to som sensor har også»): to stoppregler er lagt inn. Kjøringen stopper hvis fem stories på rad ender som blocked, eller hvis testkommandoen på main fortsatt feiler etter fem forsøk på å rette den. Oppsummeringen skal da begynne med STOPPED BY EMERGENCY BRAKE og årsaken, og sluttbetingelsen godtar en stopp bare når den oppsummeringen er skrevet.
- **Korrigert:** v1 har ingen CI (`epics.md:173`: testkommandoen i containeren er merge-porten, AD-15). Regelen gjelder derfor testkommandoen på main i stedet for CI.
- Promptteksten ble 4 162 tegn og er strammet inn til 3 980 uten at innholdet er endret: kortere eksempel på commit-melding, kortere tekst om skjermbilder og retrospektiver, og setningen om kort sammendrag er flyttet inn i steg 1. Commit `fb0255f`, ikke pushet.
- **Push** (prompt: «ja, push til main»): `3ba9286`, `fb0255f` og loggene ble pushet til main (`20bc81c..2799be8`).
- **GOAL.md** (prompter: «[Image #1] sensor skriver denne promten. hvordan bør jeg skrive min?» og «i want to do it like the sensor»): skjermbildet viser at sensor starter med `/goal gjennomfør oppgaven som står i …\GOAL.md`. Claude anbefalte først å la sluttbetingelsen stå i selve `/goal`-linja, siden dommer-modellen ikke kan åpne filer. Steffen valgte å gjøre det som sensor. Startprompten er flyttet til `GOAL.md` i prosjektroten med `git mv`, så historikken følger med, og startes med `/goal gjennomfør oppgaven som står i GOAL.md`. For at dommeren likevel skal se betingelsen, skal Claude først sitere «Done when»-delen ordrett i samtalen. Uten 4 000-tegnsgrensen er formuleringene som ble kuttet satt tilbake, og nødbremsen har fått regelen om åtte blocked stories totalt. Commit `f4750b9`.

### Åpne punkter
- Start nattkjøringen når Steffen sier fra (står allerede i issues.md).

## 2026-12-15 kl. 01:33 — Steffen Melheim

### Oppgave
Steffens prompt, ordrett:
- «Merget og grønn main. Sensor har dette som en egen betingelse (punkt 2). Din «Done when» ber bare agenten vise testkjøringen. Dette er den største forskjellen, og det viktigste å rette opp. Hva nødbremsen betyr. Hos sensor betyr stopp at målet ikke er nådd. Stoppet står i en egen liste og skal forklares i loggen. Hos deg regnes nødbremsen som ett av to måter målet kan nås på. Begge deler fungerer, men sensors variant er ærligere: et stopp er en feil, ikke en suksess. Du kan beholde din løsning hvis du bare vil sikre at kjøringen avsluttes, men da er det greit å vite at den er et bevisst valg. endre mine punkt i goal.md fila til mer like sensors sine»

### Plan
- Skrive om «Emergency brake» og «Done when» i `GOAL.md` etter sensors modell.

### Resultat
- **Done when:** målet er nådd bare når alle stories og sluttsjekken er merget til main via PR og står som done, testkommandoen (og e2e-nivået) er grønn på main etter siste merge, og Claude har vist testkjøringen og `sprint-status.yaml` før oppsummeringen. En blocked story, en åpen PR eller en nødbrems betyr at målet ikke er nådd.
- **Nødbrems:** et stopp er nå en feil, ikke en måte å fullføre på. Oppsummeringen begynner med «GOAL NOT MET: STOPPED BY EMERGENCY BRAKE» og årsaken, blocked og ikke-startede stories står i en egen liste med grunn, og sesjonsloggen skal forklare stoppet.
- Konsekvens Steffen bør kjenne til: siden dommeren aldri vil svare «met» etter et stopp, avsluttes ikke `/goal` av seg selv da. Steffen må stoppe med `/goal clear` (eller dommeren kan svare «impossible»).

- **«Real effort» → tall** (prompt: «LEgg også inn dette [Image #2]», skjermbildet sier: «Hvis du legger til «merget til main og testene grønne på main» som et eget krav, og bytter ut «real effort» med et tall, har du det samme målet som sensor»): kravet om merget og grønn main var allerede lagt inn (`ee8b60a`). Claude byttet «after a real effort» med «still red after five attempts to fix it». Tallet fem er valgt for å matche regelen for main.

- **Push** (prompt: «ja, push til main»): `ee8b60a`, `b9a46a6` og loggene ble pushet til main (`d04cdf5..d52dc97`).

### Åpne punkter
- Start nattkjøringen når Steffen sier fra (står allerede i issues.md).
