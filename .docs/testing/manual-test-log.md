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
