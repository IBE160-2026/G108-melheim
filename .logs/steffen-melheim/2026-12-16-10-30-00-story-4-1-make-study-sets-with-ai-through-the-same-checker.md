# Story 4.1: Make study sets with AI through the same checker

## 2026-12-16 kl. 10:30 — Steffen Melheim

### Oppgave
Prompt (autonom bygging): «gjennomfør oppgaven som står i GOAL.md». Subagent bygde story 4.1, første story i epic 4: studiesett laget av en OpenRouter-modell når en nøkkel er satt, gjennom samme sjekker som testmodus. Nøkkelen i `.env` skulle brukes bare til å spille inn fixtures én gang. Etter et avbrudd (innlogging fornyet) ble arbeidet fortsatt fra uncommitted tilstand.

### Plan
- Spec: `.docs/implementation-artifacts/spec-4-1-make-study-sets-with-ai-through-the-same-checker.md`.
- Adapter `generation/openrouter.py` (tynn `httpx.Client`, request-konstanter i kode, prompt `prompts/v1.md`), `GeneratorFailure`, innstilling `OPENROUTER_MODEL`.
- `make_items(pages, lang, seed, settings=None, transport=None)`: AI med fallback til testmodus (`no_usable_items`); `model` og `prompt_version` lagres på settet (migrasjon 0007); `/api/mode` er `true` med nøkkel.
- Fixtures spilt inn én gang (3 kall: nb, nn, en; de fem første avsnittene av hver testnotat) med `backend/scripts/record_openrouter.py`; tester spiller dem av via fake transport.
- «Opptil 1:30 med KI» på lagerskjermen; README (AI-modus, nøkkel, $5-grense); kostnadstak endret til $5 i PRD OQ-2, AD-8 og epics.

### Resultat
- Commits på branch `story/4-1-make-study-sets-with-ai-through-the-same-checker` (se PR).
- Nøkkelen er brukt til nøyaktig 3 ekte kall (modell `openai/gpt-6-luna`, ZDR + strukturert output fungerte, så ingen reservemodell; ca. $0,0018 totalt). Fixtures inneholder kun svar-body (ingen headere). Sjekket at nøkkelen ikke står i noen fil utenom `.env` (skann av hele arbeidskopien og diffen), og at `.env` er ignorert.
- Beslutninger (delegert): sjekkeren krever ikke at riktig svar står i sitatet; dry run på «legg til notater» kaller bare testmodus (aldri betalt kall); enhver adapterfeil (også ukjente) gir fallback så et sett aldri blir hengende i `making` på grunn av KI; ett forsøk, ingen retry (4.2).
- Tester: backend 380, frontend 222, e2e 102, alle grønne uten nøkkel og nettverk (testcontainerne får tom nøkkel).
- Kodegjennomgang (bmad-code-review, 4 parallelle lag + hemmelighetssjekk; ingen hemmelighet funnet). Feil funnet i KI-generert kode og rettet:
  1. Timeout `90.0` gjaldt hver httpx-fase, ikke totalen: nå `Timeout(90, connect=10)`, testet; total frist utsatt til 4.2 og skrevet i deferred-work.
  2. `checker.check` lå utenfor try/except, så en feil der kunne la settet stå i `making`: flyttet inn i fallback-blokka, testet.
  3. Nøkkel med mellomrom/linjeskift ble sendt urørt selv om `has_key` trimmer: trimmes nå, testet.
  4. `OPENROUTER_MODEL` kunne være for lang for kolonna (String 100): `max_length=100`.
  5. Svake tester for ødelagte svar (bare `cause`): sjekker nå at adapter + sjekker gir null items, og at fallback skjer.
  6. Testen for default-modell leste ikke `.env.example` og kunne påvirkes av miljøet: leser nå fila med ryddet miljø.
  7. Migrasjon 0007 var uten test av kolonnene; testen sjekker nå at begge er nullable.
  8. Opptakskriptet kunne lagre en fixture fra et ubrukelig 200-svar: stopper nå med feil. `.env.example` sa «about USD 5», nå «USD 5». Loggen mangler årsak og tid på suksessbanen: lagt til.
  9. Egen feil: `delete_then_make`-testen i 2.3 og `test_system` forutsatte gammel signatur/«ingen KI før 4.1»: oppdatert.
- Utsatt (se deferred-work): prompt injection i notatene (ny promptversjon krever ny innspilling, 4.3), minimumslengde på sitat, rate limit per student, total 90 s-frist, årsaker og retry (4.2).

### Åpne punkter
- Story 4.2: fall tilbake med riktig årsak (`ai_refused`, `timeout`), retry og total 90 s-frist; nå gir alle feil `no_usable_items`, også 401/402.
- Story 4.3: sjekk valgt modell og gjennomgang av 30 KI-elementer for hånd (riktig svar kan stå utenfor sitatet; prompt injection); AI-modus-skjermbilde i README gjenstår.
- Steffen: fixture-opptaket er gjort (3 kall), ingenting å gjøre; sett gjerne kredittgrensen $5 på nøkkelen hvis ikke gjort.
