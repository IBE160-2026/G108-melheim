# Story 2.5: tydelige feil for dårlige notater

## 2026-12-15 kl. 12:00 — Steffen Melheim

### Oppgave
Autonom bygging av story 2.5 (egne feilkoder for PDF-lesefeil). Opprinnelig prompt: «gjennomfør oppgaven som står i GOAL.md». Delegert til en underagent med nøkkelen `2-5-clear-errors-for-bad-notes`; OpenRouter-nøkkelen er ikke brukt.

### Plan
- Branch `story/2-5-clear-errors-for-bad-notes`. Nye koder `not_pdf`, `pdf_encrypted`, `pdf_damaged`, `pdf_no_text`, `no_file` i `ErrorCode` og `errors.ts`; kontrollrekkefølge etter AD-14; `expected.json` bare med `code`.
- Delegerte valg: `no_file` får et valgfritt skjemafelt `source` (`pdf`/`text`) fordi multipart-skjemaet ellers ikke vet hvilken fane som ble brukt (nettleseren sjekker fortsatt selv, uten forespørsel); en PDF med null sider regnes som skadet, ikke skannet; PDF med støy før `%PDF-` gir `not_pdf` (som skrevet i storyen).

### Resultat
- Tester: pytest 243, Vitest 115, e2e 61 bestått (axe, skjermbilder 360/1280 px sett uten layoutfeil); begge kommandoene kjører uten nøkkel.
- Dokumenter: AD-14 (nye koder, rekkefølge, avvik for `source`), spec for 2.5, rad i manual-test-log (ikke utfylt), sprint-status, utsatt arbeid.
- Kodegjennomgang (gjort av hovedsesjonen, ikke parallelle lag). Funn i KI-generert kode: (1) første versjon ga `tom.pdf` (null sider) `pdf_no_text`, noe som gir feil tekst («skannet»); rettet til `pdf_damaged`, funnet av problemfil-testen; (2) to kommentarer i rekkefølgetesten beskrev ikke det testen faktisk sjekker; rettet; (3) ruff-feil (for lang docstring) fanget og rettet; (4) generert openapi/schema måtte lages på nytt. Utsatt: PDF med støy før `%PDF-` gir `not_pdf`; skjermbildene har prefiks `2-4-`.

### Åpne punkter
- Tastaturtest og mobil/200 % zoom av feilmeldingene med problemfilene (rad i `.docs/testing/manual-test-log.md`).
