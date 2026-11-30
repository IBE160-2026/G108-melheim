# Vurdering av tilbakemelding på product brief

## 2026-11-28 kl. 21:33 — Steffen Melheim

### Oppgave
Se på forslagene til ny product brief i tilbakemeldingen fra faglærer, gi en vurdering av dem, og deretter oppdatere `brief.md` slik at den følger tilbakemeldingen strengt.

### Plan
- Lese tilbakemeldingen (`tilbakemelding-product-brief.md`, datert 2026-10-06) mot `brief.md`, `addendum.md` og `.memlog.md`.
- Vurdere hvilke forslag som bør følges, og hva tilbakemeldingen ikke dekker.
- Skrive om `brief.md` etter tilbakemeldingen, uten egne tillegg utover det den krever.

### Resultat
- Anbefalte å følge de tre hovedendringene. Brukeren valgte å følge tilbakemeldingen strengt.
- `brief.md` oppdatert (commit `293976c`, pushet til `origin/main` på brukerens forespørsel, sammen med loggcommitene): v1 for én bruker, neste trinn med venner, ikke-samtidige dueller og ledertavle, funksjonelle suksesskriterier, regler for XP og streak, konkret studentsituasjon, mobilflyt, tekniske valg (testmodus, testbruker, `.env`, testnotater), forretningsmodellen flyttet til Vision, og begrunnelse for redusert omfang.
- Tolkninger: brukerkonto er beholdt i v1 (tilbakemeldingen ber om ferdige testbrukere), KI-sammendrag er tatt ut av v1 (ikke med i foreslått minimal v1), og verdiene i XP-/streak-reglene er foreslått av KI og merket `[ASSUMPTION]`.
- `.env` er allerede dekket av `.gitignore`.
- Brukeren besluttet at alt av typen «hvis tid» kuttes, og at prosjektet maks skal ha middels vanskelighetsgrad. `brief.md` er endret deretter (commit `b7ce84a`, pushet til `origin/main` på brukerens forespørsel, uten de to foreslåtte tekstrettelsene): «Next Step» er fjernet, venner, dueller og ledertavler står under «Not Included», og konkurransepunktene, risikoene og overskriftene er skrevet om. Daglig KI-grense og feilrapportering er tatt ut av risikoteksten siden de ikke er i omfanget. Dette erstatter v1/neste-trinn-inndelingen over.
- Kontrollerte `brief.md` mot tilbakemeldingen: «Endre»-punktene i briefen er rettet. Bevisst avvik: ingen «neste trinn». Hullene står under åpne punkter.
- Brukeren valgte OpenRouter som KI-tjeneste. Setningen om OpenRouter og testmodus er lagt inn under «Technical Choices» i `brief.md` (commit `b77d4c5`, pushet til `origin/main` på brukerens forespørsel). Valg av webstakk utsettes til arkitektursteget; PRD kan lages først.

### Åpne punkter
- Bekrefte verdiene i XP- og streak-reglene i `brief.md`.
- Velge webstakk i arkitektursteget.
- Lage testnotater med forventede spørsmål.
- Rette punkt 2 under «What Makes This Different», som ikke lenger er en reell forskjell.

## 2026-11-30 kl. 22:32 — Steffen Melheim

### Oppgave
Se status i BMad-flyten og ferdigstille product brief før PRD.

Prompt: «/bmad-help»

Oppfølging, prompt: «CB» (valgte «Create Brief», `bmad-product-brief`)

Oppfølging, prompt: «Just do what yput think is best and makes most sense. but keep in mind that this project should me at max a medium difficulty. I want it to be easy-medium»

Oppfølging, prompt: «regaridng next steps: 1. looks goos. 2. yes» (godkjente valgene i oversikten, og push og pull request)

Oppfølging, prompt: «yes» (svar på om pull request #5 skulle merges)

### Plan
- Gå gjennom de åpne punktene i briefen og legge fram forslag for brukeren.
- Etter at brukeren delegerte valgene: forenkle briefen mot lett til middels vanskelighetsgrad uten å kutte kjernefunksjonene.
- Kjøre `bmad-review` (struktur og språk) i samme økt, uten underagenter, sette status `final` og committe på branchen `docs/brief-finalize`.

### Resultat
- Commit `debd52d` på `docs/brief-finalize` (`brief.md`, `addendum.md`, `.memlog.md`). `brief.md` har nå `status: final`.
- Brukeren korrigerte vanskelighetsgraden fra «maks middels» til lett til middels. Tilbakemeldingen fra faglærer vurderer prosjektet uten den sosiale delen som «enkelt til middels», så kjernefunksjonene er beholdt.
- Valgene under er gjort av KI etter delegering. Brukeren fikk dem i en oversiktstabell og godtok dem.
- Punkt 2 under «What Makes This Different» er fjernet; to punkter står igjen.
- XP og streak: 10 XP per riktig svar, XP også ved ny gjennomføring, flashcards gir ingen XP, men teller for streaken. Fullført quiz og flashcard-runde er definert.
- Testmodus lager enkle flashcards og spørsmål fra den opplastede teksten, ikke ferdiglaget innhold. Det gamle opplegget kunne ikke gi riktige sidehenvisninger.
- Forenklet: kun flervalgsquiz og PDF med markerbar tekst. Glemt passord, e-postbekreftelse, innlogging via andre tjenester, skannede eller håndskrevne notater, redigering av kort og spaced repetition står under «Not Included».
- Nye suksesskriterier: norsk og engelsk innhold følger språket i notatene, og hele flyten virker i testmodus.
- Avvist av KI (begrunnelse i `addendum.md`): ferdiglaget testinnhold, XP bare første gang, og kildehenvisning som nytt tredje skille.
- Avvik fra tilbakemeldingen: ingen kjente. Briefen er fortsatt ca. 1340 ord, litt over retningslinjen på to sider; ingen godkjente deler er kuttet.
- Gjennomgang: fire små rettelser fra struktur- og språkgjennomgangen er lagt inn, og `git diff --check` var uten funn. Kun dokumentasjon, ingen kode eller tester.
- Godtatt: push og pull request. https://github.com/IBE160-2026/G108-melheim/pull/5 er åpnet.
- Godtatt: merge av PR #5. Merges av Claude med merge-commit etter at denne loggen er pushet. PR-en har ingen kommentarer eller reviews, og ingen menneskelig gjennomgang av diffen er registrert.
- Lukket i `issues.md`: XP- og streak-verdiene, punkt 2, avklaringen om ny gjennomføring og flashcard-runde, og gjennomlesingen av valgene.

### Åpne punkter
- Ta med punktene under «Input for the PRD» i `addendum.md` i PRD (korte notater og filgrenser, henvisning for tekstnotater, testmodus, språk på selve nettsiden).
