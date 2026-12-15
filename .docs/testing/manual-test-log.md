# Manual test log

Manual checks that the automated tests do not cover (PRD section 0, NFR-1, NFR-5, NFR-8, NFR-9).
One row per check: the requirement ID, the date, who ran it, what was done and the result.
"Claude (automated run)" means Claude ran the check with commands during an unattended build
run; a person has not repeated it.

| ID | Date | Tester | What | Result |
| --- | --- | --- | --- | --- |
| NFR-1, AD-1 | 2026-12-15 | Claude (automated run) | Story 1.1: fresh `git clone` with no `.env`, then `docker compose up --build`. Checked that `db`, `backend` and `frontend` became healthy in that order, and that `http://localhost:3000` shows `<html lang="nb">`, the title «Start – AI Study Buddy» and the h1 «AI Study Buddy». `/api/health` → `{"status":"ok"}`, `/api/mode` → `{"ai_mode":false}`, `/api/nope` → 404 `not_found`. | Pass |
| AD-1 | 2026-12-15 | Claude (automated run) | Story 1.1: with the stack running, `curl localhost:8000/api/health` from the host. Port 8000 must not be reachable; only 3000 is published. | Pass (no connection) |
| NFR-2, AD-13 | 2026-12-15 | Claude (automated run) | Story 1.1: copied `.env.example` unchanged to `.env` in the clean clone and recreated the backend. Backend started without error and `/api/mode` → `{"ai_mode":false}`. | Pass |
| AD-1 | 2026-12-15 | Claude (automated run) | Story 1.1: started dev mode with `docker compose -f docker-compose.yml -f compose.dev.yml up --build`. All three services healthy, the start page and `/api/health` answered on port 3000. | Pass |
| NFR-1 | | Steffen | Clean-machine README run: on a machine that has never run the project, follow only `README.md` (clone, start, open the site, run the tests). Note every step that is missing, unclear or fails. | pending |
| NFR-9, UX-DR58 | | Steffen | Story 1.2: keyboard test of the start page. Open <http://localhost:3000>, press Tab: the «AI Study Buddy» link in the header gets a clear light-blue ring with a small gap. Shift+Tab and Enter work; nothing focusable is hidden or skipped. | pending |
| NFR-8, SM-5 | | Steffen | Story 1.2: 360 px phone check of the start page on a real phone (README, "Open the site on a phone"). Text is readable, nothing is cut off, no sideways scrolling; also try the browser at 200 % zoom on a PC. | pending |
| NFR-9, UX-DR58 | | Steffen | Story 1.3: keyboard test of sign-up. Open <http://localhost:3000/registrer> and use only the keyboard: Tab reaches the logo link, Brukernavn, Passord, «Vis passord», Bekreft passord, «Vis passord» and «Lag konto» in that order, each with a clear light-blue ring. Press Enter on «Lag konto» with an empty form: the message appears under Brukernavn and focus moves there. Make an account; the browser goes to the start page. | pending |
| NFR-8, NFR-9 | | Steffen | Story 1.3: sign-up on a real phone (360 px class) and at 200 % zoom on a PC. Fields, hints and error messages are readable and not cut off, the eye buttons are easy to hit, no sideways scrolling. Try a screen reader if you can (VoiceOver: the error is read with the field). | pending |
| NFR-9, FR-2 | | Steffen | Story 1.4: keyboard test of log-in and log-out. Open <http://localhost:3000> (you land on `/logg-inn`) and use only the keyboard: Tab reaches the logo link, Brukernavn, Passord, «Vis passord», «Logg inn» and «Lag en konto», each with a clear light-blue ring. Enter on «Logg inn» with empty fields shows «Skriv inn brukernavn og passord.» and focus goes to Brukernavn. Log in, then Tab to «Logg ut» and press Enter. (The start page from Story 1.2 is now the log-in page; the Story 1.2 and 1.3 rows still apply to `/logg-inn` and `/registrer`.) | pending |
| FR-2, NFR-8 | | Steffen | Story 1.4: on a real phone and on a PC, log in, press «Logg ut», then press the browser's back button. No username or other student data shows; you end on the log-in page. Close and reopen the browser: you are still logged in until you log out. | pending |
| NFR-9 | | Steffen | Story 1.4: screen reader check (VoiceOver if you can): a wrong password reads «Feil brukernavn eller passord.» with both fields, and `/logg-inn?utlopt=1` reads «Du er logget ut. Logg inn for å fortsette.». | pending |
