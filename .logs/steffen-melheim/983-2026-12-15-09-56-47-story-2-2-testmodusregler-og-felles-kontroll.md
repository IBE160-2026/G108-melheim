# Story 2.2: testmodusregler og den felles kontrolløren

## 2026-12-15 kl. 11:00 — Steffen Melheim

### Oppgave
Del av den autonome byggekjøringen. Brukerens prompt, ordrett: «gjennomfør oppgaven som står i GOAL.md». Hovedøkten ga denne storyen til en subagent: bygg story 2.2 (`2-2-test-mode-rules-and-the-shared-checker`): FR-19-reglene i testmodus, den delte kontrolløren (`checker`) bak `make_items`, eksempelnotater (NFR-4) og gullfiler, og rett readiness-funn M1 (AD-6 «første side»). Ingen ekte forelesnings-PDF-er; OpenRouter-nøkkelen ble ikke brukt.

### Plan
- bmad-build, spec: [spec-2-2-test-mode-rules-and-the-shared-checker.md](../../.docs/implementation-artifacts/spec-2-2-test-mode-rules-and-the-shared-checker.md). Implementert direkte i økten.
- Backend: `generation/checker.py`, `quotes.py` (normalisering med posisjonskart tilbake til originaltekst), `stopwords.py`; `test_mode.py` skrevet om; `make_items` returnerer bare kontrollerens utdata.
- Tre eksempelnotater (nb, nn, en) i `sample-notes/`, gullfiler i `backend/tests/golden/`, lesearket `.docs/testing/test-mode-golden-review.md`.
- Dokumenter: M1 i AD-6 og epics-inventaret, OQ-5 avgjort, sluttverdier i PRD-tillegget (1.3), README.
- Kodegjennomgang med en uavhengig subagent (12 funn).

Delegerte beslutninger (ingen å spørre):
- Fjerning av topp- og bunntekst og PDF-spesifikk sammenføyning hører til PDF-uttrekket og flyttes til 2.4; eksempel-PDF-er og problemfiler (NFR-4) også (`deferred-work.md`).
- Et fjerde svartrinn («andre ord på 4+ bokstaver», sist i rangeringen) er lagt til, så korte notater fortsatt gir kort. Årstall og andre tall har egne typer for gale alternativer.
- Lempede grenser 5 til 40 ord; spørsmålsteksten som peker bakover («Dette», «This») tillates da igjen.
- Svarordet «første ord» og ordinaltall før månedsnavn («12. mars») brukes aldri som svar. Tokens som «1960s», «1900-tallet» og «CO2» er aldri tall.
- Versjonsmerket for testmodus er `test-mode-2`.

### Resultat
Commits på `story/2-2-test-mode-rules-and-the-shared-checker`: 0464ca1 (spec), 9c909da (kontrollør og regler), 0131d03 (eksempelnotater og rettinger), 49b0929 (tester og gullfiler), 314223e (lesark, dokumenter, README), 505f401 (rettinger etter gjennomgangen), pluss logg.

Tester: den ene testkommandoen er grønn (pytest 192, Vitest 82, ruff, ESLint, Prettier, tsc, OpenAPI-sjekk) og e2e-nivået er grønt (49 Playwright-tester med axe), uten nøkkel og uten nett. Ingen UI-endring, så ingen nye skjermbilder.
FR-13 over eksempelfilene: Bokmål (1 151 ord), Nynorsk (903) og engelsk (1 105) gir hver 15 kontrollerte kort (minst 10 kreves). OQ-5 er avgjort: 800 ord holder.

**Sluttverdier (navngitte konstanter i `backend/app/modules/generation/test_mode.py`):** `MIN_SENTENCE_WORDS`=8, `MAX_SENTENCE_WORDS`=30, `RELAXED_MIN_WORDS`=5, `RELAXED_MAX_WORDS`=40, `RELAX_BELOW`=10, `MIN_ANSWER_LETTERS`=4, `FREQUENT_MIN`=2, `FREQUENT_MAX`=6, `MAX_LENGTH_DIFFERENCE`=3, `PREFERRED_ENDINGS`=(ene, ing, en, et, er), `MAX_CANDIDATES`=45, `BLANK`=`_____`; `BACK_POINTING` og `ABBREVIATIONS` er ordlister; stoppordlista ligger i `stopwords.py` (333 ord, nb/nn/en slått sammen). Kontrolløren: `MAX_QUOTE_WORDS`=40, `MAX_ITEMS`=15, blanding med `Random(f"{seed}:{p}")`.

**Feil funnet i KI-generert kode, og hvordan de ble rettet:**
- *På eksempelnotatene, før gjennomgangen:* (1) «1900-tallet» og «CO2» ga spørsmål der svaret ble stående (blankingen stoppet ved bindestrek/sifre); nytt tokenmønster der slike tokens ikke er tall, pluss en lekkasjekontroll som hopper over elementet. (2) «16 000» ble to tall, og «000» ble svar; tusenskilletegn er nå ett token. (3) «ut.» ble tolket som forkortelse og slo sammen to setninger; forkortelsesregelen krever nå minst to bokstavgrupper («f.eks.»). (4) En test med gjentatte spørsmålsmaler viste at kontrolløren fjerner like spørsmål; testdataene ble gjort ulike, og atferden beholdt (AC-en krever det). (5) Gamle 2.1-tester som antok de enkle reglene ble oppdatert.
- *Fra gjennomgangen (12 funn: 8 rettet, 4 avvist eller utsatt):*
  1. Et sitat som sluttet på en bindestrek ved linjeskift ble ikke funnet (siste bindestrek fjernes før søk).
  2. Dekomponert Unicode (e + aksent) ga aldri treff; tegn settes nå sammen, og posisjonskartet beholder siste originalindeks.
  3. Setningsdelingen var kvadratisk på mange punktum som ikke deler (nå 15 000 ord på 0,05 s; tidstest lagt til).
  4. Svaret kunne stå igjen i spørsmålet inne i «Oslo-området» (lekkasjekontrollen hopper over elementet).
  5. Bindestrek-sammenføyningen krysset en blank linje (`[ \t]*\n[ \t]*`).
  6. Blandetesten gjenskapte formelen fra koden; faste forventede rekkefølger lagt til.
  7. `make_items`-testen viste ikke at kontrolløren kjørte; erstattet med en monkeypatch-test.
  8. Konstanttesten beholdt som dokumentasjon av verdiene.
  Ikke rettet: kontrolløren sjekker ikke at svaret står i sitatet (AI-modus, 4.1); år/tall-skillet er dokumentert i PRD-tillegget; flersides eksempel (PDF) kommer med 2.4; gullfilene leses av Steffen.

Dokumenter oppdatert: AD-6 og `epics.md` (M1: «inne i én side, første side ved flere treff»), PRD OQ-5, PRD-tillegget (sluttverdier), readiness-notatet (M1 løst), README, `sample-notes/README.md`, `compose.test.yml` (monterer eksempelnotatene), `deferred-work.md`, spec, `manual-test-log.md` (én rad).

### Åpne punkter
- Steffen leser gullfilene én gang med `.docs/testing/test-mode-golden-review.md` (45 kort) og fyller inn raden i `.docs/testing/manual-test-log.md`. Resultatene er ikke fylt inn.
- Story 2.4: fjerne topp-/bunntekst og sidetall, reserveløsningen som ignorerer mellomrom for PDF-tekst, eksempel-PDF-er og problemfiler (`deferred-work.md`).
- Story 4.1: vurder at kontrolløren også krever at riktig svar står i sitatet for KI-elementer.
