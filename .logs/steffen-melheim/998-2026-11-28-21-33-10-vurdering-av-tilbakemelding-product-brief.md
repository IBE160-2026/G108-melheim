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
