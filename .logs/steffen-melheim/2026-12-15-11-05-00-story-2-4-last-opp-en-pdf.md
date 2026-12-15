# Story 2.4: last opp en PDF

## 2026-12-15 kl. 11:05 — Steffen Melheim

### Oppgave
Autonom bygging av story 2.4 (PDF-opplasting med pypdf). Opprinnelig prompt: «gjennomfør oppgaven som står i GOAL.md». Delegert til en underagent med nøkkelen `2-4-upload-a-pdf`; OpenRouter-nøkkelen er ikke brukt. Flyttet hit fra 2.2: topp-/bunntekst- og sidetallsfjerning, reserveløsning uten mellomrom for PDF-sitater, eksempel-PDF-er og problemfiler (NFR-4). I tillegg egen feilkode for 413.

### Plan
- Branch `story/2-4-upload-a-pdf`. `pypdf==7.4.0` (+ `cryptography`, `python-multipart`), `notes/pdf.py`, `POST /api/study-sets` som multipart (avvik fra AD-5, notert i AD-14), `file_too_large` (413) og `too_many_pages`.
- Frontend: PDF-fane som standard, `SegmentedChoice` og `FilePicker` i `components/ui/`, Next-proxyens kroppsgrense hevet til 15 MB.
- Delegerte valg: lesefeil (ikke PDF, skadet, passord, uten tekst) gir foreløpig `invalid_input` på feltet `file` til 2.5 gir hver sin kode; «ingen fil valgt» sjekkes i nettleseren til 2.5; fil vinner over tekst; eksempel-PDF-ene lages av `sample-notes/make_sample_pdfs.py` og committes; 11 MB-filen lages i testen.

### Resultat
- Tester: pytest 239, Vitest 110, e2e 60 bestått (axe + skjermbilder); begge kommandoene kjører uten nøkkel. Skjermbilder 360/1280 px sett: fanen, valgt fil og «for stor»-melding uten layoutfeil.
- Dokumenter: OQ-4 besvart (kun for egne eksempel-PDF-er), AD-14-notat om multipart, README, sample-notes/README, rader i manual-test-log (ikke utfylt), sprint-status.
- Kodegjennomgang (underagent, 15 funn, 1 ugyldig). Feil i KI-generert kode som ble rettet: (1) ingen øvre grense på opplastingen før skjemaet leses (spoolet til disk) — middleware avviser stor `Content-Length` med 413; (2) fil over proxy-grensen ga krasjtekst — nettleseren avviser over 10 MB uten forespørsel; (3) kontrolltegn/NUL i filnavn kunne gi 500 — filnavnet renses; (4) tekst over 1 MB ga 400 `invalid_input` i stedet for `text_too_long` — middleware mapper det; (5) enkeltstående tall (årstall, tabellverdi) ble fjernet som sidetall — bare første/siste to linjer på siden; (6) gjentatte linjer fjernes bare blant første/siste to linjer; (8) mellomromsfri reserveløsning kunne treffe midt i ord — minst tre ord og ordgrenser; (9) gammel feilmelding ble stående ved fanebytte — nullstilles; (10) filstørrelsen er koblet til feltet med `aria-describedby`. Ikke rettet: (7) bindestrek-ord som «e-\npost» limes sammen (kjent begrensning), (11) fingeravtrykk bruker navn/størrelse/dato, (12) enhver 413 gir `file_too_large` (bare opplasting lager 413). Funn 13 var ugyldig (Vitest-test av «færre kort»-merknaden fantes fra før); 14 og 15 er manuelle rader.
- Egne feil underveis: `sed -i` på macOS, AES-PDF trengte `cryptography`, test for fanebytte trykket piltast på språkvalget, og tre tester som antok feil om httpx-koding og 1 MB-grensen; alle fanget av testkjøringen.

### Åpne punkter
- Tastaturtest av PDF-fanen, mobil/200 % zoom, 30-siders tid på en gruppemedlems PC, og en ekte forelesnings-PDF (rader i `.docs/testing/manual-test-log.md`).
- Story 2.5: egne koder `not_pdf`, `pdf_no_text`, `pdf_damaged`, `pdf_encrypted`, `no_file`; `sample-notes/problems/expected.json` har sluttkodene i `code`, nåværende i `code_now`.
