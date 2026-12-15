# Story 2.6: studiesett på hjem og sletting

## 2026-12-15 kl. 11:10 — Steffen Melheim

### Oppgave
Bygg story 2.6 uten tilsyn (autonom kjøring). Brukerens opprinnelige prompt var: «gjennomfør oppgaven som står i GOAL.md». Storyen: liste egne ferdige studiesett på hjem, og slette dem med en bekreftelsesdialog.

### Plan
- `bmad-build` for story 2.6 på grenen `story/2-6-study-sets-on-the-home-page-and-deleting-them`; spec: `.docs/implementation-artifacts/spec-2-6-study-sets-on-the-home-page-and-deleting-them.md`.
- Backend: `GET /api/study-sets` og `DELETE /api/study-sets/{id}`, bare eier-avgrensede repo-funksjoner, 409 `set_not_ready`.
- Frontend: kort, hjemvisning, sletteknapp og delt `ConfirmDialog` (native `<dialog>`), `SecondaryButton`, `DangerButton`.
- Tester: pytest, Vitest og e2e (axe + skjermbilder 360/1280 px, sett med Read). Så `bmad-code-review` med fire parallelle lesere.
- Delegerte beslutninger (ingen å spørre): ingen synlig «feilet»-tilstand eller retry for sett som blir stående `making` (ikke i UX-dokumentene; hører til story 4.1); ingen `next`-parameter etter innlogging (ingen story/krav ber om det, unngår åpen redirect); «Slett» på et sett som alt er borte behandles som ferdig.

### Resultat
- Backend: `list_ready` (nyeste først, `item_count` talt, `making` skjules), `delete_set` (status `ready` i selve DELETE-setningen; items og note_pages fjernes via ON DELETE CASCADE). openapi.json og schema.d.ts regenerert.
- Frontend: `HomeLoader`/`HomeView`/`StudySetCard`, `DeleteSetControl`, `ConfirmDialog` (fokus starter på «Avbryt», Esc/Avbryt lukker, Tab holdes inne, fokus tilbake), navnet på slettet sett via `sessionStorage` og lest én gang.
- Tester: pytest (liste, rekkefølge, making ikke listet, sletting fjerner sett/notater/items, to studenter, andre sletting, 409, NULL cause), Vitest (meta-linje inkl. 00:30 Oslo, dialogens markup og fokusregler, slettenavn), e2e (liste, sletting med tastatur, dobbeltklikk teller DELETE, Esc/Avbryt mens den kjører, feil i dialogen, lastefeil med «Prøv igjen», FR-4, axe, skjermbilder `.screenshots/2-6-*`).
- Feil funnet i KI-generert kode under bygging: ruff-format/linjelengde i testen og repo; setState i effekt (lint) i HomeLoader; filnavn som bare skilte seg i store/små bokstaver (`deletedNotice.ts` mot `DeletedNotice.tsx`); `<h1>` ble ny node når lasting byttet til liste, så fokus etter «Prøv igjen» gikk tapt (HomeView tar nå `sets={null}`); native dialog lot Tab gå ut til nettleseren (egen Tab-felle); e2e-FR-4 med andre nettleserkontekst manglet baseURL (forenklet).
- Funn fra bmad-code-review (alle rettet unntatt utsatte): «Avbryt» lukket dialogen mens sletting pågikk; DELETE sjekket ikke status i samme setning; NULL `cause` kunne gjøre hele lista til 500; Tab-felle uten fokus på dialogen; 401 på sletting blinket feil; «de 1 kortene»; `onDeleted` hadde skjult standard; ingen test av lastefeil; dobbeltklikktesten kunne ikke feile. Utsatt (begrunnet i spec): sett som sitter fast i `making` kan ikke slettes, ingen paginering, foreldet slettemelding hvis navigasjon feiler, vakt mot annen åpen dialog.
- Commits: «Story 2.6: …» på grenen (se `git log main..`). Testresultat: se PR og sluttoppsummering.
- Docs: spec, deferred-work, manual-test-log (rad), sprint-status (`in-review`, settes `done` ved merge).

### Åpne punkter
- Manuell test av slettedialogen (tastatur, VoiceOver, ekte mobil 360 px, 200 % zoom): rad i `.docs/testing/manual-test-log.md`, resultat ikke fylt inn.
- Sett som sitter fast i `making` vises ikke og kan ikke slettes; trenger en synlig feiltilstand/retry (story 4.1).
