# AI Study Buddy

Group project G108 in **IBE160 Programmering med KI** at Høgskolen i Molde, autumn 2026.
Member: Steffen Melheim.

AI Study Buddy is a website for students. You add your own lecture notes (a PDF or pasted
text) and the site turns them into flashcards and a short quiz, each with a quote from your
notes so you can check the answer. XP and a daily streak keep you coming back. The site works
on a PC and on a phone, and it runs fully in **test mode without any AI key**: questions are
then made by simple rules instead of an AI model.

> Status: Epics 1 to 4 and the final check are done, so the whole examiner path works in test mode, with no AI key
> and no network after the first build: make an account or log in as the test user, add notes
> (a PDF or pasted text), get a study set, go through the cards, take a quiz, see the result and
> XP, and watch the streak and the progress on home. Each student sees only their own data. AI
> mode through OpenRouter is built (Stories 4.1 to 4.3, see "AI mode (optional)") and is only on when a key is set in `.env`.
> See the [epics](.docs/planning-artifacts/epics.md).

## Quick path for the examiner

1. Install Docker Desktop and git (see Prerequisites), then follow "Start the site" below (`git clone`, `cd G108-melheim`, `docker compose up --build`). The first build takes a few minutes.
2. When `docker compose ps` shows `db`, `backend` and `frontend` as `(healthy)`, open
   <http://localhost:3000> and log in as `testbruker` / `testpassord`.
3. Home shows the ready-made set «Eksempel: fornybar energi i Norge». Press «Quiz», answer every
   question, press «Se resultatet»: you see your score, XP and streak. «Til hjem» shows the progress.
4. Run the tests with the commands in "Run the tests" (the e2e image is about 1 GB on the first run). No AI key, paid account or help is needed.

The quiz on the test user adds XP and a counted day to that account only; use your own account for experiments.

<img src=".docs/images/study-set-phone.png" alt="A study set page on a phone, made in test mode: the set name, the label «Laget uten KI (testmodus).», the number of cards and the buttons for a flashcard round and a quiz" width="240">

<img src=".docs/images/log-in-desktop.png" alt="The log-in page on a desktop: dark background, the logo, the heading AI Study Buddy, a short pitch, three game chips (XP, Rekke, Sjekkpunkt), the username and password fields, the yellow button Logg inn and the link Lag en konto" width="640">

## Prerequisites

| Tool | Version |
| --- | --- |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | any current version with **Docker Compose v2.24 or newer** (check with `docker compose version`) |
| [git](https://git-scm.com/) | any current version |

Nothing else is needed on your machine. Python, uv, Node.js and PostgreSQL run only inside Docker,
so you do not install them yourself. You do not need an AI key, a paid account or a cloud service.

## Start the site

```bash
git clone https://github.com/IBE160-2026/G108-melheim.git
cd G108-melheim
docker compose up --build
```

The first build downloads images and packages and takes a few minutes. To check that the site is
ready, run this in a second terminal in the same folder:

```bash
docker compose ps
```

When all three services (`db`, `backend`, `frontend`) show `(healthy)` in the STATUS column,
open <http://localhost:3000>. You are sent to the log-in page «AI Study Buddy»
(<http://localhost:3000/logg-inn>).

To make an account, press «Lag en konto» (or open <http://localhost:3000/registrer>). Pick a
username of 3–30 characters (letters a–z, æ, ø, å, digits, `-` and `_`) and a password of at
least 8 characters. After «Lag konto» you are logged in and land on the home page «Hjem»,
which shows the three first steps and the button «Legg til notater». On a wide screen the top
bar shows your username. An unknown address shows «Vi finner ikke denne siden.» with a way
home. Press «Logg ut» at the top to log out; log in again on `/logg-inn` with the same username
(letter case does not matter) and password. You stay logged in on that browser for 30 days.
Accounts and sessions are stored in the database volume, so `docker compose down -v` deletes
them. See the next section for the ready-made test user.

**Test user (for the examiner).** The start-up has a seed step that makes a test user, so you can
try the site at once without making an account. Log in at <http://localhost:3000/logg-inn> with:

| Username | Password |
| --- | --- |
| `testbruker` | `testpassord` |

The password is made up for local testing and protects nothing real. The test user has one study
set, «Eksempel: fornybar energi i Norge», made by test mode (no AI, no key, no network) from the
sample PDF `sample-notes/notat-nb.pdf` and labelled «Laget uten KI – eksempelnotater.». The seed
runs every time the backend starts (`alembic upgrade head`, then `python -m app.seed`, then
`uvicorn`) and is safe to run again: it never makes a second test user or a second sample set.
After `docker compose down -v` and a new start both exist again. If the test user deletes all
their study sets, the next start makes the sample set again. The sample notes were written for
this project. Use only your own or made-up notes on the site, never anyone else's material.

**Make a study set (test mode, no key).** On home press «Legg til notater», or open
<http://localhost:3000/legg-til>. Paste some notes with whole sentences (the text area takes up
to 15 000 words), optionally give the set a name and pick the language, then press «Lag
studiesett». The site picks sentences from your notes (8 to 30 words, no links or back-pointing
«Dette ...» openers), hides one word or number in each and offers three options; every item is
checked against your notes before it is saved, and the quote is the original text. The site then shows a "Lager studiesettet" page while the set is made in the background
(`/lager/{id}`, it counts the wait, and you can go home meanwhile); the study set page opens by
itself when the set is ready, with the name, the number of cards and a label saying the set was
made without AI. A double click or a reload never makes a second set (the form sends an
`Idempotency-Key`). A set that is still being made is not shown anywhere else; if the backend is
stopped and started again, it finishes such sets on start. The same notes always give the same set. Empty notes, more than 15 000
words, a name over 80 characters, or notes without usable sentences give a message under the
field and save nothing. Sets saved before Story 2.2 came from simpler rules and are only
development data; reset them with `docker compose down -v`. Notes of about 800 words or more of
running text give at least 10 cards; the three files in `sample-notes/` show this. On «Legg til
notater» the PDF tab is the default: choose a PDF with selectable text (at most 30 pages and 10 MB;
the file is read in memory and never stored), or switch to «Lim inn tekst». Scanned PDFs have no
text and are refused. Try the sample PDFs in `sample-notes/` (for example `nb-kort.pdf`). Test mode is
a simple rule set, not AI: a wrong option can occasionally also fit, and the cards test the
wording more than understanding.

**Go through the cards (flashcard round).** Press «Start kortrunde» on the study set page, or
«Kort» on a set on home (both open `/studiesett/{id}/kort`). The round starts at once: press the
card (or Enter or Space) to turn it and see the answer with the quote from your notes, then
«Neste kort». After the last card press «Fullfør runden»: the site stores one completed round
(0 XP) that makes today count for the streak, and shows «Runden er ferdig!». The ✕ at the top asks
«Avslutte runden?»; leaving, reloading or going back saves nothing and the next round starts at
card 1. If the connection is lost when you press «Fullfør runden», «Prøv igjen» sends the same
round again and it never counts twice. The test user's sample set works too, but use your own
account for experiments: a round only adds a completion for that account.

**Take a quiz.** Press «Start quiz» on the study set page, «Quiz» on a set on home, or «Ta quizen»
after a flashcard round (all open `/studiesett/{id}/quiz`). The quiz starts at question 1 with three
answer options in the stored order. Pick one: it locks, the site says «Riktig» or «Feil» in words,
shows the correct answer and the quote from your notes, and «Neste spørsmål» appears. The ✕ asks
«Avslutte runden?»; leaving, reloading or going back saves nothing. After the last question press
«Se resultatet»: the server scores the answers and stores the quiz, and the end screen shows
«Quiz fullført!», your score («7 av 10»), the XP earned (10 XP per right answer) and your total XP.
«Ta quizen igjen» starts a new attempt at question 1 and gives XP again, but per study set only the
first 3 quizzes each day give XP (the fourth shows «+0 XP» and says why). If the connection is lost,
«Prøv igjen» sends the same answers and never gives XP twice.

Home shows your XP, your streak («dager på rad») and whether today counts. A day counts when you
finish at least one quiz or flashcard round that day (Norwegian time); the streak is the number of
counting days in a row, ending today or yesterday. Both end screens show the streak, with a «+1»
on the first round or quiz of the day. The numbers are also available as `GET /api/progress`
(log in first): `total_xp`, `streak`, `today_counted` and `last_7_days`.

On a laptop (1024 px and wider) home has two columns: your progress on the left, with the seven-day
flame strip («Siste sju dager»), and the study sets on the right. The strip is only shown on
desktop. On the add-notes, making and study set pages the HUD shows as small pods at the top right
(XP, streak, checkpoint); a flashcard round shows only the streak pod and a quiz only the XP pod.
The delete dialog names your XP and streak, which a delete never changes.

**Port 3000 already in use?** Docker then stops with an error like "port is already allocated".
Stop the other program that uses port 3000 (often another dev server), then run
`docker compose up --build` again. On macOS or Linux, `lsof -i :3000` shows which program it is;
on Windows, use `netstat -ano | findstr :3000`.

Three services start in this order, each waiting until the one before is healthy:

1. `db`: PostgreSQL 18.7, data kept in the Docker volume `pgdata`
2. `backend`: FastAPI on port 8000 (inside Docker only); it runs the database migrations first
3. `frontend`: Next.js on port 3000, the only port opened on your machine. It forwards `/api/*`
   to the backend.

Useful commands (run them in the project folder):

| What | Command |
| --- | --- |
| Start in the background | `docker compose up --build -d` |
| Show the logs | `docker compose logs` (one service: `docker compose logs backend`, follow: add `-f`) |
| Stop the site | `docker compose down` |
| Stop and **delete all data** (fresh start) | `docker compose down -v` |
| Check the backend through the site | open <http://localhost:3000/api/health> (shows `{"status":"ok"}`) |

### Open the site on a phone

The phone must be on the same Wi-Fi as the computer running Docker.

1. Find the computer's LAN IP address:
   - macOS: `ipconfig getifaddr en0`
   - Windows: `ipconfig`, then look for "IPv4 Address" under your Wi-Fi adapter
   - Linux: `hostname -I`
2. On the phone, open `http://<that-ip>:3000`, for example `http://192.168.1.23:3000`.

If it does not load, allow incoming connections for Docker in the computer's firewall.

## Settings (optional)

All settings have working defaults, so you can skip this. To change one, copy the example file
and edit the copy:

```bash
cp .env.example .env
```

`.env.example` lists every setting with a comment. `OPENROUTER_API_KEY` is empty, which means
test mode. `.env` is ignored by git, so a key you put there is never committed. Restart with
`docker compose up --build -d` after a change.

### AI mode (optional)

AI mode needs an [OpenRouter](https://openrouter.ai) key. Nothing in this README needs one.

1. Create an account at openrouter.ai (the account holder must be at least 18) and add a small
   amount of credit: OpenRouter adds a 5.5 % fee with a minimum of USD 0.80 (as checked in December 2026; the terms are on openrouter.ai and may change). Then create a key at
   openrouter.ai/settings/keys and set a **credit limit of $5** on it, so the whole project stays
   under its $5 cap. A study set costs a fraction of a cent (about $0.0009 for 1 000 words).
   In the account's privacy settings keep prompt logging and training on your data **off**.
2. Put the key in `.env` after `OPENROUTER_API_KEY=` (a key looks like `sk-or-v1-` followed by 64
   characters). Never paste it into a file that is committed.
3. `OPENROUTER_MODEL` names the model; the default is `openai/gpt-6-luna`. It must offer a
   zero-data-retention endpoint and structured output. The privacy settings of the request are
   fixed in code and cannot be loosened by a setting.
4. Optional: `OPENROUTER_BACKUP_MODEL` names a second model that is used for the one retry (empty
   by default: the retry then uses the same model).
5. Restart with `docker compose up --build -d`. The add-notes page now says that the text is sent to
   OpenRouter, and new study sets are made by the model. Every item still passes the same checker
   as in test mode (the quote must stand in your notes), and the set is labelled «Laget av KI».

If the model fails or no item passes the checker, the set is made in test mode and the label says
why: «KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp.» (the key or credit was
refused), «KI-tjenesten svarte ikke i tide.» (no answer within 90 s in total, also after one retry)
or «KI-en ga ingen kort vi kunne bruke.» (nothing passed the checker). A 408, 429, 5xx or lost connection
is tried once more, if at least 10 s of the 90 remain (a call that used the whole 90 s has nothing left
for a retry). The tests never use a key: they replay answers recorded once from the sample notes
(`backend/tests/fixtures/openrouter/`, recorded with `backend/scripts/record_openrouter.py`).

Test mode (no key, or no credit) makes cards from sentences in your notes with simple rules: the
questions are fill-in-the-blank sentences, so they test the wording more than the understanding, and a
wrong option can sometimes also be correct. AI mode writes real questions, but the model can still be
wrong, which is why every item shows its quote and the label says «Kan inneholde feil – sjekk sitatet.»

**Check the model (optional, needs a key).** `backend/scripts/check_model.py` (the one step here that runs outside Docker: it needs [uv](https://docs.astral.sh/uv/) installed) sends the three complete
sample notes to the model and prints items returned, items dropped by the checker, cost and time. It
also writes the material for the manual review. Put the key in `.env`, then run it from `backend/`
without ever writing the key on the command line:

```bash
cd backend
set -a; . ../.env; set +a; uv run python scripts/check_model.py
```

Do not run it for fun: it makes 3 paid calls (about $0.003). The result of the check is in
[`.docs/testing/ai-model-check.md`](.docs/testing/ai-model-check.md), and the 45 items waiting for a
person to review them are in [`.docs/testing/ai-items-review-sheet.md`](.docs/testing/ai-items-review-sheet.md)
(the review result goes in the [manual test log](.docs/testing/manual-test-log.md)). The expected key
points of each sample note are in [`sample-notes/key-points.md`](sample-notes/key-points.md).

## Run the tests

One command runs every automated check in containers, with no AI key and no network:

```bash
docker compose -f compose.test.yml up --build --abort-on-container-failure
```

It runs, for the backend, the linter and formatter check (ruff) and the tests (pytest on an
in-memory SQLite database), and for the frontend, ESLint, Prettier, the TypeScript check
(`tsc --noEmit`) and the tests (Vitest). It exits with code 0 when everything passes and
non-zero when any check fails (see it with `echo $?`). Every test name contains the
requirement ID it covers, for example `test_nfr1_health_returns_200_ok`.

The test containers stay behind (stopped) after the run. Remove them with:

```bash
docker compose -f compose.test.yml down
```

### Browser and accessibility tests (e2e)

A second command starts the whole site in its own Compose project (empty AI key, no `.env`,
no published ports, no internet access) and runs the browser tests against it with
[Playwright](https://playwright.dev/) and the [axe](https://github.com/dequelabs/axe-core)
accessibility checker (WCAG 2.1 A and AA rules) in the official Playwright image:

```bash
docker compose -f compose.e2e.yml up --build --exit-code-from e2e
```

The e2e container first checks the formatting (Prettier) and types (`tsc`) of the e2e code, then
runs the browser tests. The command exits with code 0 when all of this passes and non-zero when
any part fails. The first run downloads the Playwright image (about 1 GB). The tests save
screenshots of each screen at phone width (360 px, plus 320 px and 200 % zoom where tested)
and desktop width (1280 px) in `.screenshots/`, a folder that git ignores. Clean up afterwards (this also deletes the e2e database):

```bash
docker compose -f compose.e2e.yml down -v
```

The e2e tests include the whole examiner path (`e2e/tests/examiner-path.spec.ts`: sign up or log in
as the test user, notes, set, flashcard round, quiz, result, streak, delete) with an axe check on every
screen. The final check, `e2e/tests/final-check.spec.ts`, is one long flow for the whole product:
sign up, log in and out twice, a set from pasted text and one from a PDF, a flashcard round, quizzes
up to the daily XP limit, home progress, delete and log out. It also tries bad input (empty or too
short notes, a name over 80 characters, wrong password, a taken username, an encrypted, damaged or
not-a-PDF file, no file) and repeated actions (double click, the same notes twice, reload midway).
Each main screen it reaches (log-in, sign-up errors, home, both add-notes forms, the set page, the card and quiz screens, the results, the delete dialog, not-found) gets an axe check and a no-sideways-scroll check at 360 px and 1280 px. It does not cover AI mode, which needs a key.
To run only that spec, use `docker compose -f compose.e2e.yml run --build --rm e2e npx playwright test final-check`
(it starts the site first and skips the Prettier and type checks of the full command; clean up with `docker compose -f compose.e2e.yml down -v`). Manual checks that the automated tests cannot do are recorded in the
[manual test log](.docs/testing/manual-test-log.md).

## Development mode (for the group)

Dev mode mounts the source code, reloads the backend on change, runs `next dev` and opens the
database on port 5432:

```bash
docker compose -f docker-compose.yml -f compose.dev.yml up --build
```

To use dev mode from a phone, start it with your LAN IP:
`ALLOWED_DEV_ORIGINS=192.168.1.23 docker compose -f docker-compose.yml -f compose.dev.yml up --build`.

When you change a backend route or schema, update the generated frontend types and commit both
files (the tests fail if they are out of date):

```bash
docker compose -f compose.test.yml run --rm --build -v ./frontend/src/lib/api:/out \
  backend-test python -m app.export_openapi /out/openapi.json
docker compose -f compose.test.yml run --rm --build -v ./frontend/src/lib/api:/app/src/lib/api \
  frontend-test npm run gen:api
```

The first command exports the backend's OpenAPI schema to `frontend/src/lib/api/openapi.json`
without starting a server; the second turns it into `frontend/src/lib/api/schema.d.ts`.

## Known limits, and checks not yet done

This list names every Should and Could item that is not built or not checked, with the reason
(PRD section 6.1). Must items are all built. AI mode (FR-8, FR-16 to FR-18, Epic 4) is built, with the
fallback to test mode and a backup model, and the model is checked (Stories 4.1 to 4.3, see "AI mode
(optional)"); the manual review of the AI items is not done yet.

| Item | Status | Reason |
| --- | --- | --- |
| The 45-item review of AI items by a person (NFR-5) | Not done | Prepared in [`.docs/testing/ai-items-review-sheet.md`](.docs/testing/ai-items-review-sheet.md), with a row in the manual test log. Only a person can do it, so the result is left empty. |
| A screenshot of an AI-mode set in this README | Not made | The browser tests have no fake AI provider, so only a real key can show an AI-mode screen, and the key is used only to check the model. A row in the manual test log asks Steffen to take it with his own key. |
| Instructions hidden in the notes (prompt injection) | Known limit | Prompt v1 has no line that tells the model to ignore instructions inside the notes. The model only returns items and every item must pass the checker, so the damage is limited. See `.docs/testing/ai-model-check.md`. |
| NFR-8 Should: current Safari, Firefox and Edge, on desktop and phone | Not checked | The automated tests run in Chromium only. The manual checks are prepared in the [manual test log](.docs/testing/manual-test-log.md) and not done yet. Where a browser fails, it will be listed here. |
| NFR-10 Should: pages and actions within 1 s, measured with the browser's developer tools | Not measured by hand | Prepared in the manual test log. A 30-page PDF becomes a set in about 0.1 s in test mode (measured in Python, logged there). |

Built Should items: removing repeated headers, footers and page numbers from PDF text (FR-5),
taking sentences from across the pages (FR-12) and the seven-day strip on desktop home (FR-28).
Checks that need a person (keyboard test, a real phone at 360 px, 200 % zoom, a run of this README
on a clean machine, screen reader) are rows in the manual test log with the result left empty until
a person has done them.

## Folder structure

```text
.
├── docker-compose.yml     # the three services: db, backend, frontend
├── compose.dev.yml        # dev mode override (mounts, reload, next dev)
├── compose.test.yml       # the one test command
├── compose.e2e.yml        # browser and accessibility tests (Playwright + axe)
├── .env.example           # every setting with a working default
├── sample-notes/          # made-up sample notes and sample PDFs (nb, nn, en), problem files, used by the tests
├── backend/               # FastAPI, Python 3.13, uv
│   ├── app/main.py        # app setup and the system routes /api/health and /api/mode
│   ├── app/seed.py        # idempotent seed data, run at every start
│   ├── app/core/          # shared code: settings, db, errors, clock, session cookie
│   ├── app/modules/       # one folder per feature slice (identity = accounts, sessions; notes = pasted text; generation = test-mode generator; study_sets = sets and items; practice = completed rounds and quizzes; progress = XP, counting days and streak)
│   ├── migrations/        # Alembic database migrations
│   └── tests/             # pytest (conftest.py has the two-student fixture for own-data tests)
├── frontend/              # Next.js 16 (App Router), TypeScript
│   ├── public/fonts/      # self-hosted fonts (Rubik, Source Serif 4) and their licences
│   └── src/
│       ├── app/           # pages (Norwegian routes: /logg-inn, /registrer, / = home, /legg-til, /studiesett/{id}, /studiesett/{id}/kort and /quiz), not-found and error pages
│       ├── proxy.ts       # sends visitors without a session cookie from logged-in pages (lib/routes.ts) to /logg-inn
│       ├── components/ui/ # shared UI components
│       ├── modules/       # one folder per feature slice (identity = log-in, sign-up, log-out; notes = add notes; study_sets = home and the set page; practice = the flashcard round and the quiz)
│       ├── lib/           # API client, generated API types, error texts
│       ├── test/          # helpers for the Vitest component tests
│       └── styles/        # design tokens (tokens.css) and global styles
├── e2e/                   # Playwright + axe browser tests
├── .docs/                 # planning and process documents
└── .logs/                 # AI session logs
```

## Planning and process documents

- Product brief: [.docs/planning-artifacts/briefs/](.docs/planning-artifacts/briefs/)
- PRD (requirements FR-1 to FR-29, NFR-1 to NFR-12): [.docs/planning-artifacts/prds/](.docs/planning-artifacts/prds/)
- UX design: [.docs/planning-artifacts/ux-designs/](.docs/planning-artifacts/ux-designs/)
- Architecture: [.docs/planning-artifacts/architecture/](.docs/planning-artifacts/architecture/)
- Epics and stories: [.docs/planning-artifacts/epics.md](.docs/planning-artifacts/epics.md)
- Sprint status and story specs: [.docs/implementation-artifacts/](.docs/implementation-artifacts/)
- Manual test log: [.docs/testing/manual-test-log.md](.docs/testing/manual-test-log.md)
- AI session logs (prompts, decisions, reviews): [.logs/](.logs/)
