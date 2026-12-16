# Story 4.3: Check the chosen model and review AI items by hand

## 2026-12-16 kl. 12:25 — Steffen Melheim

### Oppgave
Prompt fra brukeren: «gjennomfør oppgaven som står i GOAL.md». GOAL.md ber om å bygge alle stories uten tilsyn; denne økta er story 4.3, den siste i epic 4: sjekke den valgte modellen (`openai/gpt-6-luna`) med ekte nøkkel, og klargjøre 30-elementers manuell gjennomgang av KI-elementer. Nøkkelen i `.env` skulle bare brukes til modellsjekken, aldri skrives ut eller committes. Gjennomgangsresultatene fylles ut av Steffen, ikke av Claude.

### Plan
- Skript `backend/scripts/check_model.py`: hele de tre eksempelnotatene gjennom ekte adapter og felles sjekker, ett kall per fil, ingen retry; lagrer elementer og sitater (ingen nøkkel) og en tom gjennomgangsmal.
- Test som sjekker at alle fixtures har samme modell som `.env.example`, at gjennomgangsmaterialet er ekte (sitater står i notatene) og at ingen nøkkel ligger i det.
- Nøkkelpunkter per eksempelnotat (NFR-4), gjennomgangsark, rader i manual-test-log, åpne punkter, README.
- Beslutninger (delegert): ingen svar-i-sitat-sjekk i checkeren; prompt blir v1 (kjent begrensning: skjulte instrukser i notatene); ingen README-skjermbilde av KI-modus.
- bmad-code-review med fire parallelle reviewere. Spec: `.docs/implementation-artifacts/spec-4-3-check-the-chosen-model-and-review-ai-items-by-hand.md`.

### Resultat
- Modellsjekk med ekte nøkkel, 3 kall: 15/15/15 elementer (nb/nn/en), 0 forkastet av checkeren, språk beholdt (grovt markørtall 42 av 45, de tre bommene så riktige ut ved rask lesning), kostnad $0,00089/$0,00096/$0,00071, tid 8,4/9,4/5,8 s. Nøkkelen virket (ingen 401/402/403). Totalt kjente forbruk ca. $0,0044 (6 kall i prosjektet). Resultat i `.docs/testing/ai-model-check.md`.
- 45 elementer i `.docs/testing/ai-review-items.json` og `ai-items-review-sheet.md` (alle resultatceller tomme). 4 av 45 har riktig svar som ikke står ordrett i sitatet (flagget som hint).
- Testene i `backend/tests/test_model_check.py` (14 tester), `compose.test.yml` monterer `.docs/testing` skrivebeskyttet. `sample-notes/key-points.md`. README: AI-modus-seksjon utvidet, «Not built» oppdatert. sprint-status: 4.3 og epic-4 done.
- Sekretsjekk: ingen `sk-or-` med hex og ikke nøkkelverdien i sporede filer, diff, gjennomgangsmateriale, logger eller docs.
- Feil funnet i KI-generert kode av code review (fire reviewere), og rettelser:
  1. Testen som krevde tomme resultatceller i arket ville feilet så snart Steffen fyller ut gjennomgangen. Rettet: testen sjekker bare form (antall rader og kolonner); tomhet testes på generatoren.
  2. Skriptet overskrev arket ved ny kjøring (og kostet penger). Rettet: nekter å kjøre hvis materialet finnes, `--overwrite` kreves.
  3. Fixture-testen brukte `.get("model", model)` som alltid passerer hvis feltet mangler. Rettet: streng `["model"]`.
  4. Skriptet skrev ut feiltekst fra unntak (kunne bære forespørselsdetaljer) og kunne krasje på `cost: null`/ikke-objekt-svar etter betalt kall. Rettet: bare klassenavn og status; `cost or 0`; typesjekk.
  5. Språkmarkøren `òg` kunne aldri matche. Rettet med `\w+`.
  6. Arkets kolonner var nummer uten navn, og det manglet verdikt for språkfeil. Rettet: korte kolonnenavn, språkfeil gir `incorrect`.
  7. Loggradene mangler per-sjekk-felt og modellspråkpåstanden var for sterk. Rettet: raden ber om per-sjekk-tall, påstanden merket som førsteinntrykk av Claude; README nevner `uv` og at avgifter er sjekket des. 2026.
  Ikke rettet (bevisst): delvis lagring ved feil midtveis, `load_script` legger til sys.path flere ganger, en done-status mens menneskelige oppgaver gjenstår (avgjort i GOAL: forberede og gå videre).
- Testresultater, PR og main: se siste avsnitt under etter merge (oppdateres i Resultat av oppsummeringen).

### Åpne punkter
- Steffen: gå gjennom de 45 KI-elementene for hånd (fem NFR-5-sjekker, mål 80 %), før resultat i manual-test-log; avgjør svar-i-sitat-sjekk eller prompt v2.
- Steffen: les totalforbruket fra OpenRouter-kontoen, og ta skjermbilder av KI-sett og testmodus-sett til README.
