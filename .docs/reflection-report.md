# Refleksjonsrapport - Programmering med KI

## 1. Gruppeinformasjon

**Gruppenavn:** G108 (enkeltmannsgruppe)

**Gruppemedlemmer:**
- Steffen Melheim - stmel2072@himolde.no

**Dato:** 15.12.2026

---

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

AI Study Buddy er et nettsted for studenter. Studenten limer inn forelesningsnotater (opptil 15 000 ord) eller laster opp en PDF (maks 10 MB og 30 sider). Appen lager så flashcards og en kort flervalgsquiz med tre svaralternativer. Hvert spørsmål har et sitat fra notatene som kan sjekkes, slik at studenten kan se at spørsmålet ikke er funnet på. Planen har også med spillelementer (XP og en daglig streak med 7-dagers flammestripe) for å gjøre det mer motiverende å repetere. Grensesnittet er på norsk, har mørkt tema («Lommearkade») og er laget for mobil og PC.

Hovedmålet var å lage en enkel og pålitelig hjelp til eksamensforberedelse. Jeg la meg bevisst på nivået «lett til middels» og strøk ting som venner, dueller, ledertavler, spaced repetition og skannede notater.

En viktig designbeslutning er **testmodus**: appen skal kunne kjøres fullt ut uten KI-nøkkel. Spørsmål lages da med enkle regler (velger en setning på 5–40 ord, skjuler ett ord eller tall og lager tre alternativer). En felles «checker» sjekker hvert element mot notatene før det lagres. Dette gjør at sensor kan kjøre appen kun etter README. KI-modus via OpenRouter er planlagt som siste epic.

**Status per innlevering (15.12.2026):** Appen er fortsatt under utvikling. Planleggingen er ferdig, og Epic 1 (grunnmur, registrering, innlogging, hjem) og hele Epic 2 (2.1–2.7) er bygget, testet og merget. Det vil si 12 av 21 planlagte stories. Det fungerer i dag:
- registrering og innlogging
- hjem med tomtilstand og studiesett som bare eieren ser
- innliming av tekst og PDF-opplasting
- bakgrunnsgenerering med venteskjerm
- tydelige feilmeldinger for dårlige PDF-er
- sletting av studiesett
- en testbruker med ferdig studiesett, slik at sensor kan se appen uten å lage noe selv (story 2.7)

Det som ikke er ferdig er selve øvingsdelen (flashcard-runde, quiz, XP, streak) og KI-modus (Epic 3 og 4). Dette står i `README.md` og i `.docs/implementation-artifacts/sprint-status.yaml`.

### 2.2 Arbeidsmetodikk

**Oppgavefordeling.** Jeg har jobbet alene, så det var ingen fordeling mellom gruppemedlemmer. I stedet fungerte BMAD-agentene (analytiker, produktsjef, UX-designer, arkitekt og utvikler) som et slags team som jeg ledet. Jeg tok de viktige valgene, og KI skrev utkast og kode. Arbeidet er delt opp i stories. Hver story har én git-gren (`story/<nøkkel>`), én pull request og en sesjonslogg i `.logs/steffen-melheim/`.

**Verktøy for samarbeid.** Siden jeg jobbet alene brukte jeg ikke Teams. Jeg brukte:
- Git og GitHub (repoet `IBE160-2026/G108-melheim`) med 23 pull requests (#1–#11 planlegging, #12–#23 stories 1.1–2.7) og totalt 217 commits.
- Små commits med meldinger som «Story 2.6: code review fixes (...)», slik at kjeden krav → story → commit/PR → test kan følges.
- En sesjonslogg per økt, med mine prompts ordrett og hva som ble godtatt, avvist eller rettet.
- `.logs/steffen-melheim/issues.md` for åpne punkter.

Å jobbe alene har gått bra. Jeg sparte tid på punkter der en gruppe ville ha brukt tid på å bli enige, for eksempel når en mergekonflikt oppstår. Samtidig tapte jeg noe på å gjøre alt selv, og det hadde vært lærerikt å diskutere valg med andre underveis.

**Bruk av KI.** Jeg brukte Claude Code gjennom hele prosessen, strukturert med BMAD-metoden og skills. BMAD og skillsene var etter min vurdering helt avgjørende og en «game changer». Når alt henger sammen med BMAD (brief → PRD → UX → arkitektur → epics → stories), blir arbeidet mer systematisk og resultatet bedre enn om jeg bare chatter med KI. Jeg brukte også subagenter til tungt lesearbeid, uavhengige kodegjennomganger og bulk-endringer, slik at hovedøkten holdt seg liten. Til slutt brukte jeg `/goal`-kommandoen til å la KI bygge stories uten tilsyn (se 2.4).

### 2.3 Teknologi og verktøy

- **Frontend:** Next.js 16 og React 19 med TypeScript 5.9, Node 24. Vitest for tester, ESLint og Prettier. Det genereres en TypeScript-klient fra backendens `openapi.json` (openapi-typescript), slik at API-kontrakten er felles. Jeg droppet Tailwind, shadcn og TanStack Query (avvik fra tidlig teknologiforslag, se 2.4).
- **Backend:** Python 3.13 med FastAPI, Pydantic 2, SQLAlchemy 2 (synkron), Alembic, bcrypt for passord og pypdf for PDF. Pakkehåndtering med uv, lint og formatering med ruff.
- **Database:** PostgreSQL 18 i Docker. Testene kjører mot SQLite i minnet.
- **KI-verktøy:** Claude Code (med BMAD-skills, subagenter og `/goal`). Planlagt KI i selve appen: OpenRouter med en betalt modell med zero-retention (ikke bygget ennå). Uten nøkkel kjører appen i testmodus.
- **Test:** pytest (med `pytest-socket`, som forbyr nettverk), Vitest, Playwright og `@axe-core/playwright` for ende-til-ende og tilgjengelighet (WCAG 2.1 A/AA).
- **Andre verktøy:** Docker Compose (egne filer for dev, test og e2e), GitHub og `gh`, VS Code, BMAD-metoden og `impeccable`-skillen for design. Det eneste appen krever lokalt er Docker Desktop og git.

### 2.4 Utviklingsfaser

**Fase 1: Planlegging**

Planleggingen var en egen, lang fase, og den ble gjort stegvis med BMAD:

1. **Product brief** (første utkast 27.09.2026, tilbakemelding fra faglærer 06.10, revidert 28.11–30.11). Jeg valgte `/bmad-help`, deretter «CB» (Create Brief). Jeg ba KI om å velge det som ga mest mening, men holde prosjektet på «easy-medium». Resultatet var at «hvis tid»-funksjoner ble kuttet, OpenRouter ble valgt og quizen ble forenklet til flervalg med tekst-PDF.
2. **Sensorveiledningen** ble lagt inn i repoet og lastes via `CLAUDE.md`, slik at hver oppgave sjekkes mot vurderingskriteriene. Skillen `sesjonslogg` ble laget for å logge hver økt med ordrette prompts.
3. **Research og idémyldring** (30.11). Prompt: «Jeg ønsker at du kommer med potensielle research topics eller brainstorming topics som jeg burde sjekke opp før jeg lager PRD filen». Tre parallelle research-agenter og `bmad-brainstorming` ga blant annet testmodus-ideen. Jeg leste research-utkastet kritisk og rettet fire feil, blant annet en påstand om lagring av prompts og en feildatert studie.
4. **PRD** (06.12–13.12): «lets do fast path, but I´ll happily have a coaching path after». Resultatet er 29 funksjonelle og 12 ikke-funksjonelle krav. Jeg gjorde valget om en betalt zero-retention-modell (åpent spørsmål OQ-1). KI-utkastet ble gjennomgått av fem reviewere (blant annet mot sensorveiledningen).
5. **UX-design** (14.12). Tre konsepter som SVG-skisser for 16 skjermer: A «Papir og blekk», B «Lommearkade» og C «Avgang». Jeg valgte B. Dette ble `DESIGN.md` og `EXPERIENCE.md`. KI traff bra allerede på første forsøk, så jeg trengte ikke å be om mange nye varianter. Fra KI-forslagene utenfor PRD tok jeg bare inn 7-dagers flammestripen.
6. **Arkitektur** (14.12). Dokument med 15 beslutninger (AD-1–AD-15): modulær monolitt med tynn klient. Her avvek jeg fra det tidlige teknologiforslaget og dokumenterte avvikene.
7. **Epics og stories** (14.12). 4 epics og 21 stories med akseptansekriterier, kontrollert for dekning, avhengigheter og kriterier.
8. **Sprintplanlegging** (14.–15.12). «Implementation readiness» ble bestått med fem funn (M1–M5) som ble lagt inn i berørte stories. Det ble laget en `sprint-status.yaml`.
9. **Forberedelse til autonom bygging** (15.12). Jeg satte opp `GOAL.md`. Jeg sjekket i dokumentasjonen hvordan `/goal` virker, og la inn en nødbrems (stopp ved 5 blokkerte stories på rad). Jeg valgte også på forhånd hva KI skulle gjøre uten å spørre, og hva som er menneskeoppgaver. `CLAUDE.md` fikk en midlertidig seksjon som tillater push, PR og merge etter grønne tester og logget review.

I planleggingsfasen var KI rask og traff som regel det jeg ønsket. Mitt bidrag var å styre retningen, kutte omfang, rette feil i utkast og ta de viktige valgene.

**Fase 2: Utvikling**

1. **Autonom bygging med `/goal`** (15.12, ca. 04:06–11:12). Jeg startet med «gjennomfør oppgaven som står i GOAL.md». Hovedøkten koordinerte, og én subagent bygget én story om gangen:
   - `bmad-build` laget spec og implementasjon
   - `bmad-code-review` ga en uavhengig gjennomgang med flere lag (blind gjennomgang, kanttilfeller, hull i verifisering og akseptansekontroll)
   - funnene ble triagert i et «Review Triage Log», rettet, logget og merget
2. Slik ble stories 1.1–2.7 bygget. Ved story 2.6 var det 454 automatiserte tester (tallet er høyere etter 2.7): 254 backend (pytest), 131 frontend (Vitest) og 69 ende-til-ende (Playwright + axe). Alle er oppgitt som bestått i loggene. Alle kjører uten KI-nøkkel og uten nett.
3. Menneskeoppgaver som tastaturtest, test på ekte mobil, 200 % zoom og lesing av «gullfiler» ble forberedt og lagt i `.docs/testing/manual-test-log.md` og `issues.md`, ikke fylt ut av KI.
4. Det er dokumentert hver gang koden avviker fra planen (se 3.1 og `.docs/`). 127 av de 217 commits kom 15.12. Det speiler at KI bygget mye raskt, men prosessen er sporbar i loggene og PR-ene.

Epic 3 (flashcards, quiz, XP, streak) og Epic 4 (KI-modus via OpenRouter, fallback og modellsjekk) er planlagt og ligger som backlog.

---

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

**Utfordring 1: API-nøkler og hemmeligheter**
- Problem: Appen skal på sikt bruke en betalt OpenRouter-nøkkel, og repoet er offentlig og skal vurderes. Det er viktig at nøkkelen aldri havner i kode, logger eller commits, og at appen likevel kan kjøres uten nøkkel.
- Løsning: Nøkkelen ligger i `.env`, som er gitignorert. `.env.example` har en tom verdi, og tom nøkkel betyr testmodus. I koden er nøkkelen en `SecretStr` slik at den ikke skrives ut i klartekst, og det er en test på det. `GOAL.md` forbyr eksplisitt å skrive ut, logge eller committe nøkkelen. Nøkkelen skal bare brukes i de to KI-storiene.
- KI sin rolle: KI hjalp til med strukturen, men den første versjonen brukte en vanlig `str` for nøkkelen, noe som ville ha gitt lekkasje ved utskrift av innstillingene. Dette ble funnet i kodegjennomgangen av story 1.1 og rettet. Det viser at jeg må sjekke slike detaljer selv.

**Utfordring 2: Spørsmålsgenerering uten KI som alltid kan sjekkes**
- Problem: I testmodus må spørsmål lages med enkle regler, og alle skal kunne sjekkes mot notatene. Det ga mange kanttilfeller: «1900-tallet» og «CO2» ga spørsmål der svaret ble stående, «16 000» ble to tall, «ut.» ble tolket som forkortelse, sitat brutt av bindestrek ved linjeskift ble ikke funnet, og svaret kunne stå igjen i spørsmålet («Oslo-området»).
- Løsning: Bedre tokenmønstre, en lekkasjekontroll (hopper over elementet), forkortelsesregel, reserveløsning for sitat uten mellomrom i PDF, og en regel om å bruke første side ved flere treff. Én felles checker kontrollerer alt før lagring.
- KI sin rolle: KI skrev reglene og testene, men feilene ble funnet av tester og review, ikke av KI selv under skrivingen. Å vurdere om spørsmålene er gode må et menneske gjøre, så «gullfilene» skal leses manuelt av meg.

**Utfordring 3: Dobbelt sett ved bakgrunnsgenerering**
- Problem: Ved dobbeltklikk eller tapt svar kunne det lages to studiesett. Videre ga en gammel idempotensnøkkel et gammelt sett for endrede notater, og én enkelt 5xx-feil stoppet pollingen.
- Løsning: Siden sender en `Idempotency-Key` som lagres sammen med et fingeravtrykk av innholdet. Status går fra «making» til «ready», og pollingen tåler fem feil på rad. Omlasting nullstiller ikke ventetiden lenger. Et restproblem (sett som feiler blir stående i «making») er flyttet til story 4.1.
- KI sin rolle: Dette kom fram i uavhengig review (12 funn i story 2.3). Slike konsekvenser av «realistisk bruk» ble ikke tenkt på i første utkast.

I tillegg ble det i hver story funnet feil som KI hadde skrevet. Eksempler, med story:
- 1.1: 500-handleren logget «NoneType: None» og mistet stacktracen. Feilretting: `exc_info=exc`. `/docs` lå utenfor `/api`, og klienten godtok ukjente feilkoder.
- 1.4: utløpte sesjoner ble aldri slettet, og passord ble ikke NFC-normalisert før bcrypt.
- 2.4: ingen øvre grense på opplasting før skjemaet ble lest (nå avvises over ca. 11 MB med 413), og kontrolltegn i filnavn ga 500.
- 2.5: en tom PDF (0 sider) ble feilaktig meldt som «skannet».
- 2.6: «Avbryt» lukket dialogen mens sletting pågikk, og sletting sjekket ikke status atomisk.

Totalt ble det funnet godt over 100 review-funn på tvers av stories. De er loggført per story i `.docs/implementation-artifacts/`.

### 3.2 Samarbeidsutfordringer

Siden jeg jobbet alene var det ingen vanlige samarbeidsutfordringer som uenighet, kommunikasjon eller mergekonflikter, og det sparte meg tid. Ulempen er at jeg ikke fikk diskutere valg med andre underveis. Det gjør at jeg hadde ingen som kunne utfordre beslutningene mine, og jeg måtte selv være «den kritiske kollegaen». Jeg løste dette delvis ved å la uavhengige KI-reviewere gå gjennom hver story og dokumentet. Det er likevel ikke det samme som en medstudent som kjenner kursets forventninger.

### 3.3 KI-spesifikke utfordringer

- **Bruksgrensen på 5 timer.** Grensen ble ofte nådd raskt, spesielt etter at jeg tok i bruk `/goal`. Kjøringen stoppet midt i kodegjennomgang for story 1.1 og 1.5, og jeg måtte be KI fortsette der den slapp etter nullstilling. Dette ga også avbrudd i planleggingen (PRD-trinnet 07.12).
- **Småspørsmål som stopper prosessen.** Det hendte at KI spurte om små ting og ventet på svar, mens jeg trodde at den satt og jobbet. Jeg kom hjem og så at den bare hadde jobbet noen minutter. Løsningen var å forhåndsbestemme valg i `GOAL.md` («ikke spør, ta valget og logg det som delegert») og å gi hver story en spec som ikke krever flere avklaringer.
- **Feil kode og misforståelser.** KI skrev kode som så riktig ut, men hadde feil i kanttilfeller (se 3.1). Jeg håndterte det med tester, lint og typesjekk, uavhengig code review og logging av hvert funn. Underveis gjorde KI også feil som ble fanget av testkjøring, for eksempel `sed -i` som oppfører seg annerledes på macOS, og at passord-PDF-er trengte et ekstra bibliotek.
- **Ujevn review-kvalitet.** I noen stories brukte KI fire parallelle review-lag, i andre én subagent, og i story 2.5 gjorde hovedøkten selv reviewen. Jeg må følge med på at kvalitetssikringen er like god hver gang.
- **Utdatert dokumentasjon.** README og noen planleggingsdokumenter ble ikke alltid oppdatert like raskt som koden, noe jeg må rydde opp i. Her er det en risiko når KI jobber raskt.

---

## 4. Kritisk vurdering av KI sin påvirkning

### 4.1 Fordeler med KI-assistanse

**Effektivitet og produktivitet:**
- Med KI ble ellers uoverkommelig arbeid mulig for én person. Planleggingen (brief, PRD, UX, arkitektur, 21 stories) og 12 stories med over 450 tester ble gjort på noen uker, hvorav bygging av de første 11 stories gikk på ca. 7 timer i én autonom kjøring.
- Raskest gikk dokumentasjon, boilerplate (Docker, API-klient, skjemaer), tester og tilgjengelighetskontroller, som KI skriver systematisk.
- `/goal` viste at KI kan jobbe på egenhånd gjennom en hel kjede av stories når planleggingen er god nok.

**Læring og forståelse:**
- Jeg lærte at BMAD og en solid arkitektur må være på plass før implementeringen begynner. Planen er det KI holder seg til, og når den er god, blir resultatet godt.
- Jeg lærte hvordan en komplett utviklingsprosess ser ut, fra brief til PR, test og review, og hvordan stories, akseptansekriterier og tester henger sammen.
- Jeg har lært mye om hvordan man bruker agenter, subagenter og skills, og hvor viktig det er å styre dem.

**Kvalitet på koden:**
- KI skrev konsekvent kode med ryddig struktur, lint og typer, og mange tester per funksjon.
- Uavhengig review fant feil jeg neppe hadde sett selv, for eksempel passord-normalisering, atomisk sletting og fokus-håndtering i dialoger for tastaturbrukere.
- Dokumenterte feil og rettinger (se 3.1) viser at kvaliteten ble bedre iterativt, ikke bare ved første forsøk.

### 4.2 Begrensninger og ulemper

**Kvalitet og pålitelighet:**
- KI skriver ofte kode som virker i hovedsporet, men glemmer kanttilfeller (se eksemplene i 3.1). Jeg oppdaget dem gjennom tester, lint, uavhengig review og de manuelle testene som er forberedt.
- Samme kvalitet kan ikke tas for gitt: review-nivået varierte, og dokumenter ble utdaterte. Det krever at jeg selv følger med.

**Avhengighet og forståelse:**
- Fordi KI bygde 11 stories i en autonom kjøring, har jeg ikke skrevet eller lest hver kodelinje. Jeg styrer og kvalitetssikrer mer enn jeg koder. Det er en fordel for tempo, men en risiko for læring: jeg forstår kodedetaljene dårligere enn om jeg hadde skrevet dem selv.
- Jeg har kompensert ved å lese specene, reviewfunnene og loggene, og ved å bruke testene som dokumentasjon av hva koden skal gjøre.

**Kreativitet og problemløsning:**
- KI ga raskt gode forslag (UX-konseptene traff nesten første gang), og det gjorde at jeg valgte blant forslag i stedet for å skissere selv. Det sparer tid, men gir mindre trening i egen kreativitet.
- Jeg valgte også aktivt å kutte omfang og avvise forslag (f.eks. kun flammestripen fra UX-forslagene) for å holde prosjektet på riktig nivå.

### 4.3 Sammenligning: Med og uten KI

Uten KI ville prosjektet ha tatt mye lengre tid, og det ville vært for stort for meg alene på ett semester. Dette gjelder særlig omfanget i planleggingen, Docker-oppsettet, testene (nær 450) og tilgjengelighetskontrollene. Det som ville blitt lettere uten KI er at jeg hadde forstått hver kodelinje, og at jeg selv hadde møtt og løst problemene. Det som ville blitt vanskeligere er nesten alt annet: PDF-håndtering, generering av spørsmål, bakgrunnsjobber, ende-til-ende-tester og dokumentasjonen. Sluttresultatet ville vært mindre og antakelig med færre tester. Med KI ble produktet større og bedre dokumentert, men jeg trenger mer tid på å forstå det.

### 4.4 Samlet vurdering

KI var en stor netto positiv faktor. Den gjorde et prosjekt mulig som jeg ikke kunne klart alene i løpet av semesteret, og den ga en systematisk prosess med dokumentasjon og tester. Den viktigste lærdommen er at KI er et sterkt verktøy, men at det er helt avgjørende hvordan man bruker det. God planlegging (BMAD, arkitektur, stories og akseptansekriterier), tydelige regler i `CLAUDE.md` og `GOAL.md`, og uavhengig review gir et godt resultat. Uten dette ville det samme verktøyet gitt mye mer feil.

---

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

- **Ansvar:** Jeg er ansvarlig for koden, uansett hvem som skrev den. KI har ikke ansvar, og jeg kan ikke skylde på den hvis noe er feil. Derfor har jeg gått gjennom spec, review og tester selv, og logget det.
- **Kvalitetssikring:** Automatiske tester (ca. 450), lint, typesjekk, uavhengig kodegjennomgang per story, tilgjengelighetstester med axe og manuelle tester som er planlagt for ting maskinen ikke kan vurdere (kvaliteten på spørsmål, tastatur, skjermleser).
- **Opphavsrett og IP:** Det er uavklart hvem som eier KI-generert kode, og KI kan ha lært av åpen kildekode med lisenser. Jeg behandler koden som min egen innlevering, men sier tydelig at KI har skrevet mesteparten. Notatene studenter laster opp tilhører studenten eller skolen, og derfor må appen ikke dele dem videre. Spørsmålet om skolens regler for opplasting av forelesningsstoff til KI er et åpent punkt i `issues.md`.

### 5.2 Transparens

- Det bør være åpent at KI er brukt, både i innleveringer og i produkter. Det gjør det mulig å vurdere arbeidet riktig og å forstå hvor feil kan komme fra.
- Jeg dokumenterer KI-bruken med sesjonslogger med ordrette prompts, `Co-Authored-By` i commits, review-logger per story og beslutningslogg for avvik fra planen. Planleggingsdokumentene viser også hva KI foreslo og hva jeg valgte bort.
- Hvis man ikke er åpen, kan man bryte regler, misvise egen kompetanse og gjøre det vanskelig å finne feil. For appen er det også viktig at brukeren vet når innhold er KI-generert (personvernvarsel er planlagt).

### 5.3 Påvirkning på læring og kompetanse

- Det er en risiko at man blir en «bestiller» som ikke forstår koden, og at ferdigheter som feilsøking, algoritmetenkning og å lese stacktraces svekkes.
- I mitt tilfelle har jeg utviklet andre ferdigheter: planlegging, kravstilling, arkitektur, å styre agenter og å vurdere kode kritisk. Men jeg risikerer å ikke trene på selve kodingen.
- Balansen er å bruke KI til det som er rutine, og selv forstå og kunne forklare det som er kritisk (sikkerhet, data, arkitektur).

### 5.4 Arbeidsmarkedet

- Utbredt KI-bruk vil sannsynligvis redusere behovet for rutinemessig koding og øke behovet for folk som kan planlegge, definere krav, designe arkitektur, teste og kvalitetssikre. Roller som arkitekt, testansvarlig og produkteier blir viktigere, mens ren oversettelse av ferdige krav til kode blir mindre viktig.
- Jeg synes en karriere innenfor dette virker interessant, og jeg vil lære mer om det. Dette prosjektet har vist meg at det er stort rom for å jobbe med systematikk og styring av KI, og jeg ser for meg en rolle som kombinerer teknisk forståelse og prosessansvar.

### 5.5 Datasikkerhet og personvern

- I selve utviklingen delte jeg prosjektkode, planleggingsdokumenter og eksempelnotater (syntetiske, ingen ekte forelesnings-PDF-er) med Claude Code. Jeg har ikke lagt inn personopplysninger i prompts.
- Hemmeligheter ligger i `.env`, som er gitignorert. `.env.example` har ingen ekte verdier, og nøkler er `SecretStr` i koden. Skjermbilder og lokale filer ligger utenfor versjonskontroll.
- Autonom bygging kjørte med utvidede rettigheter (`--dangerously-skip-permissions`). Det gir KI mulighet til å kjøre kommandoer uten å spørre. Jeg reduserte risikoen med tydelige regler i `GOAL.md` (aldri force-push, aldri skrive ut nøkler, nødbrems), kjøring på egen maskin og at alt går gjennom git slik at det kan sees og rulles tilbake.
- Appen lagrer passord med bcrypt, har ingen e-post, bruker HttpOnly-cookies og lar hver student bare se egne data (testet med to studenter).
- Når KI-modus bygges skal bare teksten fra studentens notater sendes, til en betalt modell med zero-retention, og brukeren skal få et personvernvarsel først. Åpne spørsmål om databehandleravtale og skolens regler står i `issues.md`.
- Generelt: man bør anta at alt man sender til en KI-tjeneste kan forlate maskinen, ikke legge inn hemmeligheter eller personopplysninger, lese vilkårene og velge tjenester med klare regler for lagring.

---

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

- KI-generert kode er ofte ryddig og godt strukturert, men det er mye av den, og volumet gjør det vanskelig å holde oversikt. Vedlikehold avhenger av at spec, arkitektur og tester holdes oppdatert, siden det er det som forklarer hvorfor koden er slik.
- KI-kode kan være like forståelig som menneskeskrevet kode. Her hjalp faste regler (ESLint, Prettier, ruff, navnekonvensjoner) og en tydelig mappestruktur.
- Det er vanskeligere å debugge kode man ikke har skrevet selv. Testene og de loggførte review-funnene er derfor viktige hjelpemidler. Jeg har også en liste over kjente svakheter i `deferred-work.md`.

### 6.2 Standarder og beste praksis

- KI følger ikke alltid beste praksis uten at man ber om det. Eksempler fra prosjektet: hemmelighet som vanlig `str`, loggføring uten stacktrace, manglende grense på opplasting, og at filer i tillegg ble navngitt i strid med prosjektets egen regel (PascalCase).
- En tydelig kontrakt (OpenAPI-skjema som sjekkes av tester), lint og tilgjengelighetstester fanger mye. Likevel må forslagene valideres, og jeg la noen valg om fra tidlige forslag, for eksempel synkron SQLAlchemy og `httpx` fremfor et tyngre rammeverk, fordi det var enklere og passet prosjektets nivå.

### 6.3 Fremtidig utvikling

- KI vil sannsynligvis gjøre at utviklere skriver mindre kode for hånd og bruker mer tid på krav, arkitektur, review og testing. Agenter som kan jobbe selvstendig, som `/goal`, vil bli vanligere.
- Ferdigheter som blir viktigere: å formulere krav presist, systemforståelse, sikkerhet og personvern, kodegjennomgang, testing og å styre og kontrollere KI.
- Mine anbefalinger: planlegg først, bruk en fast metode (som BMAD), la uavhengige reviewere kontrollere arbeidet, skriv tester sammen med koden, logg prompts og beslutninger, og behold ansvaret selv.

---

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

1. En god planleggingsfase med BMAD og arkitektur er avgjørende før implementeringen starter.
2. KI kan jobbe selvstendig gjennom `/goal`, men bare hvis planen, reglene og valgene på forhånd er tydelige.
3. KI-generert kode trenger alltid uavhengig kvalitetssikring: tester, lint og review fant mange feil i kode som så riktig ut.
4. Dokumentasjon og logging må holdes oppdatert, ellers blir den raskt utdatert når KI bygger fort.
5. KI er et sterkt verktøy, men resultatet avhenger helt av hvordan man bruker det.

### 7.2 Hva ville dere gjort annerledes?

- **Tekniske valg:** Jeg ville satt opp automatisk test mot Postgres tidlig (testene kjører nå mot SQLite) og sjekket README mot koden etter hver story.
- **Bruk av KI:** Jeg ville delt `/goal`-kjøringen i mindre deler for å unngå 5-timersgrensen, og forhåndsbestemt flere småvalg i `GOAL.md` slik at kjøringen ikke stoppet på småspørsmål. Jeg ville også brukt samme review-oppsett (flere uavhengige lag) i alle stories.
- **Samarbeid og organisering:** Jeg ville forsøkt å få en medstudent til å se over beslutningene mine underveis, siden jeg jobbet alene. Jeg ville også satt av tid tidligere til å fullføre øvingsdelen (Epic 3), slik at appen hadde vært komplett ved innlevering.

### 7.3 Anbefalinger

- **Råd om effektiv bruk av KI:** Bruk en fast metode som BMAD, skriv ned krav og beslutninger før koding, og del arbeidet i små stories med tester.
- **Fallgruver å unngå:** Å tro at KI-kode er riktig fordi den ser riktig ut, å la dokumenter bli utdaterte, og å starte lange autonome kjøringer uten tydelige regler og nødbrems. Husk også at bruksgrenser kan stoppe arbeidet midt i.
- **Beste praksis:** Uavhengig review per story, sesjonslogger med ordrette prompts, én gren og én PR per story, og manuell sjekk av det maskinen ikke kan vurdere.

### 7.4 Personlig refleksjon (individuelt)

**Steffen Melheim:**
Dette prosjektet har lært meg at en god plan og en tydelig prosess er det som gjør at KI leverer det jeg ønsker. BMAD og skillsene gjorde jobbingen mer systematisk, og å se KI bygge flere stories på egenhånd gjennom `/goal` var en sterk opplevelse. Samtidig har jeg sett at KI gjør feil i detaljene, og at det er mitt ansvar å fange dem. Uten KI ville prosjektet vært alt for stort for meg alene på ett semester, så for meg var KI stort sett positivt. Jeg synes en karriere innenfor dette virker interessant, og jeg ønsker å lære mer om å planlegge, styre og kvalitetssikre KI-assistert utvikling. Min viktigste lærdom er at AI er et sterkt verktøy, men at det er helt avgjørende hvordan du bruker det.

---

## 8. Vedlegg (valgfritt)

- GitHub-repo: https://github.com/IBE160-2026/G108-melheim
- Planlegging: `.docs/planning-artifacts/` (product brief, PRD, arkitektur, UX, epics, readiness)
- Implementasjon og review per story: `.docs/implementation-artifacts/`
- Sesjonslogger med prompts: `.logs/steffen-melheim/`
- Testplan og manuell testlogg: `.docs/testing/`
- Skjermbilder: `.docs/images/log-in-desktop.png`, `.docs/images/log-in-phone.png`, UX-skisser i `.docs/planning-artifacts/ux-designs/`

---

**Ordantall:** Ca. 4 000

**Forventet lengde:** 3000-5000 ord (avhengig av gruppestørrelse og prosjektets kompleksitet)
