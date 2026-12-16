---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - .docs/planning-artifacts/prds/prd-ai-study-buddy-2026-12-06/prd.md
  - .docs/planning-artifacts/prds/prd-ai-study-buddy-2026-12-06/addendum.md
  - .docs/planning-artifacts/architecture/architecture-ai-study-buddy-2026-12-14/ARCHITECTURE-SPINE.md
  - .docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md
  - .docs/planning-artifacts/ux-designs/ux-ai-study-buddy-2026-12-14/EXPERIENCE.md
---

# AI Study Buddy - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for AI Study Buddy, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

IDs follow the PRD exactly (FR-1 to FR-29, NFR-1 to NFR-12), so stories, tests and pull requests can cite the same IDs (PRD section 0). The priority after each ID is the PRD's own (Must / Should / Could). A bullet marked **Should** or **Could** inside a Must requirement has that lower priority.

### Functional Requirements

**4.1 Accounts and the test user**

- **FR-1 (Must): Sign up.** A visitor can create an account with a username and a password. Username: 3–30 characters (letters, digits, `-`, `_`), unique ignoring case. Password: at least 8 characters. A taken username or invalid input gives a message next to the field, and the form keeps the username. After sign-up the student is logged in and sees the home page. No email.
- **FR-2 (Must): Log in and log out.** A student can log in with username and password, and log out. A wrong username or password gives one message that does not say which was wrong. The student stays logged in on that browser until logging out, for at most 30 days. After logging out, no page with student data opens without logging in again.
- **FR-3 (Must): Test user.** After the README setup step, a test user exists with the username and password given in the README. It has one study set made at setup by test mode from a sample notes file (not hand-written), with the "sample notes" generation label. Running setup again creates no second test user and no second sample set.
- **FR-4 (Must): Own data only.** A student can see and change only their own study sets, XP and streak. Opening another student's study set address gives "not found". A two-student test shows each sees only their own sets.

**4.2 Adding notes**

- **FR-5 (Must): Upload a PDF.** A student can upload a PDF with selectable text of at most 30 pages and 10 MB. A file over a limit is refused with a message that states the limit. The site stores the text of each page with its page number, not the PDF file. **Should:** lines that repeat on most pages (headers/footers) and lines that are only a page number are removed before storing, in both modes.
- **FR-6 (Must): Paste text.** A student can paste at most 15,000 words as notes. Empty text or text over the limit is refused with a message. Pasted text has no page numbers, so its references are quotes only.
- **FR-7 (Must): Name the study set.** A student can type a name when adding notes. Empty name → the PDF file name without `.pdf`, or the first five words of pasted text. Max 80 characters; a longer name is refused with a message (NFR-11).
- **FR-8 (Must): Privacy notice.** The add-notes page shows a short privacy notice above the upload button, matching the current mode. AI mode: text goes to OpenRouter in the USA, outside the EEA, and on to an AI provider; every request asks them not to keep or train on it; some providers may still keep it briefly for abuse detection, so it cannot be guaranteed; do not add sensitive personal data, other people's data or material you may not share. Test mode: notes are not sent to any AI service.
- **FR-9 (Must): Clear upload errors.** When notes cannot be used, the student gets a message saying what is wrong and what to do, and nothing is saved. Each case has its own message and its own test: not a PDF; PDF without selectable text (scanned); damaged PDF; password-protected PDF; over the size or page limit; empty or too long pasted text; notes from which no item can be made. No case shows a crash page or technical error text.

**4.3 Study sets and items**

- **FR-10 (Must): Items.** Every study set has 1–15 items; each item has a question, one correct answer, two wrong options and a reference. Exactly three options, exactly one marked correct, no two options equal (ignoring case and surrounding spaces). No two items in a set share a question. The program (not the AI) shuffles options with a fixed seed per study set, so the order is the same on every retake. Items follow the item-writing rules: one fact per item; plausible same-kind wrong options; no "all/none of the above"; no trick or negative questions.
- **FR-11 (Must): References.** Every item has a checkable reference: a quote (≤ 40 words) found in the notes after normalisation (spaces, line breaks, hyphenation, quote styles), plus the page number when the notes are a PDF. The quote shown is the matching text from the notes. The program finds the quote and sets the page number; an AI page number is never used. An item whose quote is not found within one page is never saved or shown. Pasted text counts as one page. Page 1 is the first page of the PDF file.
- **FR-12 (Must): Language of items.** Items are in the language of the notes: Bokmål → Bokmål, English → English; Nynorsk supported and tested (best effort in AI mode). Test mode keeps the notes' language. The manual review checks language; no automatic language check. The add-notes page has an optional language choice — Bokmål (default), Nynorsk, English — stored with the set, used to mark item text with `lang` (WCAG 3.1.2), and passed to the AI as the output language.
- **FR-13 (Must): Number of items.** In test mode, notes with at least 800 words of running text give at least 10 items (automated test over every qualifying sample notes file). AI mode asks for up to 15 items; if only 1–9 pass the checker, they are kept and the student is told how many and why. Less text → as many items as possible, with a message saying how many and why. If no item can be made, adding notes fails (FR-9).
- **FR-14 (Must): Generation label.** Every study set shows how it was made — on the home list, the study set page and the top of every flashcard round and quiz. AI mode: "Made by AI. It can contain errors, so check the quote." Made without AI: the label says so and names the cause: no AI key (test mode); AI service refused the request (e.g. no credit); AI service gave no answer in time; AI gave no usable items; sample notes made at setup for the test user.
- **FR-15 (Must): Making a study set.** While a set is being made, the student sees that work is in progress; when ready, its study set page opens. If the student leaves or reloads, the server still finishes the set, and it appears on home when ready. A half-made set is never shown. Reloading or clicking again never makes a second set. Every FR-9 check, including a quick test-mode dry run proving at least one item can be made, runs before the making screen opens, with errors shown on the add-notes page; making then always ends in a study set.

**4.4 AI mode, test mode and fallback**

- **FR-16 (Must): AI mode setup.** When an OpenRouter API key is set in `.env`, study sets are made in AI mode with the model named in `.env`. The model is a setting (no code change to switch). Default model in `.env.example`: a low-cost paid model with a zero-data-retention endpoint and structured output (`openai/gpt-6-luna`, OQ-2 decided 2026-12-14; total spend ≤ $5). Every request asks for structured output in the site's fixed format, and only providers that follow it may answer. **Could:** a backup model setting, used for the second try in FR-18. The README explains creating a key, adding a small amount of credit, where to put the key, keeping OpenRouter's prompt-logging/training settings off, that test mode is used with no key or no credit; it shows screenshots of an AI-mode set and a test-mode set and says what test mode cannot do. The key is used only on the server, never reaches the browser and is never logged.
- **FR-17 (Must): Shared checker.** Every item from AI mode or test mode passes the same checker before it is saved. The checker removes items that break FR-11, lack three different options with exactly one correct, or repeat a question; then shuffles options with the set's fixed seed. An unreadable AI answer gives zero items, not a crash. Tests feed broken fake-AI answers: invalid JSON, missing fields, wrong number of options, two correct options, quote not in the notes, quote spanning two pages, empty answer, error message inside a normal answer, refusal.
- **FR-18 (Must): Fallback to test mode.** If AI mode fails, the set is made in test mode and the label says why. AI mode fails on an OpenRouter error (rate limit, no credit, no provider meeting NFR-6 privacy settings), no usable answer within 90 seconds total, or no item passing the checker. One retry (with the backup model if set) only for errors that might pass (time-out, rate limit, server error) and only if time remains within 90 s. Invalid key or no credit → immediate fallback, no retry. 1–9 passing items → keep them, tell the student, no fallback. Fallback is never silent (label names the cause). Every fallback is logged with time, reason and model — never notes text or key.
- **FR-19 (Must): Test mode.** With no API key, sets are made in test mode with no network calls. Each item comes from one sentence: the question is the sentence with the answer word blanked wherever it appears; the answer is that word; the quote is the whole sentence. Only full sentences of normal length, never spanning two pages; skip back-pointing sentences ("Dette", "This"), links and reference lines. Answer word: never a stopword, never the first word; numbers and names first; each word used as answer at most once per set. Two wrong options: other words from the same notes, same kind (number/name/other) and similar length, not in the sentence; a sentence without two such words gives no item. Same notes → same set (items, order, options). **Should:** spread sentences across pages. Detailed starting values in addendum §1.3; the test-mode story fixes them and the golden files become the acceptance test.
- **FR-20 (Must): Same experience in both modes.** Items from AI mode and test mode look and work the same in flashcard rounds and quizzes; only the generation label differs. A test runs a fake-AI set and a test-mode set through the same flashcard round and quiz.

**4.5 Flashcards**

- **FR-21 (Must): Flashcard round.** A student can start a flashcard round on a set and see one flashcard at a time, in set order. The front shows the question; tap, click, Enter or Space shows the back (correct answer + reference). Progress is shown (e.g. "3 of 12"). **Next** appears only after the back has been shown — no skipping.
- **FR-22 (Must): Completing a flashcard round.** A round is completed when the back of every flashcard has been shown. A completed round makes today a counting day and gives no XP. The end screen shows the streak. A round left before the end saves nothing.

**4.6 Quiz**

- **FR-23 (Must): Taking a quiz.** A student can take a quiz on a set: every quiz question once, one at a time. After picking an option, the site shows right/wrong in text (not colour alone), the correct answer and the reference. The answer cannot be changed once picked. Progress is shown (e.g. "5 of 12"). A quiz left before the last question saves nothing (no XP, no counting day); the next quiz starts at question 1.
- **FR-24 (Must): Quiz result.** After the last question the student sees the score (e.g. "9 of 12"), XP earned (10 × correct) and the current streak. A quiz can be retaken any number of times, and correct answers give XP every time.

**4.7 XP and streak**

- **FR-25 (Must): XP.** 10 XP per correct answer in a completed quiz, 0 for a wrong answer, none for flashcard rounds. XP is added when the quiz is completed. Total XP = sum over all completed quizzes.
- **FR-26 (Must): Counting days.** A day is a counting day when the student completes at least one quiz or flashcard round that day, in Europe/Oslo calendar days (including summer time). A quiz or round counts on the day it is completed, not started.
- **FR-27 (Must): Streak.** The streak is the number of counting days in a row, ending today if today counts, otherwise ending yesterday; if neither counts, the streak is 0. It rises at most 1 per day. Test cases (Oslo time): Mon,Tue @Tue 21:00 → 2; Mon,Tue @Wed 08:00 → 2; Mon,Tue @Thu 08:00 → 0; Mon,Tue,Thu @Thu 21:00 → 1; Mon with two quizzes @Mon 22:00 → 1; quiz completed Mon 23:59 @Tue 00:01 → 1.

**4.8 Home page and study sets**

- **FR-28 (Must): Home page.** After log-in the student sees total XP, current streak, whether today is already a counting day, and the list of study sets, newest first. Each row shows name, date, number of items and generation label, with buttons for a flashcard round and a quiz. A student with no sets sees a short first-step explanation and the **Add notes** button. **Should:** on desktop, the home page also shows the last seven days, marking each counting day (display only, from stored counting days).
- **FR-29 (Must): Delete a study set.** A student can delete a study set after confirming. The notes text and items are removed from the database (tested). XP and past counting days do not change, so neither does the streak (same test).

### NonFunctional Requirements

- **NFR-1 (Must): Runs from the README without an AI key.** A newcomer can start the site, log in as the test user and complete a quiz by following only the README on a clean machine — no AI key, paid account or help. Prerequisites: Docker Desktop (Compose v2.24+) and git only. One command, `docker compose up --build`, starts the site in test mode. The README gives: what the site does; prerequisites with versions; exact commands for setup, start and tests; `docker compose logs`; `docker compose down -v` to reset data; how to find the LAN IP to open the site on a phone; test-user login; optional OpenRouter key and credit (FR-16); screenshots of both modes; the Should/Could items not built, with reasons; folder structure; links to `.docs/` planning docs, `.logs/` session logs and the manual test log. After the first pull/build, the site and tests work offline in test mode. A dry run checks this before submission (SM-2).
- **NFR-2 (Must): Settings and secrets.** All settings in `.env` (gitignored); `.env.example` lists every setting with `OPENROUTER_API_KEY` empty and a comment showing the key format. No real key, password or `.env` in the repo or history; the test user's README password is made up. Database in a Docker volume, logs to console; README images and sample files kept small. Empty or missing key → starts in test mode without error. README recommends a credit limit on the key.
- **NFR-3 (Must): Automated tests without key or network.** All automated tests run with one README command, without an API key or network; tests never call OpenRouter. A fake AI provider replays recorded OpenRouter responses (recorded once from sample notes, stored without the key); broken answers for FR-17 are hand-written. Test setup empties the key and blocks the network; time limits use a fake clock. Coverage at least: `.env.example` copied unchanged → test mode, no network calls; checker with broken AI answers and seeded shuffle; fallback incl. the 90 s limit and the label per cause; test mode deterministic and matching golden output per sample file; sentence splitting edge cases (abbreviations, decimals, initials); header/footer/page-number removal; every quote found on its named page; every upload error; XP and streak incl. midnight and DST change days; own data only. A person reads the golden files once before commit. All tests pass before a PR is merged.
- **NFR-4 (Must): Sample notes.** A repo folder holds sample notes written for the project; each notes file has its saved expected test-mode output, each problem file the message it should give, and files used in the manual review list their expected key points. At least one PDF and one text file each in Bokmål, Nynorsk and English; at least one problem file each: scanned PDF, password-protected PDF, damaged PDF, too-short notes.
- **NFR-5 (Must): Manual review of AI items.** Before submission and after each AI model change, at least 30 AI items from the sample notes are reviewed by hand on five checks (correct answer right; only one option right; quote supports the answer; item in the notes' language; follows FR-10 item-writing rules). Each review is logged in the manual test log with date, model, prompt version, result per check and resulting changes. No AI decides the result alone.
- **NFR-6 (Must): Privacy.** Store only username, hashed password, study sets (name, date, generation label, notes text, items), completed quizzes/rounds and XP — no email, no original files. Only the notes text is sent to the AI, never the file or username. Privacy notice (FR-8) and deletion (FR-29) give control. Develop/test only with own or made-up notes (README says so). Every AI request asks for zero data retention and no data collection; if the model cannot comply the request fails and the site falls back (FR-18); the site never loosens these settings.
- **NFR-7 (Must): Security.** Passwords stored only as salted hashes from a standard password-hashing method. Session cookies unreadable by page scripts (HttpOnly). Every page and action checks the data belongs to the logged-in student. Upload limits checked on the server. Notes text and AI output always rendered as plain text, never HTML. Server computes score and XP from submitted answers, never trusting a browser-sent result. Messages to the student never contain traces, file paths or keys.
- **NFR-8 (Must): Screens and browsers.** Works in one current desktop browser and one current phone browser (e.g. Chrome on laptop, Safari on iPhone). **Should:** current Chrome, Safari, Firefox and Edge on desktop and phone. Every screen works from 360 px to desktop without sideways scrolling, with touch, mouse and keyboard. Phone checks use the same Wi-Fi as the host computer, as the README explains.
- **NFR-9 (Must): Accessibility.** Basic WCAG 2.1 AA for the site's screens. UJ-1–UJ-3 doable by keyboard alone with a visible focus marker. Text contrast ≥ 4.5:1; right, wrong and labels never by colour alone. Every form field has a visible label and every error is tied to its field. Icon-only images/buttons have a text alternative. Page language Norwegian Bokmål. Feedback appearing without a new page (right/wrong, progress, errors) is read by screen readers. Pages work at 200% zoom; touch targets ≥ 44 × 44 px. Checked by an automated accessibility checker and a manual keyboard test.
- **NFR-10 (Should): Speed.** Test mode: a set from a 30-page PDF is ready within 10 s on a normal laptop. Other pages/actions respond within 1 s locally. AI mode: at most 90 s before the set is ready or the site falls back.
- **NFR-11 (Must): Stability.** Wrong input and repeated actions never show a crash page. Covered: double clicks, reload or back button during a quiz or round, empty forms, very long names, non-existent addresses — each gives a message and a way back home. Closing a round or quiz with its close button first asks for confirmation. Reloading a flashcard or quiz end screen opens the study set page instead of a new round and gives no XP or counting day again.
- **NFR-12 (Must): Interface language.** The whole interface is in Norwegian Bokmål, in short, plain sentences. Items keep the language of the notes (FR-12).

### Additional Requirements

**Starter template / scaffold — drives Epic 1 Story 1.** The architecture names **no third-party starter template** (no `create-next-app`/cookiecutter/boilerplate repo is prescribed). Instead it fixes a **custom greenfield scaffold** (ARCHITECTURE-SPINE "Structural Seed" + Stack + AD-1): a monorepo with `docker-compose.yml`, `compose.dev.yml`, `.env.example`, `sample-notes/`, `backend/` (uv-managed Python 3.13 FastAPI app with `app/main.py`, `app/seed.py`, `app/core/`, `app/modules/{identity,notes,study_sets,practice,progress,generation}/`, Alembic `migrations/`, `tests/fixtures/openrouter/`, `tests/golden/`, Dockerfile), `frontend/` (Next.js 16 App Router + TypeScript, `src/proxy.ts`, `src/app/`, `src/modules/<slice>/`, `src/lib/api/`, `src/lib/errors.ts`, `src/styles/tokens.css`, `public/fonts/`, Dockerfile) and `e2e/` (Playwright + axe). Epic 1 Story 1 should build this skeleton so that `docker compose up --build` starts db → backend → frontend with healthchecks and the one test command runs.

**Stack (Stack table).** Docker Desktop (Compose ≥ 2.24); PostgreSQL `postgres:18.7`; Python 3.13 (`python:3.13-slim`) with uv; FastAPI 0.168 + python-multipart 0.0.34; Uvicorn 0.57; Pydantic 2.14 / pydantic-settings 2.16; SQLAlchemy 2.1 (sync) + psycopg 3.3; Alembic 1.20; httpx 0.29; pypdf 7.4.0 (exact pin); bcrypt 5.1; tzdata 2026.6; pytest 9.2 + pytest-socket 0.8; Node 24 LTS (`node:24-alpine`); Next.js 16.5 + React 19.3; TypeScript 5.9 (stay on 5.x); openapi-typescript 7.13; Vitest 5.1; Playwright 1.66 + @axe-core/playwright 4.14 (official Playwright image).

**Infrastructure, Docker Compose and Postgres**

- AD-1: `docker compose up --build` starts exactly three services: `db` (`postgres:18.7`, volume `pgdata` at `/var/lib/postgresql`, healthcheck `pg_isready`), `backend` (FastAPI :8000, healthcheck `GET /api/health`, starts after `db` healthy), `frontend` (Next.js :3000, starts after `backend` healthy).
- AD-1: Only port 3000 is published; Next.js rewrites `/api/*` to `http://backend:8000/api/*`; every backend route is under `/api` (single origin, no CORS).
- AD-1: The default compose file is the production-like examiner path (`next build` + `next start`, `uvicorn` without reload). `compose.dev.yml` is the only place for dev mode (source mounts, reload, `next dev`, `allowedDevOrigins`, published db port).
- AD-1: `.env` is optional (`env_file` with `required: false`); `docker compose down -v` resets data. Host needs only Docker Desktop and git.
- Conventions (DB changes): schema changes only through Alembic migrations in `backend/migrations/`; the backend container runs `alembic upgrade head` → seed → `uvicorn`; no `create_all` outside tests.
- Conventions (Seeding): `python -m app.seed` is idempotent; creates the test user and the sample set through the same save path as the generation job, with cause `sample`, reading from `/sample-notes` (FR-3).
- Conventions (Sample notes): one `sample-notes/` folder at the repo root (NFR-4), mounted read-only into the backend at `/sample-notes`; seed and tests use it.

**Architecture pattern and data model**

- Design paradigm: modular monolith with vertical slices; each slice has `routes.py`, `service.py`, `models.py`, `repo.py`; shared `core/` holds settings, DB engine/session, error type/codes, clock. Slices call each other only through `service.py`; `core` depends on no slice; no cycles. Allowed dependencies: study_sets → notes, generation, identity; generation → notes; practice → study_sets, identity; progress → practice, identity; notes → identity.
- AD-2: The backend computes quiz score, XP, counting days and streak from stored data; the frontend shows only numbers the API returned and never reshuffles items or options.
- AD-3: Each table has one owning slice — `users`, `sessions` (identity); `study_sets` (study_sets: status, name, language, cause, model, prompt version, seed, idempotency key); `note_pages` (notes, inserted inside study_sets' create transaction); `items` (study_sets, inserted only from generation's `GenerationResult`; generation writes no rows); `completions` (practice; progress only reads).
- AD-7: Each item stores `option_0`, `option_1`, `option_2`, `correct_index` (0–2) and `position`; `seed = sha256(NFC-normalised notes text, UTF-8).hexdigest()` stored on the set; option shuffle per item with `random.Random(f"{seed}:{p}")`; test mode makes every random choice from the same seed; nothing reshuffled after save.
- AD-12: `completions` rows store `attempt_id` (unique), `completed_at` (UTC), `oslo_day` (Europe/Oslo date via `core.clock.oslo_today()`), nullable `set_id` with `ON DELETE SET NULL`. Total XP, counting days, streak and 7-day strip are derived from `completions`, never stored as counters.
- Conventions (IDs/JSON/dates): UUID v4 for every public id, never sequential ids in URLs; JSON `snake_case`; timestamps ISO 8601 UTC with `Z`; calendar days `YYYY-MM-DD` in Europe/Oslo; language `nb`/`nn`/`en` stored per set, default `nb`; backend fills the default name (FR-7).
- Shared API shapes (binding field names): `Me` {id, username}; `Mode` {ai_mode}; `SetStatus` {id, name, status: making|ready, ai_mode}; `SetSummary` {id, name, created_at, item_count, cause}; `SetDetail` = SetSummary + {lang, items[]}; `Item` {id, position, question, options[3], correct_index, quote, page_no|null}; `Progress` {total_xp, streak, today_counted, last_7_days[{day, counted}]}; `CompletionResult` {kind: quiz|round, correct, total, xp_earned, first_today} (no progress object: practice does not call progress; the end screen calls `GET /api/progress`, AD-12 as changed 2026-12-14).
- Conventions (API calls/types): frontend pages are client components; all calls go through `src/lib/api/client.ts` to relative `/api`; no server-side fetching, no Server Actions. Frontend types generated by `openapi-typescript` into `frontend/src/lib/api/schema.d.ts` (committed; script exports the schema without a running server); no hand-written API types.
- Conventions (sync code): backend routes and services are plain `def` (sync SQLAlchemy, sync httpx); no `async def` in modules.

**Notes, PDF extraction and generation lifecycle**

- AD-4: The `notes` slice turns an upload into ordered `note_pages(page_no, text)`; page 1 = first page of the file; pasted text = one page with `page_no = null`. PDFs are read in memory with **pypdf 7.4.0 (exact pin)** and discarded. 10 MB, 30-page and 15,000-word limits checked by the backend with its own error codes. All FR-9 checks and header/footer clean-up happen here, before a set exists. Checker and both generators read only `note_pages`. (OQ-4: test extraction on sample PDFs in the first upload story.)
- AD-5: `POST /api/study-sets` (multipart) validates input and runs a quick test-mode dry run; on failure 4xx + error code, nothing saved. On success: create set with `status = making`, its `note_pages` and `idempotency_key` in one transaction, return `202 {id}`. Key from the `Idempotency-Key` header, made once per add-notes submission and kept in `sessionStorage` until the set is created, so a reload and resubmit reuse it; `(owner_id, idempotency_key)` unique, a repeat (also two at the same time) returns the same `202 {id}`.
- AD-5: A FastAPI `BackgroundTasks` job (given only the set id) opens its own DB session, calls `generation.service.make_items`, saves items and sets `status = ready` with cause, model, prompt version and item count in one transaction; if the set was deleted meanwhile, saves nothing. No queue or worker service.
- AD-5: A set in `making` is never listed; its `GET`, completion and `DELETE` routes answer `409 set_not_ready`, and the frontend goes to `/lager/{id}`, which polls `GET /api/study-sets/{id}/status`. On startup the backend finishes every set still in `making` in test mode (cause `no_key` if no key, else `timeout`).
- AD-6: `generation` defines a port `Generator.generate(pages, lang) -> list[CandidateItem]` with adapters `TestModeGenerator` and `OpenRouterGenerator`; adapters only produce candidates or raise `GeneratorFailure(kind)`. Only `generation.service.make_items(pages, lang, seed)` decides retries and fallback, returning `GenerationResult(items, cause, model, prompt_version)`.
- AD-6: One `checker` module applies FR-10 rules, finds each quote inside a single page after normalisation (addendum §1.2), using the first page if it is found on several, stores the **original matched span** as `quote`, sets `page_no` itself, removes duplicates, keeps at most 15, orders options (AD-7). Only checker output is saved.
- AD-9: `study_sets.cause` is a closed enum set once by `make_items`: `ai` (AI returned ≥ 1 checked item), `no_key` (no key, incl. startup recovery without key), `ai_refused` (401/402, or any other 4xx except 408 and 429, such as 400 or 404 when no provider meets the privacy settings), `timeout` (90 s used, or timeout/408/429/5xx after the retry, incl. startup recovery with key), `no_usable_items` (unusable output or 0 checked items), `sample` (seed's sample set). The frontend maps cause → label in one place, `components/ui/generation-label/labels.ts`; the "fewer items" notice shows when `item_count < 10`, text chosen by cause in the same file.

**External integration: OpenRouter (AI mode) and test/fallback mode**

- AD-8: The OpenRouter adapter is a thin sync `httpx.Client`. Every request sends, as code constants (not settings): `response_format` `json_schema` with `strict: true`; `provider.require_parameters: true`; `provider.zdr: true`; `provider.data_collection: "deny"`; reasoning low or off; `max_tokens: 8000`.
- AD-8: Total deadline 90 s via `core.clock.monotonic()`. Retry once (backup model if set) only on timeout, 408, 429 or 5xx, and only if time remains; honour `Retry-After`. On 401 or 402, or any other 4xx except 408 and 429 (for example 400 or 404 when no provider meets the privacy settings), fall back at once with no retry. An error object inside a 200, `finish_reason: "length"`, a refusal or unparseable JSON raise `GeneratorFailure("unusable")`.
- AD-8: The prompt lives in one versioned file `modules/generation/prompts/v<N>.md`; its version is logged and stored on the set (needed by NFR-5 reviews). Only this adapter reads the key; it is never logged, returned or sent to the frontend.
- AD-13: Empty or missing `OPENROUTER_API_KEY` means test mode only, with no error. The frontend learns the mode only from `GET /api/mode`.
- PRD addendum §1.1: prompt must ask for up to 15 items (question, correct answer, two wrong options, quote ≤ 40 words), never page numbers; include the item-writing rules (one fact, precise question, short answer, no yes/no or lists; plausible same-kind similar-length distractors; no all/none of the above; no trick, absolute or negative questions); do not ask the AI to balance correct-answer position. Free models are not used. Suggested settings: `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, optional `OPENROUTER_BACKUP_MODEL`. Shortlist for OQ-2: `deepseek/deepseek-v4.1-flash`, `google/gemma-4-31b-it`, `openai/gpt-6-luna` (OQ-2 decided: `openai/gpt-6-luna`, see "Open decisions" below).
- PRD addendum §1.1: README credit section must also say OpenRouter adds a 5.5% fee (min. USD 0.80) on credit purchases and the account holder must be at least 18.
- PRD addendum §1.2: quote matching normalises Unicode form, case, spaces/line breaks, quotation marks, dashes and ligatures; for PDF text also joins words split across lines, with a fallback that ignores spaces; keep the original text for display; no fuzzy matching.
- PRD addendum §1.3 (test-mode starting values, fixed in Story 2.2): build test mode before AI mode; split by page then sentences, coping with abbreviations (f.eks., bl.a., e.g.), initials, decimals, dates, hyphenated line breaks; header/footer removal when ≥ 3 pages and a line repeats on > half the pages, plus a rule for page-number lines ("3", "Side 3 av 14"); skip sentences < ~8 or > ~30 words, relaxing if < 10 remain but never past 40 words; answer word ≥ 4 chars (except numbers), priority numbers → capitalised words → words occurring 2–6 times, merged nb/nn/en stopword list, every occurrence blanked with a fixed-width blank; distractors same type, length within ~3 chars, same letter case, preferably same ending (-en, -et, -ene, -er, -ing); round-robin spread across pages; deterministic ordering (score, page, position), sort by code point, pinned PDF library. Not in test mode: NLP/stemming, language detection, cross-page sentences, true/false or typed answers, two-column handling.

**Auth, session and security**

- AD-11: Log-in creates a random 32-byte token sent as the `session` cookie (HttpOnly, SameSite=Lax, Path=/, Max-Age 30 days); DB stores only its SHA-256 hash and expiry; log-out deletes the row. No roles, no JWTs, no auth secret to configure.
- AD-11: Passwords hashed with `bcrypt` directly; a password over 72 UTF-8 bytes is rejected with `password_too_long`. Username uniqueness on a separate `username_key = username.casefold()` column.
- AD-11: A failed log-in (`POST /api/auth/login`) answers `401 invalid_credentials`, the same for a wrong username and a wrong password. Any other `401` from the backend also clears the cookie, and the client goes to `/logg-inn?utlopt=1`. `src/proxy.ts` (Next 16 middleware) only redirects protected pages to `/logg-inn` when there is no cookie; matcher excludes `/api`, `/_next`, `/fonts`. `/logg-inn` and `/registrer` call `GET /api/me` and go to `/` on 200.
- AD-10: Every repo function for owned data takes `owner_id` and filters on it; someone else's set gets the same `404 not_found` as a missing one; routes get the user only from identity's `current_user` dependency; a two-user test covers every owned route.
- AD-12: The frontend creates one `attempt_id` (UUID) when a quiz or round starts and sends it with the single completion `POST`; a repeat (incl. a race on the unique key) returns the stored result. A quiz `POST` carries exactly one answer per item, otherwise `answers_mismatch`; the server scores it, XP = 10 × correct. A round `POST` carries only the attempt id and gives 0 XP. The result carries `first_today` (first counting completion of the Oslo day) and no progress object; the end screen then calls `GET /api/progress`. After success the page replaces its URL with `?fullfort=1`; loading a round/quiz page with that flag redirects to `/studiesett/{id}`. An abandoned quiz/round sends nothing.
- AD-14: Every 4xx/5xx body is `{"error": {"code": ErrorCode, "field": str|null, "params": {str: number}|null}}`, set by one exception handler in `core`; `ErrorCode` is a `StrEnum` in `core/errors.py`, exposed in OpenAPI; FastAPI validation errors map to `invalid_input` with `field`; backend never returns user-facing prose, paths or traces. Frontend `src/lib/errors.ts` is a `Record<ErrorCode, string>` of EXPERIENCE.md texts, so a missing text fails the type check.

**Configuration and env**

- AD-13: All backend settings read through one `pydantic-settings` class in `core/settings.py`. Compose passes `.env` to `backend` only; no secret uses `NEXT_PUBLIC_`. `.env` gitignored; `.env.example` committed with an empty key; every other setting has a working local default.

**Logging**

- Conventions (Logging): Python `logging` to stdout (visible with `docker compose logs`). Generation logs time, cause, model and prompt version. Never notes text, passwords, tokens or the key (FR-18, NFR-6).

**Testing approach**

- AD-15: One documented command runs backend pytest and frontend Vitest in containers with no key and no network, exiting non-zero on any failure; all tests must pass before merging (exact compose mechanism chosen by the setup story).
- AD-15: Backend tests run on SQLite in memory (`StaticPool`, `PRAGMA foreign_keys=ON`); `pytest-socket` with `--disable-socket --allow-unix-socket`. Models use only Postgres/SQLite-portable types (UTC-aware `DateTime`; no `JSONB`, `ARRAY`, `citext` or Postgres-only functions). A test checks there is exactly one Alembic head.
- AD-15: Fake OpenRouter = `httpx.MockTransport` replaying recorded responses from `backend/tests/fixtures/openrouter/`. Time comes only from `core/clock.py` (`now()`, `monotonic()`, `oslo_today()`), swapped by a `fake_clock` fixture. Golden test-mode outputs in `backend/tests/golden/`.
- AD-15: Second tier: end-to-end and automated accessibility checks (Playwright + axe) run in the official Playwright image against a separate compose project with an empty key, for UI stories and before submission.
- AD-15 + PRD section 0: every test name or description includes the FR/NFR ID it covers (e.g. "FR-27: streak is 0 after a missed day"). Manual tests (incl. NFR-5 review, NFR-9 keyboard test, SM-5) are logged with ID, date and result in `.docs/testing/manual-test-log.md`.

**Frontend conventions**

- Conventions (Naming): Python `snake_case` modules/functions, `PascalCase` models; DB tables plural `snake_case`; TS components `PascalCase.tsx` with a sibling `PascalCase.module.css`; frontend routes in Norwegian; API paths in English with plural nouns.
- Conventions (Styling): plain CSS — CSS Modules per component plus one `src/styles/tokens.css` mirroring the DESIGN.md frontmatter tokens as custom properties; no Tailwind, no UI library; native elements first; fonts self-hosted WOFF2 in `public/fonts/`.
- Conventions (Text): all UI text in Norwegian Bokmål in the frontend; user content rendered as plain text, never HTML (NFR-7).

**CI and README**

- Deferred list: **no CI pipeline in v1** (public hosting, HTTPS, backups and CI are deferred); the container test command (AD-15) is the merge gate. Rate limiting, CSP and a client data-fetching library are also deferred.
- NFR-1 / FR-16 / NFR-2 / addendum §1.1: the README must contain every item listed in NFR-1 and FR-16 plus the credit-fee note; update it whenever setup changes (project CLAUDE.md).

**Open decisions that gate specific stories**

- OQ-2 (model choice) was decided by the user on 2026-12-14: default model `openai/gpt-6-luna` (cheapest and most stable price on the shortlist, about USD 0.003–0.011 per 30-page set), total OpenRouter spend for the whole project at most $5, enforced by a credit limit of $5 on the key (changed 2026-12-16 in Story 4.1 from 50 NOK / about USD 4); no multi-model comparison. If OpenRouter does not offer that model with a zero-data-retention endpoint and structured output when Story 4.1 is built, the cheapest shortlist model that does is used and the reason is logged. The addendum §1.3 values are fixed in the test-mode rules story (Story 2.2, together with the checker); OQ-5 (800-word threshold) is also fixed in Story 2.2; OQ-4 (PDF extraction quality) is tested in the first upload story (Story 2.4). Deferred to the making story: polling interval and making-screen timing (within AD-5).

### UX Design Requirements

Sources: `DESIGN.md` (D) and `EXPERIENCE.md` (E). Copy in «» is the accepted Bokmål text (E, Voice and Tone; marked [ASSUMPTION], pending one read-through by the user before stories are written).

**Design tokens and foundation**

- **UX-DR1: Colour tokens.** `src/styles/tokens.css` defines all 19 colour tokens as CSS custom properties with these exact values: `bg #101419`, `panel #1C232C`, `panel-raised #27303B`, `line #3D4957`, `slate #4F5B6A`, `ink #F6F1E7`, `muted #B3BDC9`, `faint #8B96A3`, `field-border #8B96A3`, `coin #FFC93C`, `flame #FF7A35`, `mint #3FD9C2`, `rose #FF7A90`, `focus #8FD3FF`, `edge #05070A`, `scrim #05070AC7`, `paper #F6F1E7`, `paper-ink #1E2329`, `paper-muted #4D5763`. Each token is used only for its listed role (e.g. `focus` only for focus rings, `paper` only for the evidence card, `coin` never for errors). (D, frontmatter + Colors)
- **UX-DR2: Typography tokens and fonts.** Rubik (500/600/700/800) and Source Serif 4 (400) self-hosted as WOFF2 in `public/fonts/` with `font-display: swap`; no Google Fonts/CDN. Fallback stacks `'Rubik', 'Avenir Next', 'Segoe UI', system-ui, sans-serif` and `'Source Serif 4', Georgia, 'Times New Roman', serif`. Type ramp tokens (size/weight/line-height): score 64/800/1; reward 44/800/1.1; hud-number-desktop 56/800/1; page-title 30/800/1.15 (desktop 36); hud-number 30/800/1; flashcard-question 28/800/1.29; tile-title 24/800/1.2; answer 22/800/1.36; question 21/800/1.38; card-title 19/800/1.25; button 17/800/1.2; option 17/600/1.3; lead 17/500/1.41; body 16/500/1.44; label 15/700/1.3; body-sm 15/500/1.4; meta 14/500/1.43; caption 13/500/1.3; caption-strong 13/700/1.3; badge 11/800/1; quote (Source Serif 4) 16/400/1.44. Sizes in `rem`; sentence case (no all-caps); `overflow-wrap: anywhere` on titles and options; `font-variant-numeric: tabular-nums` on HUD and end-screen numbers. (D, Typography)
- **UX-DR3: Spacing and size tokens.** 4 px scale `1:4, 2:8, 3:12, 4:16, 5:20, 6:24, 8:32, 12:48`; `page-margin-phone 20px`, `page-margin-desktop 120px`, `desktop-gutter 48px`, `desktop-content 1200px`, `hud-column-desktop 360px`, `phone-frame 390px` and `design-min-width 360px` (design targets only, never CSS min-width), `touch-min 44px`, `button-height 56px`, `option-height 64px`, `focus-ring-width 3px`, `focus-ring-gap 4px`, `press-offset-x 4px`, `press-offset-y 5px`. Tight spacing 4–12 inside a group, 24–32 between groups. Every listed height is built as `min-height` in `rem` with padding so nothing clips at 200% zoom or with user text spacing (WCAG 1.4.4, 1.4.12). (D, frontmatter + Layout & Spacing)
- **UX-DR4: Radius tokens.** `xs 7px` (generation label badge, key chip), `sm 12px` (HUD pods, utility controls, letter chips, selected tab), `md 14px` (buttons, fields, evidence card), `lg 16px` (quiz options, notices, tab track), `xl 18px` (action tiles, end-screen panels), `2xl 20px` (study set cards, HUD panel, dialogs, reward tile), `3xl 24px` (flashcard, desktop HUD column), `pill 22px` / `full 9999px` (intro chips, streak badge, track nodes). (D, Shapes)
- **UX-DR5: Elevation rules.** No soft/blurred shadows anywhere. Hard offset shadow only on pressables: primary = `coin` fill, 3 px `edge` outline, solid `ink` shadow 4 × 5 px (flashcard front 6 × 8 px); secondary = `panel-raised`, 2.5 px `slate` outline, `slate` shadow 4 × 5 px; danger = primary with `rose` fill. Panels, HUD, reward tiles, notices, flashcard back and evidence card have no shadow; quiz options lose their shadow once an answer is picked. Flat layering page → panel → dialog on `scrim`; never more than one dialog. (D, Elevation & Depth)
- **UX-DR6: Brand constraints.** Dark theme only: no light theme, no `prefers-color-scheme` switch. Colour is never the only signal — right, wrong, errors and generation label always pair an icon/shape with a word. Built from HTML, CSS and inline SVG only (no 3D, illustration system or UI library). "Correct" is teal `mint`, no purple/blue gradients. Icon set on a 24 px grid, round caps/joins, 2.2–3 px strokes: coin (two rings), flame, checkpoint flag, check, X, warning triangle (plus document, lock, info, turn, cards, chevron, eye icons used by components). (D, Brand & Style, Shapes; E, Foundation)
- **UX-DR7: Responsive layout.** Phone 360–767 px: one column, 20 px margin, full-width main buttons low on the screen in page flow (not fixed). Tablet 768–1023 px: one centred column, max 640 px. Desktop ≥ 1024 px: 1200 px centred content; home is two columns (HUD column 360 px, 48 px gap, list 792 px) with a top bar on every page; other pages one centred column max 640 px; flashcard and quiz pages max 600 px. No CSS `min-width` on `html`/`body`; every layout reflows at 320 CSS px with no horizontal scroll (WCAG 1.4.10). (D, Layout & Spacing; E, Responsive & Platform)

**Reusable components** (D, Components = visuals; E, Component Patterns = behaviour)

- **UX-DR8: Pressable button** (`button-primary`, `button-secondary`, `button-danger`). Min height 56 px, `md` radius, `button` type, optional 20 px left icon and right arrow; real `<button>`/`<a>`; one primary per screen or decision (end screens: coin + secondary, never two coin buttons). Busy state: label changes (e.g. «Lager …»), shadow removed, `aria-disabled="true"` (never HTML `disabled`), further presses ignored, focus stays on it. Disabled look (50% fill opacity, no shadow, `not-allowed`) defined but unused in v1.
- **UX-DR9: Utility controls** (`button-utility`: `panel` fill, 2 px `line` border, `sm` radius, 44 px; `button-quiet`: transparent, `muted` text, 2 px `line` border — used for «Slett studiesett»). Used for back link «Hjem», close ✕, tabs, «Bytt», «Logg ut», «Slett studiesett», password eye. No shadow. Hit area ≥ 44 × 44 px even for text-only controls («Hjem», «Lag en konto», «Logg ut»); desktop «Logg ut» gets the 2 px `line` outline. Icon-only controls have an accessible name (✕ = «Avslutt runden») and a 3:1 `ink`/`muted` icon.
- **UX-DR10: Action tile.** Study set page only: 104 px min height, `xl` radius, icon left, `tile-title` + `meta` line, arrow right. «Start quiz» primary (coin) with meta «15 spørsmål · 10 XP per riktig svar»; «Start kortrunde» secondary with meta «15 kort · teller for rekken». Pressing starts the round immediately.
- **UX-DR11: HUD panel (phone home).** `hud-panel` (`panel`, 2 px `line`, `2xl` radius): coin + XP total (`hud-number`) left, flame + «dager på rad» right, dotted divider, checkpoint flag + one-line status. Flag states: not reached = grey flag (`panel-raised` fill, `muted` stroke); reached = filled `mint` flag with check. Streak 0 = outline flame in `faint`. Status copy: reached «Dagens sjekkpunkt: nådd · I dag teller for rekken.»; not reached with streak > 0 «Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde i dag gir {n+1} på rad.»; streak 0 «… starter en ny rekke.»; empty home «Lag ditt første studiesett for å starte.». Display only (not a link/button); values from the server on page load; one visually hidden sentence «{xp} XP. {streak} dager på rad. Dagens sjekkpunkt er nådd / ikke nådd.» with visible numbers/icons `aria-hidden`; not a live region.
- **UX-DR12: HUD pods (inner pages).** Three `hud-pod`s (`panel`, 2 px `line`, `sm` radius, 40 px) top right — XP, streak, checkpoint flag — on add notes, making, study set page and dialogs. Flashcard round shows only the streak pod; quiz only the XP pod; pod values are frozen at round start. End screens and logged-out pages show no pods. Same hidden screen-reader sentence rule as UX-DR11.
- **UX-DR13: Desktop top bar.** ≥ 1024 px only, 84 px tall across the content width, `line` divider below, inside `<header>`: logo + product name (links home) left; username in `label` `muted` as plain text and «Logg ut» utility control right.
- **UX-DR14: Study set card.** `study-set-card` (`panel`, 2 px `line`, `2xl` radius, 16 px padding): name (`card-title`, links to study set page), meta «15 kort · 9. des» (`meta`, `muted`), generation label, then «Kort» (secondary, cards icon) and «Quiz» (primary, coin icon) which start a round/quiz directly. Accessible names «Kort: {navn}» / «Quiz: {navn}» (visible word first, rest visually hidden). Phone: stacked, buttons 50/50 in one row. Desktop: wide row, name + date on one line, buttons right at 130 × 48 px. List newest first; sets in `making` are not listed (no placeholder row).
- **UX-DR15: Flame strip (desktop home only, FR-28 Should).** Seven 34 px circles ending today, day labels below («ti on to fr lø sø i dag», `caption-strong`, `muted`): counting day = `flame` flame with `coin` core and `edge` stroke; non-counting day = empty circle with `faint` border on `panel-raised` fill; today not yet counted = `bg` fill with 3 px dashed `coin` ring; today counted = flame. Caption «Siste sju dager. Flamme = dagen teller.». One `role="img"` with text alternative («Siste sju dager: tirsdag telte, onsdag telte ikke, … i dag ikke ennå.»); inner circles `aria-hidden`. Never shown on phone/tablet or other pages. Data from `Progress.last_7_days`.
- **UX-DR16: How-to-check strip (desktop home).** Under the study set list: `panel` box, 2 px dashed `line` border, `lg` radius, document icon, two `meta` `muted` lines «Hvert kort viser et sitat fra notatene dine, med sidetall når notatene er en PDF. · Laget av KI? Sjekk sitatet før du stoler på svaret.». Static, not pressable, no shadow.
- **UX-DR17: Field + error.** `field`: label above (`label`, `ink`), 56 px field (`panel` fill, 2 px `field-border`, `md` radius), optional hint below (`meta`, `muted`). Focus `field-focus`: 3 px `ink` border + 3 px `focus` ring with 4 px gap. Error `field-error`: 3 px `rose` border, under the field a warning triangle (`rose` fill, `edge` stroke) + message in `body-sm` 600 `ink` (not rose). Behaviour: errors checked on submit, not while typing; focus moves to the first field with an error; hints and errors linked via `aria-describedby`; errored field gets `aria-invalid="true"`; values kept after an error except passwords. `autocomplete`: log in `username`/`current-password`; sign up `username`/`new-password`/`new-password`.
- **UX-DR18: Password toggle.** `<button type="button">` 44 × 44 px inside the right end of password fields, `muted` eye icon (open / crossed), no outline of its own. Accessible name swaps «Vis passord» / «Skjul passord»; focus stays on it; the field returns to hidden after submit.
- **UX-DR19: Text area.** Native `<textarea>` labelled «Notatene dine», styled as a field (`panel`, `field-border`, `md`), `min-height` 240 px, resizable, `body` type; limits line below in `meta` `muted` («Maks 15 000 ord. Hele setninger gir best kort.»); errors look like `field-error`. No live word counter; the server counts on submit.
- **UX-DR20: Select «Språk i notatene».** Native `<select>` with visible `<label>`, styled as `field` (56 px, `panel`, `field-border`, `md`), 20 px `ink` chevron at the right that text never runs under; focus = `field-focus`; options Bokmål (default), Nynorsk, Engelsk; shown in both modes; choice kept when switching PDF/text; stored with the set (`nb`/`nn`/`en`).
- **UX-DR21: PDF picker.** Native file input (`accept=".pdf"`) styled as a 72 px field with a file icon; after choosing shows file name and the size such as «2,1 MB» (no page count: the browser cannot count pages without parsing the file; the server checks the page limit) and a «Bytt» utility button that reopens the file dialog. Limits are enforced by the server.
- **UX-DR22: Segmented tabs.** Two native `<input type="radio">` in a `<fieldset>` with legend «Hvordan vil du legge til notatene?» (`label` type): «PDF» and «Lim inn tekst». Track `panel` + 2 px `line` + `lg`; selected segment = `coin` fill, 2.5 px `edge` outline, `bg` text, `sm` radius; unselected = transparent with `ink` text; each segment ≥ 44 px tall and its whole half is the hit area. Native arrow keys move between them. Switching keeps the name field and keeps pasted text until the page is left; the privacy notice does not change with the tab.
- **UX-DR23: Generation label.** 26 px outline badge (`bg` fill, 1.8 px `ink` border, `xs` radius; text «KI» for AI mode, document icon otherwise; badge `aria-hidden`) + line 1 (`caption-strong`, `ink`) + line 2 (`meta`, `muted`). Calm styling: no `rose`, no `coin`, no fill; wraps to two lines at 360–390 px; wording never shortened. Copy by `cause`: `ai` «Laget av KI.» / «Kan inneholde feil – sjekk sitatet.»; `no_key` «Laget uten KI (testmodus).» / «Ingen KI-nøkkel er satt opp.»; `ai_refused` «Laget uten KI.» / «KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp.»; `timeout` «Laget uten KI.» / «KI-tjenesten svarte ikke i tide.»; `no_usable_items` «Laget uten KI.» / «KI-en ga ingen kort vi kunne bruke.»; `sample` «Laget uten KI – eksempelnotater.» (no line 2). Shown on home rows, study set page and top of every flashcard/quiz screen; never on end screens; never hidden or collapsed.
- **UX-DR24: Level track.** One node per item on a 3 px `line` rail spread full width; done rail and done flashcard nodes `ink` (12 px); to-do nodes 10–12 px `panel-raised` with 2 px `faint` border; current node 22–24 px `coin` ring with `coin` dot; answered quiz nodes 18 px `mint` check or `rose` X. Quiz result repeats the full track as recap. `aria-hidden="true"`, not clickable; the text twin «Kort 3 av 15» / «Spørsmål 5 av 12» carries the meaning.
- **UX-DR25: Flashcard.** Front (`flashcard-front`: `panel-raised`, 3 px `edge`, 6 × 8 px `ink` shadow, `3xl` radius, min-height ~450 px on phone): set name top left, card number top right (`meta`, `muted`), centred question (`flashcard-question`), dotted divider, «Snu kortet» with turn icon and hint. The whole front is one native `<button>` with nothing focusable or heading inside; accessible name = question (`aria-labelledby`), description = progress + «Snu kortet» (`aria-describedby`); set name, number, hint and key chip `aria-hidden`. Tap/click/Enter/Space turns it; turning is one-way (front removed, back stays until «Neste kort»). Back (`flashcard-back`: `panel-raised`, 2.5 px `slate`, no shadow, `3xl`): question small `muted` at top (`body-sm`), dotted divider, answer in `answer` type. Before the turn the back and evidence card are not in the DOM. Focus ring offset 12 px on the front.
- **UX-DR26: Quiz option.** Three options in the fixed seeded order in `role="group"` labelled by the question; letter chips A–C (32 px, `bg` fill, 2 px `line`, `sm`) are `aria-hidden` labels, not shortcuts. States: Rest `quiz-option` (`panel-raised`, 2.5 px `slate`, 4 × 5 `slate` shadow, `lg`, min 64 px, `option` type); Focus = 3 px `focus` ring 4 px outside the shadow (offset 9 px), border turns `ink`; Picked wrong = 3 px `rose` border, X in 30 px `rose` circle replaces the letter, second line «Feil – ditt svar» (`rose`, 14 px); Correct answer = 3 px `mint` border, check icon, «Riktig svar» (`mint`); Picked right = same as correct with «Riktig – ditt svar»; Other locked = `panel` fill, `muted` text, 2 px `line`, letter kept, no shadow. First pick locks all three via `aria-disabled="true"` (not removed); later presses do nothing.
- **UX-DR27: Evidence card.** `evidence-card`: `paper` surface, `paper-ink` text, `md` radius, no shadow/outline/game colour, no confetti or coins nearby. Top row: document icon + «Sitat fra notatene dine» (`meta` 700) and page stamp «side {n}» at right (2 px `paper-ink` box, 8 px radius, `meta` 800) — stamp omitted when `page_no` is null (pasted text). Quote in `quote` type (Source Serif 4) inside «», rendered as plain text, with `lang` from the set. Last line «Stemmer ikke svaret? Notatene dine gjelder.» (`caption`, `paper-muted`). Not in the DOM until the answer is shown; never a tab stop.
- **UX-DR28: Notice.** `notice`: `panel`, 2 px `line`, `lg` radius, icon + bold title (`label` 800) + `meta` `muted` body. Used for: privacy notice (lock icon, «Før du laster opp»), «Slik sjekker du et kort», making-screen leave note (info icon in `mint`), "fewer items" message, home «{navn}» er slettet. Static, not dismissible.
- **UX-DR29: Dialog.** Native `<dialog>` opened with `showModal()` over `scrim`; `panel` box, 2 px `line`, `2xl` radius, 16 px from screen edges on phone, max 440 px wide on desktop; round icon badge, title in `question` type, body, inner `bg` box for "what you keep", two buttons side by side (secondary safe choice + danger/primary action). `aria-labelledby` → title, `aria-describedby` → body. Focus starts on the safe choice («Avbryt» / «Fortsett»); Esc and the safe button close with no change; focus returns to the opener; never two dialogs at once.
- **UX-DR30: Lost-connection message.** Inserted under the button that failed on flashcard/quiz pages (no box): warning triangle (`rose` fill, `edge` stroke), «Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.» in `body-sm` 600 `ink`, and a `button-utility` «Prøv igjen». `role="alert"` in a container already in the page (announced once); focus moves to «Prøv igjen»; the current card/answer stays on screen.
- **UX-DR31: Making-screen visual.** Static fanned deck of three cards (flame, mint, paper) and a striped progress bar (coin/flame hatch) with no percentage; the hatch slides for the first 5 s then stands still; «Har ventet {m:ss}» keeps counting each second. Bar and counter are hidden from screen readers.
- **UX-DR32: Reward tile, streak badge and confetti (end screens).** `reward-tile`: `coin` block, 3 px `edge`, no shadow, `2xl` radius, coin icon, «+{xp} XP» in `reward` type and sum line «{n} riktige × 10 XP · totalt {total} XP»; not pressable. `streak-badge`: `flame` pill, 2 px `edge`, `full` radius, «+1» next to the streak number, shown only when the streak went up with this completion (the server's `first_today`). Static confetti (squares, bars, coins in `mint`, `flame`, `coin`, `ink`, `rose` with `edge` outlines, no ray bursts) frames the header, `aria-hidden`.
- **UX-DR33: Intro chips (log in only).** Three non-interactive pills «XP», «Rekke», «Sjekkpunkt» with icons, `pill` radius, no shadow, no values; not focusable, `aria-hidden`.

**Screens, routes and states** (E, Information Architecture + State Patterns + Voice and Tone)

- **UX-DR34: Routes, titles, landmarks, navigation.** Routes `/logg-inn`, `/registrer`, `/`, `/legg-til`, `/lager/{id}`, `/studiesett/{id}`, `/studiesett/{id}/kort`, `/studiesett/{id}/quiz`, plus not-found and crash fallback pages. Every screen has a unique `<title>` «{skjermnavn} – AI Study Buddy» (study set pages «{navn} – AI Study Buddy») and an `<h1>` naming the screen; one `<header>` and one `<main>` per page; desktop home HUD column is `<aside aria-label="Din fremgang">`; no skip link. No menu or tab bar: inner pages have a «Hjem» back link top left, except making («Gå til hjem» button), flashcard/quiz (close ✕ → leave dialog) and end screens («Til hjem» button). Browser back always works without a crash page.
- **UX-DR35: Log in screen.** Logo, pitch «Notatene dine blir kort og quiz. Øv fem minutter, samle XP.», intro chips, account note «Ingen e-post. Bare brukernavn og passord.», username, password (with toggle), «Logg inn», link «Lag en konto». States: wrong credentials → one message «Feil brukernavn eller passord.» above the button, linked to both fields via `aria-describedby`, both `aria-invalid="true"`, focus to username; empty field → same pattern with «Skriv inn brukernavn og passord.»; submitting → busy «Logger inn …»; visited while logged in → redirect to `/`; arrived via `?utlopt=1` → «Du er logget ut. Logg inn for å fortsette.». No HUD.
- **UX-DR36: Sign up screen.** Username with hint «3–30 tegn: bokstaver, tall, - og _», password with hint «Minst 8 tegn.» (prefix dropped in Story 1.3, see the Story 1.3 AC; the note «Du blir logget inn med en gang.», the back link and log-in after sign-up are built in Story 1.4), confirm password, «Lag konto», note «Du blir logget inn med en gang.», back link to log in. Errors under their own field: «Brukernavnet er tatt. Velg et annet.», «Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _.», «Passordet må ha minst 8 tegn.», «Passordene er ikke like. Skriv det samme passordet i begge feltene.». Username kept after error; passwords cleared. Busy «Lager konto …». Redirect to `/` if already logged in. On success the student lands on home logged in.
- **UX-DR37: Home — empty state.** HUD shows 0 XP, 0 days, checkpoint line «Lag ditt første studiesett for å starte.»; heading «Første steg: notatene dine»; body «Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet fra notatene det bygger på.»; three steps «1 Legg til notater – PDF med tekst eller innlimt tekst · 2 Øv med kort eller quiz – Fem minutter holder · 3 Samle XP og bygg rekke – 10 XP per riktig quizsvar»; one primary «Legg til notater».
- **UX-DR38: Home — filled and after delete.** HUD + study set cards newest first + «Legg til» (phone, small utility) / «Legg til notater» (desktop, primary top right) + «Logg ut». Sets still being made are not listed. After a delete: notice ««{navn}» er slettet.» at the top of the list, receiving focus (`tabindex="-1"`).
- **UX-DR39: Home — desktop layout.** Top bar; left `<aside>` HUD column with `hud-number-desktop` numbers, XP caption «XP totalt. 10 XP per riktig quizsvar.», not-reached copy «Dagens sjekkpunkt · Ikke nådd ennå · Fullfør én quiz eller én kortrunde i dag, så går rekken opp til {n+1}. · Dager regnes i norsk tid. Rekken går ned til 0 hvis en hel dag går uten øving.» («Ikke nådd ennå» in `coin`), flame strip; right column list heading «Studiesettene dine · {n} studiesett. Nyeste først.», wide rows, how-to-check strip under the list.
- **UX-DR40: Add notes screen and states.** HUD pods, segmented tabs (default PDF), name field with mode-specific hint («PDF: Tomt navn? Da bruker vi filnavnet.» / «Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten.»), language select, PDF picker or text area, limits line («PDF med tekst, maks 30 sider og 10 MB.» / «Maks 15 000 ord. Hele setninger gir best kort.»), privacy notice for the current mode, primary «Lag studiesett». One `Idempotency-Key` is made per submission and kept in `sessionStorage` until the set is created, so a reload and resubmit reuse it. Checking: button busy «Sjekker notatene …» while the server runs all FR-9 checks and the dry run. Error: shown here and never later — rose field border, icon + message under the PDF picker/text area/name field, form keeps name, language and tab; focus moves to the errored field and the message is linked via `aria-describedby`. Checks passed → navigate to `/lager/{id}`.
- **UX-DR41: Upload error copy (FR-9, FR-7).** Each message = what is wrong + what to do + «Ingenting er lagret.» on its own line: not a PDF «Filen er ikke en PDF.» / «Velg en PDF-fil, eller lim inn teksten under «Lim inn tekst».»; scanned «Vi fant ingen tekst i PDF-en.» / «Den ser ut til å være skannet. Åpne notatene i Word eller Google Docs, lagre som PDF og last opp den filen.»; damaged «Vi klarte ikke å åpne PDF-en. Den kan være skadet.» / «Lagre notatene som PDF på nytt og last opp den nye filen.»; password «PDF-en er låst med passord.» / «Lagre en kopi uten passord og last opp den.»; > 10 MB «Filen er for stor. Grensen er 10 MB.» / «Lagre PDF-en i mindre størrelse, eller del den opp.»; > 30 pages «PDF-en har {n} sider. Grensen er 30 sider.» / «Del notatene opp i flere filer og last opp én om gangen.»; no file «Du har ikke valgt en fil.» / «Velg en PDF-fil først.»; empty text «Tekstfeltet er tomt.» / «Lim inn notatene dine først.»; > 15 000 words «Teksten har {n} ord. Grensen er 15 000 ord.» / «Del teksten opp og lag ett studiesett for hver del.»; no item possible «Vi klarte ikke å lage noen kort fra disse notatene.» / «Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat.»; name too long «Navnet er for langt.» / «Bruk høyst 80 tegn.». All texts live in `src/lib/errors.ts` keyed by backend `ErrorCode`, with `{n}` from `params`.
- **UX-DR42: Privacy notice copy (FR-8).** Notice titled «Før du laster opp», above «Lag studiesett», mode from `GET /api/mode`. AI mode: «Teksten i notatene sendes til OpenRouter i USA, utenfor EØS, og videre til en KI-leverandør. Vi ber dem om ikke å lagre teksten og ikke trene på den. Noen leverandører kan likevel lagre den en kort tid for å oppdage misbruk, så vi kan ikke garantere det. Ikke legg inn sensitive personopplysninger, opplysninger om andre eller stoff du ikke har lov til å dele.» Test mode: «Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI.» (Spine copy wins over the shorter mockup text.)
- **UX-DR43: Making screen and states.** `/lager/{id}`: HUD pods, deck picture, `<h1>` «Lager studiesettet», set name, striped bar, «Har ventet {m:ss}», mode text — AI: «KI-en lager kort og quiz fra notatene, og vi sjekker at hvert sitat står i teksten.» + «Opptil 1:30 med KI»; test: «Vi lager kort og quiz fra setninger i notatene.» (no max wait) — leave notice «Du kan gå fra siden. Studiesettet dukker opp på hjemsiden når det er klart.», «Gå til hjem» button. Polls `GET /api/study-sets/{id}/status`. Long wait after 2:00 adds «Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden.» announced once in a polite live region. Ready → study set page opens by itself (no "ready" announcement). Fallback has no special state. Reload shows the same wait or the ready set page; no second set. No failure screen exists. Visiting a set/round/quiz URL of a set still `making` redirects here.
- **UX-DR44: Study set page.** HUD pods, name (`<h1>`), item count and date, generation label, "fewer items" notice under the label when `item_count < 10` (test-mode causes: «Vi laget {n} kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet.»; AI: «Vi laget {n} kort. KI-en kan lage opptil 15, men bare {n} besto kontrollen vår. Kontrollen sjekker blant annet at sitatet står i notatene.»), action tiles «Start quiz» and «Start kortrunde», notice «Slik sjekker du et kort · Hvert kort og spørsmål viser et sitat fra notatene dine, med sidetall når notatene er en PDF. Ser noe rart ut? Les sitatet. Notatene dine gjelder.», `button-quiet` «Slett studiesett».
- **UX-DR45: Delete dialog flow (FR-29).** Copy «Slette studiesettet?» / ««{navn}», notatene og de {n} kortene blir slettet for godt.» / inner box «Du beholder XP og rekken. {xp} XP og {streak} dager på rad endres ikke.» / [Avbryt] [Slett]. Focus starts on «Avbryt»; Esc/Avbryt close with no change and focus returns to «Slett studiesett»; «Slett» goes busy and acts once; then home without the set and with the deleted notice (UX-DR38).
- **UX-DR46: Flashcard round flow.** Header with close ✕ («Avslutt runden»), «Kort {i} av {n}», streak pod; level track; generation label; flashcard. Front hint «Snu kortet · Trykk på kortet · Neste kommer når du har sett svaret.» (with a hover pointer: «Trykk på kortet eller [Space]» with a key chip, `@media (hover: hover)`). Back state: answer, evidence card, «Neste kort» (last card: «Fullfør runden»). «Neste kort» is not in the DOM before the turn and ignores a second press until the next card shows. Focus: new card → the front button; after turn → answer text (`tabindex="-1"`); Tab reaches «Neste kort».
- **UX-DR47: Flashcard end screen.** `<h1>` «Runden er ferdig!» (focus moved to it if rendered without page load), full track, checkpoint reached, streak with «+1» pop when it went up, no-XP note «Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene.», streak line «Kom tilbake i morgen for dag {n+1}.», buttons «Ta quizen» (primary) and «Til hjem». Static confetti, no falling confetti; no generation label; no HUD pods. Values come from the `CompletionResult`.
- **UX-DR48: Quiz flow.** Header with close ✕, «Spørsmål {i} av {n}», XP pod; level track; generation label; question as `<h2 tabindex="-1">` starting with visually hidden «Spørsmål {i} av {n}:» (focus moves here on each new question); hint «Velg ett svar. Du kan ikke endre det etterpå.»; three options. After the pick: options lock, feedback per UX-DR26, evidence card appears, one polite live region says «Riktig.» or «Feil. Riktig svar er: {svar}.»; focus stays on the picked option; «Neste spørsmål» appears (last question: «Se resultatet»).
- **UX-DR49: Quiz end screen.** `<h1>` «Quiz fullført!», score «{correct} av {total}» (`score` type), recap level track, reward tile «+{xp} XP» with sum line and new total, streak with «+1» when it went up, checkpoint reached, streak line, buttons «Til hjem» and «Ta quizen igjen». 0 correct: same screen with «+0 XP», still counts for the streak. All numbers from the server `CompletionResult`. No generation label, no pods.
- **UX-DR50: Leave round dialog (NFR-11).** Close ✕ on flashcard/quiz opens a dialog: «Avslutte runden?» / «Ingenting blir lagret. Neste gang starter du på kort 1.» (quiz: «…på spørsmål 1, og du får ingen XP for denne runden.») / [Fortsett] [Avslutt]. Focus starts on «Fortsett». Esc on a round page with no dialog open does nothing.
- **UX-DR51: Reload, back and end-screen reload.** Reload or back mid-round: nothing saved, the round restarts at card/question 1, no crash page. After a successful completion the URL becomes `?fullfort=1`; reloading it opens the study set page instead of a new round (no XP or counting day again).
- **UX-DR52: Not-found and crash fallback pages.** Not found (unknown address or another student's set): «Vi finner ikke denne siden. · Adressen finnes ikke, eller siden er ikke din.» + «Til hjem» (or «Til innlogging» when logged out, no HUD). Crash fallback (server error): «Noe gikk galt hos oss. · Det var ikke din feil. Prøv igjen, eller gå til hjem.» + «Prøv igjen» + «Til hjem». Neither shows codes, traces or paths.
- **UX-DR53: Session ended.** Any 401 on a logged-in page → redirect to `/logg-inn?utlopt=1` with «Du er logget ut. Logg inn for å fortsette.» (session length ≥ 20 h so a round is not cut off; architecture sets 30 days).

**Voice, interaction, motion and accessibility** (E, Voice and Tone, Interaction Primitives, Motion, Accessibility Floor)

- **UX-DR54: Voice and tone rules.** Short plain Bokmål, "du" form; no exclamation marks except «Runden er ferdig!» and «Quiz fullført!»; errors say what is wrong then what to do, never a code, trace, path or the word "error"; concrete numbers («15 kort», «9 av 12», «+90 XP», «7 dager på rad»); «KI», never «AI», in UI text (except the product name); never state a cause the site does not know; waiting shown as «Har ventet 0:24» / «Opptil 1:30 med KI», never an estimate or fake percentage.
- **UX-DR55: Interaction primitives.** Every control works with tap, click, Enter and Space where the platform allows. No keyboard shortcuts beyond Tab, Shift+Tab, Enter, Space, Esc and native arrows in the radio group (quiz keys 1–3 rejected). No swipe, drag or long-press. Esc closes the open dialog only. Double-click safety: every server-bound button ignores presses while busy; «Lag studiesett» can never make two sets, even after reload; «Slett» acts once.
- **UX-DR56: Motion.** Button press: moves 4 × 5 px onto its shadow and the shadow disappears, 80 ms in / 120 ms out, ease-out. Flashcard flip: rotate around the vertical axis (or scale to zero width and back) 300 ms, evidence card fades in 150 ms; front leaves the DOM when the flip ends. Quiz end: confetti falls once (900 ms), «+XP» tile pops 90% → 100% (250 ms), «+1» badge pops 150 ms later. Flashcard end: static confetti + «+1» pop only. Making bar: slides 5 s then static. No sound, no looping animations on home, no count-up numbers, no shake on wrong answers, no page transitions.
- **UX-DR57: Reduced motion.** With `prefers-reduced-motion: reduce`: buttons change without moving, the card back replaces the front instantly, end screens show static confetti with no pop, and the making bar never moves while «Har ventet» still counts.
- **UX-DR58: Keyboard and focus ring.** UJ-1, UJ-2 and UJ-3 completable by keyboard alone; tab order follows reading order. Every focusable element shows a 3 px `focus` (`#8FD3FF`) ring with 4 px gap via `:focus-visible`, never removed; on pressables the ring sits outside the hard shadow (`outline-offset` 9 px on buttons/options, 12 px on the flashcard front).
- **UX-DR59: Focus management.** New page: focus at top. Content swapped without page load (end screens): focus to the new `<h1>` (`tabindex="-1"`). New flashcard: focus to the front button. Card turned: focus to the answer text. New quiz question: focus to the `<h2>`. Quiz answered: focus stays on the picked option. Form error: focus to the first errored field. Lost connection: focus to «Prøv igjen». Dialogs: per UX-DR29. Home after delete: focus to the deleted notice.
- **UX-DR60: Screen-reader announcements — one channel each.** Progress is conveyed through what gets focus, never also via a live region. Quiz right/wrong: one polite live region. Making: `<h1>` on load; long-wait line announced once (polite); nothing announced every second; no "ready" announcement. Form errors on re-render: via focus + `aria-describedby`. `role="alert"` only for messages inserted without a page load (lost connection), into a container already in the page.
- **UX-DR61: Labels, names and decorative content.** Every field has a visible `<label>`; hints/errors linked by `aria-describedby`; errored fields `aria-invalid="true"`; the log-in error is tied to both fields. Icon-only controls have accessible names («Avslutt runden», «Vis passord»/«Skjul passord»). Decorative icons, confetti, level track, letter chips, intro chips and the KI badge are `aria-hidden`.
- **UX-DR62: Language attributes.** `<html lang="nb">`. Question, options, answer and quote carry `lang` = the study set's `nb`/`nn`/`en` (WCAG 3.1.2).
- **UX-DR63: Touch targets, zoom and reflow.** All targets ≥ 44 × 44 px (incl. text-only controls); main buttons 56 px, options 64 px, desktop row buttons 48 px, tab segments ≥ 44 px. All screens work at 200% zoom and reflow at 320 CSS px without horizontal scroll; text in `rem`; buttons in page flow, never fixed over content.
- **UX-DR64: Contrast and control-edge rules.** Text ≥ 4.5:1, UI parts ≥ 3:1, using the measured pairs in D, Colors (e.g. `ink` on `bg` 16.4, `rose` on `panel-raised` 5.4 — the lowest text pair, `paper-muted` on `paper` 6.5, `focus` on `panel-raised` 8.2, `field-border` on `panel` 5.3). Form fields use `field-border` (never `line`/`slate`) as their edge; icon-only controls use an `ink`/`muted` icon; `faint` is never text on `panel-raised` (4.45:1); `line`/`slate` only as edges of text-labelled controls and panels.
- **UX-DR65: Accessibility verification.** An automated accessibility checker (Playwright + axe, AD-15) runs on every screen for UI stories and before submission, and a manual keyboard test of UJ-1–UJ-3 plus the 360 px phone check (SM-5) is logged in `.docs/testing/manual-test-log.md`.

### FR Coverage Map

Each FR maps to the epic that delivers it. Where one FR is split across two epics, both are named and the part is given.

- FR-1: Epic 1 - Sign up
- FR-2: Epic 1 - Log in and log out
- FR-3: Epic 2 - Test user with a sample-notes study set made by test mode at setup
- FR-4: Epic 1 - Own data only (guard built in Epic 1; every later slice's `repo.py` filters by user and has a two-student test)
- FR-5: Epic 2 - Upload a PDF
- FR-6: Epic 2 - Paste text
- FR-7: Epic 2 - Name the study set
- FR-8: Epic 2 - Privacy notice (test-mode text); Epic 4 - AI-mode text
- FR-9: Epic 2 - Clear upload errors
- FR-10: Epic 2 - Items
- FR-11: Epic 2 - References
- FR-12: Epic 2 - Language of items in test mode; Epic 4 - language in AI mode
- FR-13: Epic 2 - Number of items in test mode; Epic 4 - AI mode and the "fewer items" notice
- FR-14: Epic 2 - Generation labels without AI; Epic 4 - AI and fallback labels
- FR-15: Epic 2 - Making a study set (progress, background job, recovery)
- FR-16: Epic 4 - AI mode setup
- FR-17: Epic 2 - Shared checker
- FR-18: Epic 4 - Fallback to test mode
- FR-19: Epic 2 - Test mode
- FR-20: Epic 4 - Same experience in both modes
- FR-21: Epic 3 - Flashcard round
- FR-22: Epic 3 - Completing a flashcard round
- FR-23: Epic 3 - Taking a quiz
- FR-24: Epic 3 - Quiz result
- FR-25: Epic 3 - XP
- FR-26: Epic 3 - Counting days
- FR-27: Epic 3 - Streak
- FR-28: Epic 1 - Home page shell and empty state; Epic 2 - study set list; Epic 3 - XP, streak and "today counts" (Story 3.4), desktop home and flame strip (Story 3.5)
- FR-29: Epic 2 - Delete a study set

Cross-cutting NFRs are acceptance criteria in every story, not separate stories: NFR-7 (security), NFR-8 (screens 360 px and up), NFR-9 (accessibility), NFR-11 (stability) and NFR-12 (Bokmål interface). NFR-1, NFR-2 and NFR-3 start in Epic 1 and are completed in Epic 3 (NFR-1: complete a quiz without a key) and Epic 4 (NFR-3: fake AI provider). NFR-4 is in Epic 2, NFR-5 in Epic 4, NFR-6 in Epics 2 and 4, NFR-10 in Epics 2 and 4.

## Epic List

**Principle: vertical slices, shared code in common folders.** Each epic, and each story inside it, delivers a thin end-to-end slice (database → backend slice → API → frontend view → tests) that a user can try. Code stays inside its slice (`backend/app/modules/<slice>/`, `frontend/src/modules/<slice>/`) as far as possible. Anything two slices need lives once in a shared folder (`backend/app/core/`, `frontend/src/components/ui/`, `frontend/src/lib/`, `frontend/src/styles/`) and is reused, never copied (DRY). Route files in `src/app/` may put views from several slices together on one page (for example home: the study set list from `study_sets` and the HUD from `progress`), but slice folders never import each other. See the architecture spine, "Invariants & Rules". The epic order means the whole flow works without an AI key before AI mode is added.

**Every story adds automated tests** that run with the one test command, without an API key or network.

### Epic 1: Accounts and a running site
A newcomer starts the site with Docker Compose by following the README, signs up, logs in and out, and lands on an empty home page in the Pocket Arcade style. Each student sees only their own data.
**FRs covered:** FR-1, FR-2, FR-4, FR-28 (shell and empty state)
**Slices:** `identity`, shared `core`, shared UI (`components/ui/`, `styles/tokens.css`)
**Notes:** Story 1.1 builds the structural seed from the architecture (AD-1): Compose, `.env.example`, backend, frontend and one test command. Story 1.2 adds the design tokens, the fonts and the Playwright + axe tier. The shared UI components the auth screens need come in Stories 1.3–1.5. NFR-1, NFR-2, NFR-3, NFR-7 and NFR-12 start here.

### Epic 2: Turn notes into a study set (test mode)
A student uploads a PDF or pastes text and gets a named study set with checked items and references, made without AI. They can see it on the home page, open it and delete it. The README test user starts with a ready-made set.
**FRs covered:** FR-3, FR-5, FR-6, FR-7, FR-8 (test mode), FR-9, FR-10, FR-11, FR-12 (test mode), FR-13 (test mode), FR-14 (labels without AI), FR-15, FR-17, FR-19, FR-28 (list), FR-29
**Slices:** `notes`, `study_sets`, `generation` (test-mode adapter and shared checker)
**Notes:** Story 2.1 uses a simple test-mode generator so the paste → study set path works end to end; Story 2.2 replaces it with the full addendum §1.3 rules and the shared checker (FR-17), built behind the generator port so AI mode plugs in later. Sample notes (NFR-4) are created here.

### Epic 3: Study with flashcards and quizzes, and earn XP and streaks
A student runs a flashcard round and takes a quiz on a set, sees right or wrong with the reference, gets a score and XP, and keeps a daily streak shown on the home page.
**FRs covered:** FR-21, FR-22, FR-23, FR-24, FR-25, FR-26, FR-27, FR-28 (XP, streak, today counts, desktop flame strip)
**Slices:** `practice`, `progress`
**Notes:** The streak rule follows the PRD test cases in Europe/Oslo time. The server computes the score and XP. Practice never calls progress: the completion answer carries `first_today`, and end screens call `GET /api/progress` for XP and streak (AD-12). After this epic NFR-1 is met in full: the examiner can complete a quiz without a key.

### Epic 4: AI mode with OpenRouter and fallback
With an API key in `.env`, study sets are made by an OpenRouter model, pass the same checker, and fall back to test mode with a clear label if anything fails.
**FRs covered:** FR-8 (AI mode), FR-12 (AI mode), FR-13 (AI mode), FR-14 (AI and fallback labels), FR-16, FR-18, FR-20
**Slices:** `generation` (OpenRouter adapter, prompts). The frontend only uses the AI texts already in the shared `components/ui/generation-label/labels.ts` (Story 2.1).
**Notes:** A fake AI provider with recorded responses (NFR-3) means tests never need a key. Includes the manual review of 30 AI items (NFR-5) and one check of the chosen model (`openai/gpt-6-luna`) with a real key, keeping total OpenRouter spend under $5.

## Epic 1: Accounts and a running site

A newcomer starts the site with Docker Compose by following the README, signs up, logs in and out, and lands on an empty home page in the Pocket Arcade style. Each student sees only their own data. The epic lays down the structural seed, the design tokens and the shared form components that later epics reuse.

### Story 1.1: Start the site with Docker Compose

As a newcomer (an examiner or a group member),
I want to start the whole site with one command from the README,
So that I can run it and its tests on a clean machine without an AI key or help.

**Requirements:** NFR-1, NFR-2, NFR-3, NFR-12, AD-1, AD-13, AD-14, AD-15

**Acceptance Criteria:**

**Given** a clean machine with only Docker Desktop (Compose v2.24+) and git, and no `.env` file
**When** the newcomer clones the repo and runs `docker compose up --build`
**Then** exactly three services start in order: `db` (`postgres:18.7`, volume `pgdata` at `/var/lib/postgresql`, healthcheck `pg_isready`), then `backend` (FastAPI on `:8000`, healthcheck `GET /api/health`), then `frontend` (Next.js on `:3000`)
**And** only port 3000 is published, and `http://localhost:3000` shows a plain start page with `<html lang="nb">`, the `<title>` «Start – AI Study Buddy» and the `<h1>` «AI Study Buddy» (styled in Story 1.2).

**Given** the default compose file
**When** the containers start
**Then** the backend runs `alembic upgrade head`, then `python -m app.seed` (a no-op for now), then `uvicorn` without reload, and the frontend runs `next build` + `next start`
**And** Next.js rewrites `/api/*` to `http://backend:8000/api/*`, every backend route is under `/api`, and there is no CORS setup; dev mode (source mounts, reload, `next dev`, `allowedDevOrigins`, published db port) exists only in `compose.dev.yml`.

**Given** the repo after this story
**When** its folders are listed
**Then** they match the Structural Seed: `docker-compose.yml`, `compose.dev.yml`, `.env.example`, `sample-notes/` (mounted read-only at `/sample-notes`), `backend/` (uv project on Python 3.13 with FastAPI, Alembic in `migrations/`, `app/main.py`, `app/seed.py`, `app/core/` with `settings.py`, `db.py`, `errors.py` and `clock.py` (`now()`, `monotonic()`, `oslo_today()`), and an empty `app/modules/`), and `frontend/` (Next.js 16 App Router + TypeScript, `src/app/`, empty `src/components/ui/` and `src/modules/`, `src/lib/api/client.ts`, `src/lib/errors.ts`); `src/styles/tokens.css`, `public/fonts/` and `e2e/` are added in Story 1.2
**And** no feature table exists yet, and `.gitignore` keeps out `.env`, `node_modules/`, `.next/`, `.venv/`, `__pycache__/` and test output.

**Given** `GET /api/health` and `GET /api/mode`
**When** they are called
**Then** both come from a small system router in `app/main.py` (they belong to no slice), and `GET /api/mode` reads the key from `core.settings`
**And** until Story 4.1, `GET /api/mode` always returns `{"ai_mode": false}`, even if a key is set, because no AI adapter exists yet.

**Given** `.env.example`
**When** it is opened and copied unchanged to `.env`
**Then** it lists every setting read by `core/settings.py` (one `pydantic-settings` class), each with a working local default, and `OPENROUTER_API_KEY` is empty with a comment showing the key format
**And** the backend starts without error and `GET /api/mode` returns `{"ai_mode": false}`; with no `.env` at all the result is the same (AD-13).

**Given** any backend error
**When** a route fails
**Then** one exception handler in `core` returns `{"error": {"code", "field", "params"}}` with no prose, path or trace, and FastAPI validation errors become `invalid_input` with `field` set
**And** `src/lib/errors.ts` is a `Record<ErrorCode, string>` over the type generated by `openapi-typescript` into the committed `src/lib/api/schema.d.ts` (a script exports the schema without a running server), so a missing text fails the type check.

**Given** the README
**When** a newcomer reads it
**Then** it gives what the site does, prerequisites with versions (Docker Desktop with Compose v2.24+, git), exact commands to clone, start and run all tests, `docker compose logs`, `docker compose down -v` to reset data, how to find the LAN IP to open the site on a phone, the folder structure, and links to `.docs/` and `.logs/`.

**Given** the one documented test command (mechanism chosen in this story, AD-15)
**When** it runs
**Then** backend pytest (SQLite in memory with `StaticPool` and `PRAGMA foreign_keys=ON`, `pytest-socket` with `--disable-socket --allow-unix-socket`, empty key, a `fake_clock` fixture), frontend Vitest, the TypeScript check `tsc --noEmit`, and a check that a freshly exported OpenAPI schema gives the same `schema.d.ts` as the committed one all run in containers and exit non-zero if any fails
**And** this story adds tests for: health returns 200 (NFR-1); `.env.example` unchanged gives test mode and no network call (NFR-2, NFR-3); the error body shape and the `invalid_input` mapping (AD-14); a Vitest check that every `ErrorCode` has a text; all pass without an API key or network.

### Story 1.2: Styled start page with accessibility checks

As a newcomer opening the site,
I want the start page in the Pocket Arcade style, readable and usable by keyboard and on a phone,
So that the site looks finished from the first screen and every later screen reuses the same look and the same accessibility check.

**Requirements:** NFR-8, NFR-9, NFR-12, UX-DR1, UX-DR2, UX-DR3, UX-DR4, UX-DR6, UX-DR7, UX-DR34, UX-DR58, UX-DR62, UX-DR63, UX-DR64, UX-DR65, AD-15

**Acceptance Criteria:**

**Given** `src/styles/tokens.css`
**When** it is loaded by the root layout
**Then** it defines all 19 colour tokens, the type ramp, the spacing and size tokens and the radius tokens as CSS custom properties at their exact DESIGN.md values, with sizes in `rem` and listed heights as `min-height`
**And** the site has the dark theme only (no `prefers-color-scheme` switch) and no CSS `min-width` on `html` or `body`.

**Given** the fonts
**When** a page loads
**Then** Rubik (500/600/700/800) and Source Serif 4 (400) load as self-hosted WOFF2 from `public/fonts/` with `font-display: swap` and the DESIGN.md fallback stacks; no Google Fonts or other CDN is called.

**Given** the start page
**When** it loads in a browser
**Then** it is styled with the tokens on `bg` with `ink` text, has `<html lang="nb">`, the `<title>` «Start – AI Study Buddy», one `<header>`, one `<main>` and the `<h1>` «AI Study Buddy», and all text is Bokmål (NFR-12)
**And** every focusable element shows the global 3 px `focus` ring with a 4 px gap through `:focus-visible`, and the page reflows at 320 CSS px and works at 200% zoom with no sideways scrolling (NFR-8, NFR-9).

**Given** the e2e tier (AD-15)
**When** it is set up in this story
**Then** Playwright with `@axe-core/playwright` runs in the official Playwright image against a separate compose project with an empty key, started by one README command
**And** one smoke test opens the start page at 360 px and at desktop width, and axe with the tags `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa` reports 0 violations (UX-DR65).

**Given** this story's tests
**When** the one test command runs
**Then** a Vitest check confirms that `tokens.css` defines the 19 colour tokens with the DESIGN.md values (the values are listed in the test)
**And** all tests, and the e2e smoke test, pass without an API key or network.

### Story 1.3: Sign up

As a visitor,
I want to create an account with a username and a password,
So that the site can keep my study sets and progress for me.

**Requirements:** FR-1, NFR-6, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR5, UX-DR8, UX-DR9, UX-DR17, UX-DR18, UX-DR36, UX-DR54, UX-DR55, UX-DR56, UX-DR57, UX-DR58, UX-DR59, UX-DR61, UX-DR63, UX-DR64, AD-3, AD-11, AD-14, AD-15

**Acceptance Criteria:**

**Given** the first Alembic migration
**When** `alembic upgrade head` runs
**Then** only the `users` table exists (owned by `identity`): UUID v4 `id`, `username`, a unique `username_key` holding `username.casefold()`, `password_hash`, and a UTC `created_at`
**And** a test checks that there is exactly one Alembic head.

**Given** the sign-up endpoint `POST /api/auth/register` with username, password and confirm password
**When** the username, after surrounding spaces are trimmed, matches `^[A-Za-z0-9ÆØÅæøå_-]{3,30}$` and is not taken ignoring case, the password has at least 8 characters and at most 72 UTF-8 bytes, and both passwords are equal
**Then** the user is stored with a `bcrypt` hash, never the password itself, and the response is `201` with `Me`
**And** no email is asked for or stored (NFR-6).

**Given** invalid sign-up input
**When** the form is submitted
**Then** the backend answers with its own code and `field` (`username_taken`, `username_invalid`, `password_too_short`, `password_too_long`, `passwords_differ`, or `invalid_input` for any other bad or missing field), and the screen shows the text under that field: «Brukernavnet er tatt. Velg et annet.», «Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _.», «Passordet må ha minst 8 tegn.», «Passordene er ikke like. Skriv det samme passordet i begge feltene.»
**And** `src/lib/errors.ts` holds the EXPERIENCE.md texts for the other two codes: `password_too_long` «Passordet er for langt. Bruk høyst 72 tegn. Æ, ø og å teller som to.» and `invalid_input` «Noe er ikke fylt ut riktig. Sjekk feltet og prøv igjen.»

**Given** the visitor opens `/registrer`
**When** the page loads
**Then** it shows an `<h1>` naming the screen, the account note «Ingen e-post. Bare brukernavn og passord.», a username field with hint «3–30 tegn: bokstaver, tall, - og _», a password field with hint «Minst 8 tegn.», a confirm-password field, both password fields with the «Vis passord» / «Skjul passord» toggle, and the primary button «Lag konto»
**And** `autocomplete` is `username`, `new-password`, `new-password`.
*Changed 2026-12-15 in Story 1.3: the hints drop the «Brukernavn:» / «Passord:» prefix, as on mockup 02. The prefix was the field name in the EXPERIENCE.md copy table; the visible label already names the field, and a screen reader would read it twice.*

**Given** the components this screen needs
**When** they are built
**Then** the text field (label, hint, error with warning icon, `aria-describedby`, `aria-invalid`), the password toggle, the primary button (busy state with `aria-disabled="true"`, never HTML `disabled`), the utility control and the eye and warning icons are introduced as shared components in `src/components/ui/`, each with a CSS Module, styled per DESIGN.md (hard offset shadow only on pressables, press motion 80 ms in / 120 ms out, no movement with `prefers-reduced-motion`, 3 px `focus` ring with 4 px gap); other button variants and icons are built in the first story that uses them
**And** the control-edge rules hold (UX-DR64): fields use `field-border` as their edge, never `line` or `slate`; the password eye uses an `ink` or `muted` icon; `faint` is never used as text on `panel-raised`
**And** the sign-up view lives in `src/modules/identity/` and imports only its own folder and shared folders.

**Given** a sign-up error
**When** the response arrives
**Then** focus moves in client code to the first field with an error, the username is kept and both passwords are cleared
**And** while the request runs the button reads «Lager konto …» and ignores further presses, so a double click never makes two accounts.

**Given** valid input
**When** the visitor presses «Lag konto»
**Then** the account is created and the browser goes to `/` (logging in right after sign-up is added in Story 1.4).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers every FR-1 rule, including case-insensitive uniqueness («Ola» vs «ola»), trimmed surrounding spaces, «Øystein» accepted, a non-Latin name such as «Юрий» refused with `username_invalid`, the 72-byte limit with æ, ø and å, and that only a bcrypt hash is stored (NFR-7); Vitest covers that each error code shows its text under the right field and that the username is kept; an e2e test signs up and runs axe on `/registrer`
**And** all tests pass without an API key or network.

**Given** the sign-up screen
**When** it is used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), every control is reachable by keyboard with a visible focus ring, every field has a visible label, touch targets are at least 44 × 44 px and the page works at 200% zoom (NFR-9), with no sideways scrolling (NFR-8)
**And** an empty form, a very long username or a double click gives a message, never a crash page (NFR-11).

### Story 1.4: Log in and log out

As a student,
I want to log in, stay logged in on my browser, and log out,
So that only I can open my study sets.

**Requirements:** FR-1, FR-2, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR9, UX-DR33, UX-DR35, UX-DR36, UX-DR53, UX-DR61, AD-11, AD-14

**Acceptance Criteria:**

**Given** a migration for this story
**When** it runs
**Then** only the `sessions` table is added (owned by `identity`): `id`, `user_id`, `token_hash` (SHA-256 of the token) and `expires_at`.

**Given** a registered student on `/logg-inn`
**When** they log in with the right username and password through `POST /api/auth/login`
**Then** the backend creates a random 32-byte token, stores only its SHA-256 hash with an expiry 30 days ahead (from `core.clock.now()`), and sets the `session` cookie with HttpOnly, SameSite=Lax, Path=/ and Max-Age 30 days
**And** the student lands on `/`.

**Given** a wrong username or a wrong password
**When** the student submits
**Then** `POST /api/auth/login` answers `401` with code `invalid_credentials`, the same response for both cases, and the form shows the one message «Feil brukernavn eller passord.» above the button, tied to both fields with `aria-describedby`; both fields get `aria-invalid="true"`, and focus moves to the username field in client code
**And** the global `401` rule below does not apply to this request, so the student stays on the log-in page; an empty field is caught by the form on submit, without a request, and shows the same pattern with «Skriv inn brukernavn og passord.»

**Given** the log-in screen
**When** it loads
**Then** it shows the logo, the pitch «Notatene dine blir kort og quiz. Øv fem minutter, samle XP.», the intro chips «XP», «Rekke», «Sjekkpunkt» (not focusable, `aria-hidden`), the note «Ingen e-post. Bare brukernavn og passord.», username and password fields (reusing the shared field and password toggle; `autocomplete` `username` / `current-password`), «Logg inn» (busy «Logger inn …») and the link «Lag en konto» with a hit area of at least 44 × 44 px
**And** it shows no HUD; the view lives in `src/modules/identity/`.

**Given** a visitor signs up successfully (Story 1.3)
**When** the account is created
**Then** a session is created the same way, so the student lands on `/` logged in (FR-1)
**And** the sign-up screen now shows «Du blir logget inn med en gang.» under the button and a back link to log in.

**Given** the backend
**When** a route needs the logged-in student
**Then** it gets the user only from identity's `current_user` dependency; a missing, unknown or expired cookie gives `401`; `GET /api/me` returns `Me` (`id`, `username`)
**And** a session past its 30 days gives `401`.

**Given** the frontend guards
**When** a protected page is opened without a cookie
**Then** `src/proxy.ts` redirects to `/logg-inn` (matcher excludes `/api`, `/_next`, `/fonts`); `/logg-inn` and `/registrer` call `GET /api/me` and go to `/` on 200
**And** any `401` from the backend on a request other than `POST /api/auth/login` clears the cookie, and `src/lib/api/client.ts` sends the student to `/logg-inn?utlopt=1`, which shows «Du er logget ut. Logg inn for å fortsette.»

**Given** a logged-in student
**When** they press «Logg ut»
**Then** `POST /api/auth/logout` deletes the session row, the cookie is cleared and the browser goes to `/logg-inn`
**And** «Logg ut» sits in a shared app header in `src/components/ui/` (one `<header>` on every logged-in page; Story 1.5 adds the username and the desktop top bar).
*Built 2026-12-15 in Story 1.4: the shared app header is `PageFrame` with a `headerActions` slot (the logged-out frame from Story 1.3 with «Logg ut» added on the right), filled by `LoggedInShell` in `src/modules/identity/`. `/` became the protected home page; the old start page content (logo, pitch, chips) moved to `/logg-inn`, as on mockup 01. Until Story 1.5 adds the empty state, home shows «Hjem» and «Du er logget inn som {username}.».*

**Given** a student has logged out
**When** they press the browser back button
**Then** no student data is shown: logged-in pages check `GET /api/me` again when the browser restores them from its back-forward cache (`pageshow` with `persisted`), and a `401` sends the student to the log-in page (FR-2).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers: right log-in sets the cookie flags and stores only the token hash; wrong password and unknown username give identical `401 invalid_credentials` responses (FR-2); `current_user` gives `401` without a cookie and with an expired one (`fake_clock`); log-out deletes the row and `GET /api/me` then gives `401` (FR-2, NFR-7); Vitest covers the client's `401` handling (redirect for other requests, the log-in message for `POST /api/auth/login`); an e2e test logs in and out, presses back after log-out and sees no student data, and runs axe on `/logg-inn`
**And** all tests pass without an API key or network.

**Given** the log-in and sign-up screens
**When** they are used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), keyboard use works with a visible focus ring and labelled fields (NFR-9), with no sideways scrolling (NFR-8)
**And** double clicks, empty forms and reloads give a message, never a crash page (NFR-11).

### Story 1.5: Home page with empty state, and own data only

As a logged-in student,
I want a home page that tells me the first step,
So that I know how to start and can trust that nobody else sees my data.

**Requirements:** FR-4, FR-28, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR7, UX-DR13, UX-DR34, UX-DR37, UX-DR52, AD-10, AD-14

**Acceptance Criteria:**

**Given** a logged-in student with no study sets
**When** they open `/` (the home page replaces the start page)
**Then** they see the `<title>` «Hjem – AI Study Buddy», the `<h1>` «Hjem», the heading «Første steg: notatene dine», the body «Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet fra notatene det bygger på.» and the three steps «1 Legg til notater – PDF med tekst eller innlimt tekst · 2 Øv med kort eller quiz – Fem minutter holder · 3 Samle XP og bygg rekke – 10 XP per riktig quizsvar»
**And** the route file `src/app/page.tsx` renders the empty-state view from `src/modules/study_sets/`; the «Legg til notater» button is added in Story 2.1 (with its page) and the HUD in Story 3.4 (with progress), so this page has no dead link and shows no number the server did not send.

**Given** any logged-in page
**When** it renders
**Then** it uses a shared page shell in `src/components/ui/` with the UX-DR7 widths: phone 360–767 px one column with 20 px margins; tablet 768–1023 px one centred column of at most 640 px; desktop ≥ 1024 px content centred at 1200 px, inner pages one centred column of at most 640 px (flashcard and quiz pages narrow this to 600 px in Stories 3.1 and 3.2; home gets two columns in Story 3.5); main buttons stay in page flow, never fixed
**And** the shared app header from Story 1.4 gains, on desktop (≥ 1024 px), the 84 px top bar with logo and product name (links home) on the left, and the username (from `GET /api/me`, plain text, `muted`) and «Logg ut» (utility control with a 2 px `line` outline) on the right.

**Given** the backend
**When** an owned route is called
**Then** every repo function for owned data takes `owner_id` and filters on it, and someone else's record gives the same `404 not_found` as a missing one (AD-10).

**Given** an unknown address, or (in later stories) another student's study set
**When** a student opens it
**Then** a not-found page shows «Vi finner ikke denne siden.» / «Adressen finnes ikke, eller siden er ikke din.» with «Til hjem» (logged out: «Til innlogging», no HUD)
**And** a server error shows the crash fallback page «Noe gikk galt hos oss.» / «Det var ikke din feil. Prøv igjen, eller gå til hjem.» with «Prøv igjen» and «Til hjem»; both are client components that move focus to their `<h1>` in client code, and neither shows a code, trace or path.

**Given** the backend test suite
**When** later stories add owned routes
**Then** a reusable pytest fixture from this story gives two logged-in students (A and B) with their own clients, and its docstring says how to use it: for every owned route, B gets `404 not_found` for A's data
**And** this story's own two-student test shows each student's `GET /api/me` returns only their own username (FR-4).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers the two-student fixture; Vitest covers the empty-state text and the not-found page; an e2e test logs in, sees the empty state, opens an unknown address and goes home, and runs axe on home and the not-found page at 360 px and desktop width
**And** all tests pass without an API key or network.

**Given** home, not-found and crash pages
**When** they are used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), keyboard use works with a visible focus ring (NFR-9), and nothing scrolls sideways (NFR-8)
**And** reloads, back and non-existent addresses give a page with a way home, never a crash page (NFR-11).
*Built 2026-12-15 in Story 1.5: the empty state is `HomeView`/`EmptyState` in `src/modules/study_sets/`, wrapped by `LoggedInShell` in `src/app/page.tsx`. The shared header (`PageFrame` with `headerActions`) shows the username only at ≥ 1024 px, as on mockup 03 (no username on the phone). Not-found (`src/app/not-found.tsx`, title «Fant ikke siden – AI Study Buddy») and the crash fallback (`src/app/error.tsx` and the failed `/api/me` state in `LoggedInShell`, title «Noe gikk galt – AI Study Buddy») share `MessageView` in `src/components/ui/`. A lost connection on a logged-in page uses the same layout with the lost-connection text. `src/proxy.ts` now protects only the pages listed in `src/lib/routes.ts`, so a logged-out visitor reaches the not-found page (spine AD-11). The two-student fixture is `two_students` in `backend/tests/conftest.py`.*

## Epic 2: Turn notes into a study set (test mode)

A student uploads a PDF or pastes text and gets a named study set with checked items and references, made without AI. They can see it on the home page, open it and delete it. The README test user starts with a ready-made set. The shared checker sits behind the generator port so AI mode can plug in later, and the sample notes (NFR-4) are created here.

### Story 2.1: Paste text and get a study set in test mode

As a student,
I want to paste my notes and get a study set made without AI,
So that I get items, each with a quote from my notes, even when no AI key is set.

**Requirements:** FR-4, FR-6, FR-7, FR-8, FR-10, FR-12, FR-13, FR-14, FR-19, NFR-6, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR19, UX-DR20, UX-DR23, UX-DR28, UX-DR34, UX-DR40, UX-DR41, UX-DR42, UX-DR44, AD-3, AD-4, AD-6, AD-7, AD-9, AD-10, AD-13

**Acceptance Criteria:**

**Given** a migration for this story
**When** it runs
**Then** only these tables are added: `study_sets` (owned by `study_sets`: UUID `id`, `owner_id`, `name`, `lang` `nb`/`nn`/`en`, `cause` as the closed AD-9 enum `ai`/`no_key`/`ai_refused`/`timeout`/`no_usable_items`/`sample`, `seed`, `created_at`), `note_pages` (owned by `notes`: UUID `id`, `set_id`, `page_no` null for pasted text, `text`) and `items` (UUID `id`, `set_id`, `position`, `question`, `option_0`–`option_2`, `correct_index` 0–2, `quote`, `page_no`)
**And** there is no `item_count` column: the repo counts a set's `items`; deleting a study set cascades to its `note_pages` and `items`; all column types work on both Postgres and SQLite.

**Given** a logged-in student
**When** they open `/legg-til` (view in `src/modules/notes/`)
**Then** they see the «Hjem» back link, a name field with hint «Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten.», the select «Språk i notatene» (Bokmål default, Nynorsk, Engelsk), the text area «Notatene dine» (min-height 240 px, resizable, no live word counter) with the line «Maks 15 000 ord. Hele setninger gir best kort.», the privacy notice «Før du laster opp» above the button with the test-mode text «Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI.» (mode from `GET /api/mode`), and the primary button «Lag studiesett» (busy «Sjekker notatene …»)
**And** the notice component is introduced in `src/components/ui/` (used by notes and study_sets), and the home empty state now shows the primary button «Legg til notater» linking here.

**Given** the add-notes form
**When** the text is empty, has more than 15,000 words, or the name has more than 80 characters
**Then** the input checks in `notes.service` (called by `study_sets`) refuse it with their own code (`text_empty`, `text_too_long` with `params.n`, `name_too_long`), and the page shows, under the field, «Tekstfeltet er tomt.» / «Lim inn notatene dine først.», «Teksten har {n} ord. Grensen er 15 000 ord.» / «Del teksten opp og lag ett studiesett for hver del.», or «Navnet er for langt.» / «Bruk høyst 80 tegn.», each with «Ingenting er lagret.» on its own line, a `rose` border and a warning icon
**And** words are whitespace-separated tokens, and characters are Unicode code points after trimming; text of only spaces counts as empty
**And** focus moves to that field in client code, the message is linked with `aria-describedby`, the name and language are kept, and nothing is saved.

**Given** an empty name, or a name of only spaces
**When** the set is saved
**Then** the backend fills in the first five words of the text, cut to 80 characters, so a default name never gives `name_too_long` (FR-7).

**Given** the generator port in the `generation` slice
**When** a set is made in this story
**Then** `generation.service.make_items(pages, lang, seed)` uses `TestModeGenerator` behind `Generator.generate(pages, lang)` and returns `GenerationResult(items, cause="no_key", model, prompt_version)` without any network call; until Story 4.1 this happens even if a key is set
**And** the test-mode generator is simple in this story: it splits the text into sentences at `.`, `!` or `?` followed by a space; each sentence gives at most one item whose answer is one word of at least 4 letters that is not the first word, whose question is the sentence with every occurrence of that word blanked, whose two wrong options are other words from the same notes that are not in the sentence, and whose quote is the whole sentence; every choice comes from `seed = sha256(NFC text)`, so the same notes give the same set
**And** options are saved in the order test mode returns them; Story 2.2 replaces these rules with the full addendum §1.3 rules and the checker's seeded shuffle. Sets saved before Story 2.2 are dev data and are reset with `docker compose down -v`.

**Given** candidate items from test mode
**When** they are saved in this story
**Then** a minimal structural check keeps only items with exactly three options and exactly one marked correct, and at most 15 items, so this story works on its own before the full checker exists
**And** if no item is left, the backend refuses with `no_items` («Vi klarte ikke å lage noen kort fra disse notatene.» / «Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat.» / «Ingenting er lagret.») and saves nothing.

**Given** valid pasted notes
**When** the student presses «Lag studiesett»
**Then** `POST /api/study-sets` (synchronous in this story, answering `201 {id}`) saves the set with the chosen language, and `notes.service` inserts its one `note_pages` row inside the same transaction; the browser opens `/studiesett/{id}` (view in `src/modules/study_sets/`)
**And** that page has the `<title>` «{navn} – AI Study Buddy» and shows the set name as `<h1>`, item count and date, the generation label, the "fewer items" notice when fewer than 10 items were made, the notice «Slik sjekker du et kort · Hvert kort og spørsmål viser et sitat fra notatene dine, med sidetall når notatene er en PDF. Ser noe rart ut? Les sitatet. Notatene dine gjelder.» and the «Hjem» back link; `GET /api/study-sets/{id}` returns `SetDetail` with items in stored order.

**Given** the generation label
**When** a set made without a key is shown
**Then** it shows the outline badge with the document icon (`aria-hidden`), «Laget uten KI (testmodus).» and «Ingen KI-nøkkel er satt opp.», in calm styling that wraps at 360–390 px and is never shortened
**And** the label component lives in `src/components/ui/generation-label/`, and `src/components/ui/generation-label/labels.ts` is the single home of the cause → label map (all six AD-9 causes with the EXPERIENCE.md texts) and of the "fewer items" texts, because FR-14 also shows the label in flashcard rounds and quizzes (practice)
**And** the "fewer items" text is chosen by cause: `ai` gives «Vi laget {n} kort. KI-en kan lage opptil 15, men bare {n} besto kontrollen vår. Kontrollen sjekker blant annet at sitatet står i notatene.»; every other cause (`no_key`, `ai_refused`, `timeout`, `no_usable_items`, `sample`) gives «Vi laget {n} kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet.»

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers test mode being deterministic (same notes → same items, order and options) (FR-19); the minimal structural check and `no_items` (FR-10); a Bokmål, a Nynorsk and an English pasted text giving items in the notes' language, because they are sentences from the notes (FR-12); each validation error, including exactly 15,000 and 15,001 words and 80 and 81 characters (FR-6, FR-7); the empty and spaces-only name becoming the first five words, cut to 80 characters (FR-7); notes containing `<script>` shown as plain text (NFR-7); and the two-student fixture shows student B gets `404 not_found` for A's set (FR-4)
**And** Vitest covers the label per cause, the fewer-items text per cause and the test-mode privacy notice (FR-8, FR-14); an e2e test pastes notes, reaches the set page and runs axe on `/legg-til` and the set page; all tests pass without an API key or network.

**Given** the add-notes and study set pages
**When** they are used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), keyboard use works with a visible focus ring and labelled fields (NFR-9), and nothing scrolls sideways (NFR-8)
**And** double clicks are ignored while busy, and bad input, reloads and other students' addresses give a message or the not-found page, never a crash page (NFR-11).

### Story 2.2: Test-mode rules and the shared checker

As a student,
I want test-mode items built from good sentences, and every item checked against my notes before it is saved,
So that each quote can be found in my notes, no item is broken or repeated, and the options stay in the same order on every retake.

**Requirements:** FR-10, FR-11, FR-13, FR-17, FR-19, NFR-3, NFR-4, UX-DR41, AD-6, AD-7

**Acceptance Criteria:**

**Given** the test-mode generator from Story 2.1
**When** this story replaces its simple rules with FR-19 and the addendum §1.3 starting values
**Then** sentences are split per page and cope with abbreviations (f.eks., bl.a., e.g.), initials, decimals, dates and hyphenated line breaks; sentences shorter than about 8 or longer than about 30 words are skipped (relaxed if fewer than 10 remain, never past 40 words), and so are back-pointing sentences («Dette», «This»), links and reference lines; no sentence spans two pages
**And** the answer word is at least 4 characters (numbers excepted), never a stopword (one merged nb/nn/en list) and never the first word, chosen in the order numbers → capitalised words → words occurring 2–6 times, used at most once per set, with every occurrence blanked by a fixed-width blank
**And** the two wrong options are other words from the same notes, of the same kind (number/name/other), length within 3 characters and same letter case, preferably with the same ending (-en, -et, -ene, -er, -ing), and not in the sentence; a sentence without two such words gives no item
**And** sentences are spread round-robin across pages (FR-19 Should), ordering is deterministic (score, page, position; sort by code point), and every random choice comes from the set's seed.

**Given** the chosen values
**When** the code is read
**Then** each value is a named constant in the test-mode module with a docstring listing it, and the values are also listed in the session log (the PRD addendum keeps the starting values).

**Given** candidate items from any generator
**When** they reach the shared `checker` module in the `generation` slice (FR-17)
**Then** it removes items without exactly three different options (ignoring case and surrounding spaces) and exactly one correct, repeated questions, and quotes over 40 words or not found inside a single page after normalisation (addendum §1.2: Unicode form, case, spaces and line breaks, quotation marks, dashes and ligatures; no fuzzy matching); if a quote matches on several pages, the first of those pages is used
**And** it stores the matched original text as `quote`, keeps at most 15 items and shuffles options with `random.Random(f"{seed}:{p}")`; it sets `page_no` itself and never trusts a page number from a generator; pasted text counts as one page, so its items get `page_no` null (FR-11).

**Given** `generation.service.make_items(pages, lang, seed)`
**When** it gets candidates from any generator
**Then** every candidate passes the checker before `GenerationResult` is returned, replacing the minimal structural check from Story 2.1, so only checker output is saved and nothing is reshuffled after saving
**And** if no item passes, the backend gives the same `no_items` refusal as before and saves nothing.

**Given** the OQ-5 open decision and sample notes written for the project in `sample-notes/` (at least one text file each in Bokmål, Nynorsk and English, each with at least 800 words of running text, NFR-4)
**When** the FR-13 test runs in test mode over every qualifying sample notes file
**Then** each gives at least 10 items that pass the checker
**And** OQ-5 is closed in this story: if 800 words does not hold, FR-13 in the PRD and the «Minst 800 ord» copy are updated with the reason, and OQ-5 is marked decided in the PRD.

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers sentence-splitting edge cases (abbreviations, decimals, initials, dates, hyphenated line breaks); the answer-word and wrong-option rules; the round-robin spread over a three-page input (FR-19); the checker with broken candidates (wrong number of options, two correct, duplicate options, duplicate question, quote not in the notes, quote over 40 words, quote found on two pages → first page) and the seeded shuffle giving the same option order on every run (FR-17, FR-10, FR-11); quote normalisation cases (line breaks, quote styles, dashes, ligatures) keeping the original text as `quote`; and FR-13 over the sample files
**And** all tests pass without an API key or network.

### Story 2.3: Make the set in the background

As a student,
I want to see that my study set is being made and be free to leave,
So that a slow set never blocks me and a reload never makes a second set.

**Requirements:** FR-4, FR-15, NFR-8, NFR-9, NFR-10, NFR-11, NFR-12, UX-DR31, UX-DR34, UX-DR43, UX-DR55, UX-DR60, AD-5, AD-9

**Acceptance Criteria:**

**Given** a migration for this story
**When** it runs
**Then** `study_sets` gains `status` (`making` | `ready`) and `idempotency_key`, with `(owner_id, idempotency_key)` unique, and `cause` becomes nullable (null while the set is `making`); no table is added.

**Given** valid notes on add notes
**When** the student presses «Lag studiesett»
**Then** every check and a test-mode dry run (proving at least one item can be made) run before anything is saved, and errors still appear on add notes with nothing saved
**And** on success the set is created with `status = making` and its `note_pages` in one transaction, the response is `202 {id}`, and a FastAPI `BackgroundTasks` job (given only the set id, with its own DB session) calls `make_items`, saves the items and sets `status = ready` with its cause in one transaction.

**Given** the add-notes form
**When** the student submits it
**Then** the form makes one `Idempotency-Key` for that submission and keeps it in `sessionStorage` until the set is created, so a double click, a resubmit, or a reload followed by a new submit sends the same key; after success the key is removed
**And** the server returns the same `202 {id}` for a repeated key and makes no second set, also when two requests with the same key arrive at the same time (the request that loses the unique-key race returns the stored `202 {id}`, never `500`).

**Given** a set in `making`
**When** the student is on `/lager/{id}` (view in `src/modules/study_sets/`)
**Then** they see `<h1>` «Lager studiesettet», the set name (from `SetStatus.name`), the static fanned deck, the striped bar (slides for 5 s, then stands still; never moves with reduced motion), «Har ventet {m:ss}» counting each second (bar and counter hidden from screen readers), the test-mode text «Vi lager kort og quiz fra setninger i notatene.» (no max wait), the notice «Du kan gå fra siden. Studiesettet dukker opp på hjemsiden når det er klart.» and the «Gå til hjem» button
**And** the page polls `GET /api/study-sets/{id}/status`, which returns `SetStatus` (`id`, `name`, `status`, `ai_mode`), at an interval decided in this story and logged; when ready the study set page opens by itself with no "ready" announcement; after 2:00 the line «Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden.» is added and announced once in a polite live region; nothing is announced every second.

**Given** a set still in `making`
**When** it is requested anywhere
**Then** it is never listed or shown half-made, and its detail route answers `409 set_not_ready`, after which the frontend goes to `/lager/{id}`
**And** `src/lib/errors.ts` holds the EXPERIENCE.md `set_not_ready` text «Studiesettet er ikke klart ennå. Vent litt, eller gå til hjem.»

**Given** the student leaves or reloads during making
**When** the job finishes
**Then** the set is ready and opens from home or from `/lager/{id}`; reloading `/lager/{id}` shows the same wait or the ready set page, and another student's `/lager/{id}` gives not found.

**Given** sets still in `making` when the backend starts
**When** startup runs
**Then** each is finished in test mode with cause `no_key` if no key is set, otherwise `timeout`
**And** if a set row is gone when the job saves, the job saves nothing and does not crash.

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers `202` and a ready set after the job; the same key returning the same id; two concurrent requests with the same key giving one set and no `500`; `409 set_not_ready` while making; startup recovery with and without a key; a set removed mid-job saving nothing; and the two-student fixture on the status route (FR-15, FR-4)
**And** Vitest covers the key kept in `sessionStorage` and reused after a reload, the «Har ventet» format, the long-wait line appearing once (fake timer), and a reload of the making screen with a mocked `making` then `ready` status; an e2e test goes paste → making screen or set page → set page, and runs axe on the making screen with a mocked status; all tests pass without an API key or network.

**Given** the making screen
**When** it is used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), keyboard use works with a visible focus ring (NFR-9), nothing scrolls sideways (NFR-8), and other pages stay responsive while a set is made (NFR-10)
**And** reload and back never show a crash page (NFR-11).

### Story 2.4: Upload a PDF

As a student,
I want to upload my lecture notes as a PDF,
So that each item's reference shows the page it came from.

**Requirements:** FR-5, FR-7, FR-11, FR-13, FR-19, NFR-4, NFR-6, NFR-7, NFR-8, NFR-9, NFR-10, NFR-11, NFR-12, UX-DR21, UX-DR22, UX-DR40, AD-4

**Acceptance Criteria:**

**Given** the add-notes page
**When** it loads
**Then** it has a `<fieldset>` with legend «Hvordan vil du legge til notatene?» and two native radio segments «PDF» (default) and «Lim inn tekst», each at least 44 px tall, moved between with arrow keys
**And** switching keeps the name, the language and any pasted text; the privacy notice does not change; the name hint and limits line switch to «PDF: Tomt navn? Da bruker vi filnavnet.» and «PDF med tekst, maks 30 sider og 10 MB.»

**Given** the PDF tab
**When** the student chooses a file
**Then** the native file input (`accept=".pdf"`, styled as a 72 px field with a file icon) shows the file name and its size (for example «2,1 MB») and a «Bytt» utility button that reopens the file dialog
**And** no page count is shown in the browser; the server checks the page limit.

**Given** a PDF with selectable text
**When** it is submitted
**Then** the `notes` slice reads it in memory with pypdf 7.4.0 (exact pin), stores one `note_pages` row per page with `page_no` 1 for the first page of the file, and discards the file (no file is stored, NFR-6)
**And** an empty name becomes the file name without `.pdf`, cut to 80 characters.

**Given** a PDF over 10 MB (10,485,760 bytes) or over 30 pages
**When** it is submitted
**Then** the backend refuses it, even if the browser did not check, with `file_too_large` («Filen er for stor. Grensen er 10 MB.» / «Lagre PDF-en i mindre størrelse, eller del den opp.») or `too_many_pages` with `params.n` («PDF-en har {n} sider. Grensen er 30 sider.» / «Del notatene opp i flere filer og last opp én om gangen.»), each with «Ingenting er lagret.» under the picker, and nothing is saved
**And** a file sent through the Next.js rewrite on port 3000 reaches the backend's own check, so an 11 MB file gives `file_too_large`, never `pdf_damaged` or a crash (the rewrite's body limit is raised if needed).

**Given** items made from a PDF
**When** the checker runs
**Then** each quote must be found inside a single page, the checker sets `page_no` itself, and a quote that spans two pages removes the item (FR-11)
**And** lines that repeat on more than half the pages (when there are at least 3 pages) and lines that are only a page number (such as «3» or «Side 3 av 14») are removed before storing (FR-5 Should).

**Given** a short two-page sample PDF (`sample-notes/nb-kort.pdf`)
**When** it is made in test mode
**Then** it gives 1–9 items, and the set page shows the test-mode fewer-items notice with that number (FR-13).

**Given** the OQ-4 open decision
**When** this story starts
**Then** sample PDFs written for the project (at least one each in Bokmål, Nynorsk and English, NFR-4) are extracted with pypdf and checked for text order, hyphenated line breaks and headers/footers, and the result is logged in `.docs/testing/manual-test-log.md` (created here)
**And** OQ-4 is marked answered in the PRD; if extraction is not good enough, work stops and the user decides how to go on before the story continues.

**Given** a 30-page sample PDF
**When** it is made in test mode on a group member's laptop
**Then** the set is ready within 10 s, and the time is logged with the laptop model (NFR-10 Should).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers page numbers starting at 1, every quote found on its named page for the sample PDFs, header/footer and page-number-line removal, both limits with their codes (exactly 10,485,760 bytes accepted, one byte more refused), the file-name default cut to 80 characters, and the short sample PDF's item count (FR-5, FR-7, FR-11, FR-13); Vitest covers the tab switch keeping values and the fewer-items notice; an e2e test uploads a sample PDF and reaches the set page, sends an 11 MB file through port 3000 and sees the `file_too_large` text, and runs axe on the PDF tab
**And** all tests pass without an API key or network.

**Given** the add-notes page with tabs and picker
**When** it is used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), keyboard use works with a visible focus ring and labelled fields (NFR-9), and nothing scrolls sideways (NFR-8)
**And** double clicks and reloads never make two sets or show a crash page (NFR-11).

### Story 2.5: Clear errors for bad notes

As a student,
I want a clear message when my notes cannot be used,
So that I know what is wrong and what to do, and nothing half-made is saved.

**Requirements:** FR-9, FR-13, NFR-4, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR41, AD-4, AD-14

**Acceptance Criteria:**

**Given** a file or text that cannot be used
**When** the student presses «Lag studiesett»
**Then** each case gets its own backend code and its EXPERIENCE.md text, followed by «Ingenting er lagret.»: not a PDF (`not_pdf`: «Filen er ikke en PDF.» / «Velg en PDF-fil, eller lim inn teksten under «Lim inn tekst».»), scanned PDF (`pdf_no_text`: «Vi fant ingen tekst i PDF-en.» / «Den ser ut til å være skannet. Åpne notatene i Word eller Google Docs, lagre som PDF og last opp den filen.»), damaged PDF (`pdf_damaged`: «Vi klarte ikke å åpne PDF-en. Den kan være skadet.» / «Lagre notatene som PDF på nytt og last opp den nye filen.»), password-protected PDF (`pdf_encrypted`: «PDF-en er låst med passord.» / «Lagre en kopi uten passord og last opp den.») and no file chosen (`no_file`: «Du har ikke valgt en fil.» / «Velg en PDF-fil først.»)
**And** the earlier cases keep their codes and texts: `file_too_large`, `too_many_pages`, `text_empty`, `text_too_long`, `no_items`, `name_too_long`.

**Given** a file named `.pdf` and any PDF read problem
**When** `notes.service` checks it
**Then** a file that does not start with the PDF magic bytes (`%PDF-`) gives `not_pdf`; an encrypted PDF that does not open with an empty password gives `pdf_encrypted` (one that opens with an empty password is read normally); any other pypdf exception gives `pdf_damaged`
**And** the student never sees a crash page or technical text, and the backend never returns a path or trace (NFR-7).

**Given** input with more than one problem
**When** it is checked
**Then** the checks run in this order and only the first failing one is returned: name length; file chosen or text present; file size; PDF type; encryption; page count; text content; word limit; test-mode dry run.

**Given** any of these errors
**When** the response arrives
**Then** no `study_sets` or `note_pages` row exists afterwards
**And** the message appears only on add notes, never later, under the PDF picker, text area or name field, with a `rose` border and warning icon; focus moves to that field in client code, the message is linked with `aria-describedby`, and the name, language and tab are kept.

**Given** the `sample-notes/` folder
**When** the problem files are added
**Then** there is at least one scanned PDF, one password-protected PDF, one damaged PDF and one too-short notes file, plus a non-PDF file, each with its expected error code stored next to it (NFR-4).

**Given** this story's tests
**When** the one test command runs
**Then** pytest has one test per FR-9 case, each named with FR-9, plus a test that runs every problem file and checks its expected code and that nothing was saved, and a test of the check order with two problems at once; Vitest checks every code renders its text under the right field; an e2e test shows one error state and runs axe on it
**And** all tests pass without an API key or network.

**Given** an error state on add notes
**When** it is used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), the error is tied to its field and focus is visible (NFR-9), and nothing scrolls sideways (NFR-8)
**And** resubmitting after an error or double clicking never shows a crash page (NFR-11).

### Story 2.6: Study sets on the home page, and deleting them

As a student,
I want to see my study sets on the home page and delete the ones I no longer need,
So that I can find my sets quickly and stay in control of my notes.

**Requirements:** FR-4, FR-14, FR-28, FR-29, NFR-6, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR8, UX-DR9, UX-DR14, UX-DR16, UX-DR29, UX-DR38, UX-DR45, AD-3, AD-5, AD-10

**Acceptance Criteria:**

**Given** a student with ready study sets
**When** home loads
**Then** `GET /api/study-sets` returns that student's ready sets as `SetSummary` (`id`, `name`, `created_at`, `item_count`, `cause`), newest first, and sets still in `making` are not listed (no placeholder row)
**And** each set is shown as a study set card (view in `src/modules/study_sets/`, put on the page by the home route): name (links to the set page), meta such as «15 kort · 9. des» with the date in Europe/Oslo, and the generation label (reused from `components/ui/`); stacked on phone, a wide row on desktop with the name and date on one line and room on the right for two 130 × 48 px buttons.

**Given** the filled home page
**When** it renders
**Then** it shows «Legg til» (small utility control, phone) or «Legg til notater» (primary, top right, desktop) and «Logg ut»; on desktop the list heading «Studiesettene dine · {n} studiesett. Nyeste først.» and, under the list, the static how-to-check strip «Hvert kort viser et sitat fra notatene dine, med sidetall når notatene er en PDF. · Laget av KI? Sjekk sitatet før du stoler på svaret.»
**And** with no sets the empty state from Story 1.5 shows; the «Kort» and «Quiz» buttons on each card are added in Stories 3.1 and 3.2.

**Given** the study set page
**When** the student presses the quiet button «Slett studiesett»
**Then** a native `<dialog>` opens with `showModal()` (the dialog, the secondary button and the danger button are introduced as shared components in `components/ui/`): «Slette studiesettet?» / ««{navn}», notatene og de {n} kortene blir slettet for godt.» / an inner box «Du beholder XP og rekken.» / [Avbryt] [Slett]
**And** the dialog is at most 440 px wide on desktop and 16 px from the screen edges on phone, has `aria-labelledby` pointing to its title and `aria-describedby` to its body, and never opens on top of another dialog
**And** focus starts on «Avbryt»; Esc or «Avbryt» closes it with no change and focus returns to «Slett studiesett»; «Slett» goes busy and acts once. (The XP and streak numbers in the inner box are added in Story 3.5.)

**Given** the student confirms
**When** `DELETE /api/study-sets/{id}` runs
**Then** it answers `204`; the set, its `note_pages` (the notes text) and its `items` are removed from the database, and the browser goes home without the set, with the notice ««{navn}» er slettet.» at the top of the list receiving focus (`tabindex="-1"`)
**And** the name reaches home without a server call (kept in `sessionStorage` and read once), shown as plain text
**And** a set in `making` answers `409 set_not_ready`, another student's set answers `404 not_found`, and a second delete of the same set gives not found, never a crash.

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers list order, `making` sets not listed, delete removing the set, notes text and items (FR-29), and the two-student fixture on list and delete (FR-4); Vitest covers the card's meta line (including a set made at 00:30 Oslo time showing that Oslo date) and the dialog's focus start and return; an e2e test deletes a set and runs axe on filled home and the open dialog
**And** all tests pass without an API key or network.

**Given** home and the delete dialog
**When** they are used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), keyboard use works with a visible focus ring and the dialog keeps focus inside (NFR-9), and nothing scrolls sideways (NFR-8)
**And** a double click on «Slett» or a reload never shows a crash page (NFR-11).

### Story 2.7: Test user with a ready-made set

As an examiner,
I want a test user that already has a study set,
So that I can try the site right after setup without making anything first.

**Requirements:** FR-3, FR-14, FR-19, NFR-1, NFR-2, NFR-3, NFR-4, AD-9, AD-15

**Acceptance Criteria:**

**Given** the backend starts (`alembic upgrade head` → `python -m app.seed` → `uvicorn`)
**When** the seed runs on an empty database
**Then** it creates the test user `testbruker` with the made-up password `testpassord` (both given in the README), and one study set made by test mode from `sample-notes/notat-nb.pdf` (the file made in Story 2.4; no `nb-eksempel.pdf` was ever made), saved through the same save path as the generation job, with cause `sample`.

**Given** the seed has already run
**When** the site is started again
**Then** no second test user and no second sample set are created
**And** after `docker compose down -v` and a new start, both exist again.

**Given** the test user logs in
**When** home and the sample set page load
**Then** the sample set shows the label «Laget uten KI – eksempelnotater.» with no second line.

**Given** every sample notes file (text and PDF, Bokmål, Nynorsk and English)
**When** the golden-file test runs
**Then** each file is made in test mode and compared exactly with its saved expected output in `backend/tests/golden/` (items, order, options and pages, so the round-robin spread is fixed too), so test mode becomes the acceptance test of FR-19
**And** a person reads the golden files once before they are committed, and logs it in `.docs/testing/manual-test-log.md`.

**Given** every saved item made from the sample notes
**When** the quote test runs
**Then** every quote is found on the page it names (SM-4).

**Given** the README
**When** a newcomer reads it
**Then** it gives the test user's username and password, says the password is made up, and says the sample notes were written for the project and that only own or made-up notes should be used.

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers seed idempotency, the `sample` cause, the golden files and quote-on-page over all sample notes (FR-3, FR-19, NFR-4); an e2e test logs in as the test user and sees the sample set on home
**And** all tests pass without an API key or network.

## Epic 3: Study with flashcards and quizzes, and earn XP and streaks

A student runs a flashcard round and takes a quiz on a set, sees right or wrong with the reference, gets a score and XP, and keeps a daily streak shown on the home page. The server computes score, XP and streak. After this epic the examiner can complete a quiz without a key (NFR-1 in full).

### Story 3.1: Flashcard round

As a student,
I want to go through my flashcards one at a time and see the answer with its quote,
So that I can practise and keep today counting for my streak.

**Requirements:** FR-4, FR-12, FR-14, FR-21, FR-22, FR-26, FR-29, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR7, UX-DR10, UX-DR24, UX-DR25, UX-DR27, UX-DR30, UX-DR34, UX-DR46, UX-DR47, UX-DR50, UX-DR51, UX-DR62, AD-2, AD-12

**Acceptance Criteria:**

**Given** a migration for this story
**When** it runs
**Then** only the `completions` table is added (owned by `practice`): `attempt_id` (unique), `owner_id`, `kind` (`quiz` | `round`), `correct`, `total`, `xp`, `completed_at` (UTC), `oslo_day` (from `core.clock.oslo_today()`) and a nullable `set_id` with `ON DELETE SET NULL`.

**Given** a ready study set
**When** the student opens it
**Then** the set page shows the action tile «Start kortrunde» (secondary, meta «{n} kort · teller for rekken»), and each home card gets the secondary «Kort» button with the accessible name «Kort: {navn}»
**And** both open `/studiesett/{id}/kort`, which starts the round at once.

**Given** a round in progress
**When** a card is shown
**Then** the page (view in `src/modules/practice/`, `<title>` «{navn} – AI Study Buddy», one centred column of at most 600 px) has the close ✕ («Avslutt runden»), «Kort {i} av {n}», the level track (`aria-hidden`), the generation label (reused) and the flashcard in set order; the front is one native `<button>` named by the question, described by the progress and «Snu kortet», with the hint «Snu kortet · Trykk på kortet · Neste kommer når du har sett svaret.» («Trykk på kortet eller [Space]» on hover devices)
**And** tap, click, Enter or Space turns it one way (300 ms flip, instant with reduced motion); the back shows the question small, the answer and the evidence card («Sitat fra notatene dine», stamp «side {n}» left out for pasted text, the quote in «» as plain text, «Stemmer ikke svaret? Notatene dine gjelder.»); question, answer and quote carry the set's `lang` (`nb`/`nn`/`en`).

**Given** a card's back is shown
**When** the student goes on
**Then** «Neste kort» (on the last card «Fullfør runden») is in the DOM only after the turn and ignores a second press until the next card shows
**And** focus goes to the front button on a new card and to the answer text after the turn, and Tab reaches «Neste kort».

**Given** the back of every card has been shown
**When** the student presses «Fullfør runden»
**Then** the frontend sends one `POST /api/study-sets/{id}/completions` with `{attempt_id, kind: "round"}`, using the `attempt_id` it created at round start; the server stores one `round` completion with 0 XP and today's `oslo_day`, which makes today a counting day
**And** it returns `CompletionResult` with `kind` `round`, `correct` 0, `total` = the number of cards, `xp_earned` 0 and `first_today` (true when this is the student's first counting completion of the Oslo day); there is no progress object, and practice never calls progress
**And** a repeat `POST` with the same `attempt_id`, including a race on the unique key, returns the stored result and stores nothing new.

**Given** the round is completed
**When** the end screen shows
**Then** it has `<h1>` «Runden er ferdig!» (focus moved to it), the full level track, the checkpoint reached, the note «Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene.», static confetti (`aria-hidden`) and «Til hjem», with no generation label and no HUD pods
**And** the URL becomes `?fullfort=1`, and reloading it opens the study set page with no new completion; the streak number, «+1» badge and streak line are added in Story 3.4, and «Ta quizen» in Story 3.2.

**Given** a round before the end
**When** the student presses ✕
**Then** the leave dialog (reusing the shared dialog) shows «Avslutte runden?» / «Ingenting blir lagret. Neste gang starter du på kort 1.» / [Fortsett] [Avslutt] with focus on «Fortsett»; «Avslutt» leaves and saves nothing; Esc with no dialog open does nothing.

**Given** a round before the end
**When** the student reloads or presses the browser back button
**Then** no dialog opens (UX-DR51): the round is simply left, nothing is saved, the next load starts at card 1, and no crash page shows.

**Given** the completion `POST` fails to reach the server
**When** the student presses «Fullfør runden»
**Then** the lost-connection message «Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.» appears under the button with «Prøv igjen» (`role="alert"` in a container already in the page, focus to «Prøv igjen»), and the card stays on screen
**And** «Prøv igjen» resends the same `attempt_id`, so a retry never counts twice.

**Given** a set still in `making`, another student's set, or a deleted set
**When** its round address is opened or a completion is sent
**Then** a `making` set redirects to `/lager/{id}` and the others give not found (`404 not_found`)
**And** deleting a set after a completed round keeps the completion (`set_id` becomes null), so that day still counts (FR-29).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers the completion with `oslo_day` from `fake_clock`, idempotency by `attempt_id`, 0 XP with `correct` 0 and `total` = number of cards, `first_today` (true for the first completion of the day, false for the second, true again the next day), the two-student fixture on the completion route, and the kept completion after a delete (FR-22, FR-26, FR-29, FR-4)
**And** Vitest covers «Neste kort» absent before the turn, the focus moves, the `lang` attribute on question, answer and quote, and the lost-connection retry with the same `attempt_id`; an e2e test completes a round by keyboard and runs axe on the round, the leave dialog and the end screen; all tests pass without an API key or network.

**Given** the round and end screens
**When** they are used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål except item text in the set's language (NFR-12), keyboard use works with a visible focus ring offset 12 px on the card front (NFR-9), and nothing scrolls sideways (NFR-8)
**And** double clicks, reload and back never show a crash page (NFR-11).

> Implementation notes (Story 3.1 build): the set name, card number and hint on the front sit in an aria-hidden layer over the front button so its name matches its visible text (axe `label-content-name-mismatch`); the turn is an entrance animation of the back; «Avslutt» leaves to the set page. See `.docs/implementation-artifacts/deferred-work.md`, «Decided in Story 3.1 build».

### Story 3.2: Take a quiz

As a student,
I want to answer quiz questions and see right or wrong with the correct answer and the quote,
So that I learn from my mistakes straight away.

**Requirements:** FR-4, FR-12, FR-14, FR-20, FR-23, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR7, UX-DR10, UX-DR24, UX-DR26, UX-DR34, UX-DR48, UX-DR50, UX-DR51, UX-DR60, UX-DR62, AD-2, AD-7, AD-12

**Acceptance Criteria:**

**Given** a ready study set
**When** the student wants a quiz
**Then** the set page shows the action tile «Start quiz» (primary, meta «{n} spørsmål · 10 XP per riktig svar»), each home card gets the primary «Quiz» button with the accessible name «Quiz: {navn}», and the flashcard end screen gets «Ta quizen» (primary)
**And** all open `/studiesett/{id}/quiz`, which starts at question 1.

**Given** a quiz in progress
**When** a question is shown
**Then** the page (view in `src/modules/practice/`, `<title>` «{navn} – AI Study Buddy», one centred column of at most 600 px) has the close ✕, «Spørsmål {i} av {n}», the level track, the generation label (reused), the question as `<h2 tabindex="-1">` starting with a visually hidden «Spørsmål {i} av {n}:» (focus moves there on each new question), the hint «Velg ett svar. Du kan ikke endre det etterpå.» and three options in the stored order in a `role="group"` labelled by the question, with `aria-hidden` letter chips A–C
**And** the question, the three options, the answer and the quote carry the set's `lang` (`nb`/`nn`/`en`) (FR-12, WCAG 3.1.2)
**And** every question in the set comes once, in set order, and the frontend never reshuffles items or options (AD-2, AD-7).

**Given** the level track on the quiz
**When** questions are answered
**Then** each answered node becomes 18 px with a `mint` check (right) or a `rose` X (wrong), the current node is the `coin` ring, and the track stays `aria-hidden` while «Spørsmål {i} av {n}» carries the meaning.

**Given** the student picks an option
**When** the feedback shows (instant, from the `correct_index` in the set payload)
**Then** a wrong pick shows «Feil – ditt svar» with an X, the correct option shows «Riktig svar» with a check, a right pick shows «Riktig – ditt svar», so right and wrong are never shown by colour alone; the evidence card (reused) shows the reference; one polite live region says «Riktig.» or «Feil. Riktig svar er: {svar}.»
**And** all three options lock with `aria-disabled="true"` (not removed), later presses do nothing, focus stays on the picked option, and «Neste spørsmål» appears (last question: «Se resultatet»; in this story it returns to the study set page, and Story 3.3 adds the result).

**Given** a quiz before the last question
**When** the student presses ✕
**Then** the leave dialog (reused) reads «Avslutte runden?» / «Ingenting blir lagret. Neste gang starter du på spørsmål 1, og du får ingen XP for denne runden.» / [Fortsett] [Avslutt], with focus on «Fortsett»
**And** «Avslutt» saves nothing (no XP, no counting day), and the next quiz starts at question 1.

**Given** a quiz before the last question
**When** the student reloads or presses the browser back button
**Then** no dialog opens (UX-DR51): the quiz is simply left, nothing is saved, the next load starts at question 1, and no crash page shows.

**Given** a set in `making` or another student's set
**When** its quiz address is opened
**Then** the `making` set redirects to `/lager/{id}` and the other gives not found.

**Given** this story's tests
**When** the one test command runs
**Then** Vitest covers each option state, the answered track nodes, the lock after the first pick, the live-region text and the `lang` attribute on question and options; a test runs a set through the flashcard and quiz views and shows that the same components render and only the generation label text differs between causes (FR-20 groundwork; the fake-AI set is added in Story 4.1); an e2e test answers every question by keyboard and runs axe on the question and answered states
**And** all tests pass without an API key or network.

**Given** the quiz screen
**When** it is used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål except item text (NFR-12), options are at least 64 px tall with a focus ring outside the shadow (NFR-9), and nothing scrolls sideways (NFR-8)
**And** double clicks on an option or «Neste spørsmål», reload and back never show a crash page (NFR-11).

> Implementation notes (Story 3.2 build): frontend only; the quiz header has no XP pod and the completion route is untouched (the quiz POST, scoring and the XP-cap rule come in Story 3.3); a shared `PracticeLoader` serves both practice pages; on the flashcard end screen «Til hjem» became the secondary button next to the primary «Ta quizen». See `.docs/implementation-artifacts/deferred-work.md`, «Decided in Story 3.2 build».

### Story 3.3: Quiz result and XP

As a student,
I want to see my score and the XP I earned when I finish a quiz,
So that I feel progress and want to come back.

**Requirements:** FR-4, FR-24, FR-25, FR-29, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR30, UX-DR32, UX-DR49, UX-DR56, UX-DR57, AD-2, AD-12

**Acceptance Criteria:**

**Given** the student has answered the last question
**When** they press «Se resultatet»
**Then** the frontend sends one `POST /api/study-sets/{id}/completions` with `{attempt_id, kind: "quiz", answers: [{item_id, picked_index}]}`, one answer per item; the server scores it against the stored `correct_index`, sets XP = 10 × correct, stores a `quiz` completion with today's `oslo_day`, and returns `CompletionResult` (`kind`, `correct`, `total`, `xp_earned`, `first_today`)
**And** no score or XP sent by the browser is accepted (NFR-7), and a repeat `POST` with the same `attempt_id` returns the stored result with no extra XP.

**Given** a quiz `POST` with a missing, extra or unknown `item_id`, or a `picked_index` outside 0–2
**When** the server checks it
**Then** it answers `400 answers_mismatch` and stores nothing
**And** the quiz page shows the EXPERIENCE.md text from `src/lib/errors.ts`: «Vi fikk ikke med alle svarene dine. Ta quizen på nytt fra spørsmål 1.» with «Ta quizen igjen».

**Given** the completion `POST` fails to reach the server
**When** the student presses «Se resultatet»
**Then** the answers stay in the page, the lost-connection message «Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.» appears under «Se resultatet» with «Prøv igjen» (`role="alert"`, focus to «Prøv igjen»)
**And** «Prøv igjen» resends the same `attempt_id` and answers, so XP is never given twice.

**Given** completions exist
**When** total XP is needed
**Then** a new `progress` slice serves `GET /api/progress` with `total_xp` as the sum over all completed quizzes, never a stored counter (FR-25); the other `Progress` fields are added in Story 3.4
**And** the end screen calls `GET /api/progress` after the completion `POST` succeeds, for the new total (practice does not call progress, AD-12).

**Given** a completed quiz
**When** the end screen shows
**Then** it has `<h1>` «Quiz fullført!» (focus moved to it), the score «{correct} av {total}», the recap level track, the reward tile «+{xp} XP» with «{n} riktige × 10 XP · totalt {total} XP», the checkpoint reached, «Til hjem» and «Ta quizen igjen»; every number comes from the server responses; no generation label, no pods
**And** confetti falls once (900 ms) and the tile pops 90% → 100% (250 ms), with static confetti and no pop under reduced motion; 0 correct shows the same screen with «+0 XP».

**Given** the end screen
**When** the student presses «Ta quizen igjen»
**Then** a retake starts a new attempt at question 1 and its correct answers give XP again (FR-24)
**And** reloading the `?fullfort=1` URL instead opens the study set page and gives no XP again (NFR-11).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers server scoring, XP = 10 × correct, 0 for wrong, retake adding XP, idempotency, `answers_mismatch` (missing, extra, unknown item and out-of-range index), total XP as a sum, the two-student fixture on the completion route and `/api/progress`, and total XP unchanged after deleting a set (FR-24, FR-25, FR-29, FR-4); Vitest checks the end screen shows only numbers from the responses and the lost-connection retry keeps the answers; an e2e test finishes a quiz and runs axe on the end screen
**And** all tests pass without an API key or network.

**Given** the quiz end screen
**When** it is used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), focus and keyboard use work (NFR-9), and nothing scrolls sideways (NFR-8)
**And** a double click on «Se resultatet» never gives XP twice or a crash page (NFR-11).

### Story 3.4: Streak and counting days

As a student,
I want to see my XP, my streak and whether today already counts,
So that I know what to do today to keep the streak going.

**Requirements:** FR-4, FR-22, FR-24, FR-26, FR-27, FR-28, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR11, UX-DR32, UX-DR37, UX-DR56, UX-DR57, AD-2, AD-12, AD-15

**Acceptance Criteria:**

**Given** completions are stored
**When** `GET /api/progress` is called
**Then** it returns the full `Progress` (`total_xp`, `streak`, `today_counted`, `last_7_days[{day, counted}]`), all derived from `completions` in the `progress` slice (which reads them through `practice.service`), never stored as counters
**And** a day counts when at least one quiz or round was completed that Europe/Oslo calendar day (including summer time), on the day it was completed, not started (FR-26).

**Given** the FR-27 streak rule
**When** the streak tests run with `fake_clock` in Oslo time
**Then** all six PRD cases pass: Mon, Tue @ Tue 21:00 → 2; Mon, Tue @ Wed 08:00 → 2; Mon, Tue @ Thu 08:00 → 0; Mon, Tue, Thu @ Thu 21:00 → 1; Mon with two quizzes @ Mon 22:00 → 1; quiz completed Mon 23:59 @ Tue 00:01 → 1
**And** tests also cover completions just before and after midnight on the days summer time starts and ends.

**Given** a logged-in student on a phone or tablet (below 1024 px)
**When** home loads
**Then** the HUD panel (view in `src/modules/progress/`, put on the page by the home route) shows coin + total XP, flame + «dager på rad» (outline flame in `faint` at 0) and the checkpoint flag with one status line: «Dagens sjekkpunkt: nådd · I dag teller for rekken.», «Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde i dag gir {n+1} på rad.» or «Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde starter en ny rekke.»
**And** the line «Lag ditt første studiesett for å starte.» shows only when the student has no study sets and no completions; a student who deleted their last set keeps their XP and streak numbers and normal status line in the HUD above the empty state (FR-29)
**And** the HUD is display only, all numbers come from `Progress` on page load, and one visually hidden sentence «{xp} XP. {streak} dager på rad. Dagens sjekkpunkt er nådd / ikke nådd.» replaces the `aria-hidden` numbers and icons (not a live region).

**Given** a completed round or quiz
**When** its end screen shows
**Then** after the completion `POST` succeeds the end screen calls `GET /api/progress` and shows the streak from it, and «Kom tilbake i morgen for dag {n+1}.»
**And** the `flame` «+1» badge shows only when `CompletionResult.first_today` is true; on the quiz end screen it pops 150 ms after the XP tile, on the round end screen (no XP tile) it pops on its own, and it is static under reduced motion
**And** `{n+1}` here and in the HUD is display arithmetic on the streak the server sent; the frontend never works out a streak or counting day itself (AD-2).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers counting days, all six streak cases, DST days, `last_7_days`, `today_counted` and the two-student fixture on `/api/progress` (FR-26, FR-27, FR-28, FR-4); Vitest covers each HUD status line, the hidden sentence, the empty-home line only with no sets and no completions, and the «+1» badge shown only when `first_today` is true; an e2e test sees the streak rise on home after a round, deletes the last set after a quiz and still sees the XP, and runs axe on home at phone width
**And** all tests pass without an API key or network.

**Given** home and end screens
**When** they are used on a 360 px phone and on desktop, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), numbers use tabular figures and contrast rules hold (NFR-9), and nothing scrolls sideways (NFR-8)
**And** reloading home or an end screen never changes the numbers or shows a crash page (NFR-11).

### Story 3.5: Desktop home and progress details

As a student on a laptop,
I want my progress beside my study sets, the last seven days at a glance, and my XP and streak on every inner page,
So that I always see where I stand without going back to home.

**Requirements:** FR-4, FR-28, FR-29, NFR-8, NFR-9, NFR-11, NFR-12, UX-DR7, UX-DR12, UX-DR15, UX-DR39, UX-DR45, AD-2

**Acceptance Criteria:**

**Given** home on desktop (≥ 1024 px)
**When** it loads
**Then** it has two columns inside the 1200 px content: `<aside aria-label="Din fremgang">` (360 px) with the desktop numbers and «XP totalt. 10 XP per riktig quizsvar.», a 48 px gap, and the 792 px study set list on the right
**And** when today is not reached and the streak is above 0, the aside shows the desktop copy «Dagens sjekkpunkt · Ikke nådd ennå · Fullfør én quiz eller én kortrunde i dag, så går rekken opp til {n+1}. · Dager regnes i norsk tid. Rekken går ned til 0 hvis en hel dag går uten øving.» («Ikke nådd ennå» in `coin`); for reached, streak 0 and the empty home it reuses the phone HUD lines from Story 3.4, so no new copy is needed.

**Given** the flame strip (FR-28 Should)
**When** desktop home loads
**Then** it shows seven circles ending today with the day labels and the caption «Siste sju dager. Flamme = dagen teller.», with the states counting day, non-counting day, today not yet counted and today counted, from `Progress.last_7_days`
**And** it is one `role="img"` with a text alternative such as «Siste sju dager: tirsdag telte, onsdag telte ikke, … i dag ikke ennå.» (inner circles `aria-hidden`), and it is never shown on phone, tablet or other pages.

**Given** the inner pages
**When** they render
**Then** HUD pods (XP, streak, checkpoint) show at the top right of add notes, making and the study set page; a round shows only the streak pod and a quiz only the XP pod, frozen at the start; end screens and logged-out pages show none
**And** the pods are a shared component in `src/components/ui/`, used by the notes, study_sets and practice views, with numbers from `GET /api/progress` and the same hidden screen-reader sentence rule.

**Given** the delete dialog from Story 2.6
**When** it opens
**Then** the inner box reads «Du beholder XP og rekken. {xp} XP og {streak} dager på rad endres ikke.» with numbers from `GET /api/progress`
**And** a test deletes a set after a quiz and a round and shows that total XP, counting days and streak do not change (FR-29).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers the delete test above and the two-student fixture on `/api/progress` (FR-29, FR-4); Vitest covers each flame-strip state and its text alternative, the desktop copy per state, and which pods show on which page; an e2e test runs axe on desktop home and on the add-notes page with pods
**And** all tests pass without an API key or network.

**Given** desktop home and the pods
**When** they are used at 1024 px and wider, and the pods also on a 360 px phone, by touch, mouse and keyboard
**Then** all text is Bokmål (NFR-12), numbers use tabular figures and contrast rules hold (NFR-9), and nothing scrolls sideways at 200% zoom (NFR-8)
**And** reloading never changes the numbers or shows a crash page (NFR-11).

### Story 3.6: The examiner path works from start to finish

As an examiner,
I want to follow only the README, log in as the test user and complete a quiz,
So that I can assess the site without an AI key, a paid account or help.

**Requirements:** NFR-1, NFR-2, NFR-8, NFR-9, NFR-10, NFR-11, NFR-12, UX-DR58, UX-DR63, UX-DR65, AD-15

**Acceptance Criteria:**

**Given** the e2e tier (Playwright + axe in the official Playwright image, separate compose project, empty key)
**When** it runs
**Then** it has end-to-end tests for UJ-1 (add sample notes → making → study set → flashcard round), UJ-2 (quiz to result, streak on home) and UJ-3 (log in as the test user and complete a quiz), each named with its journey and requirement IDs
**And** axe with the tags `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa` reports 0 violations on every screen, including dialogs, error states, end screens and the not-found page; what axe cannot check is covered by the manual keyboard test below (UX-DR65).

**Given** the repo at a fresh clone
**When** a group member or classmate who has not worked on the setup follows only the README on a clean machine (SM-2)
**Then** they start the site, log in as the test user and complete a quiz within 15 minutes including the first build, with no key and no help
**And** the walk-through is logged in `.docs/testing/manual-test-log.md` with date and result, and every unclear or failing README step is fixed in this story.

**Given** the README
**When** it is checked against NFR-1 and NFR-2
**Then** it has every NFR-1 item that does not need AI mode: what the site does, prerequisites with versions, exact commands for setup, start and tests, `docker compose logs`, `docker compose down -v`, the LAN IP for phones, the test-user login, a small screenshot of a test-mode set, the folder structure, and links to `.docs/`, `.logs/` and the manual test log
**And** it has a "Not built" list naming every Should and Could item not built, each with a reason (for example FR-5, FR-19 and FR-28 Should parts if dropped, the NFR-8 Should browsers not checked, NFR-10 if missed); README images and sample files are kept small (NFR-2)
**And** after the first pull and build the site and tests work offline in test mode.

**Given** the Should items that have no automated test
**When** they are spot-checked by hand
**Then** the site is opened once in current Chrome, Safari, Firefox and Edge, on desktop and phone where available (NFR-8 Should), and home, the study set page and a quiz answer are timed with the browser's developer tools against 1 s (NFR-10)
**And** each result is logged in the manual test log, and anything that fails or was not checked goes into the README "Not built" list.

**Given** UJ-1, UJ-2 and UJ-3
**When** a manual keyboard test is done (Tab, Shift+Tab, Enter, Space, Esc only) and UJ-1 and the UJ-2 quiz are done on a 360 px phone browser on the same Wi-Fi (SM-5)
**Then** every step works with a visible 3 px focus ring, tab order follows reading order, touch targets are at least 44 × 44 px, and pages work at 200% zoom and at 320 CSS px with no sideways scrolling
**And** each check is logged in the manual test log with ID, date and result.

**Given** the NFR-11 cases (double clicks, reload or back during a quiz or round, empty forms, very long names, non-existent addresses)
**When** each is tried, by e2e test or by hand
**Then** each gives a message and a way home, never a crash page, and the results are logged.

**Given** the submission candidate
**When** the one test command and the e2e tier run
**Then** all pytest, Vitest and e2e tests pass without an API key or network.

## Epic 4: AI mode with OpenRouter and fallback

With an API key in `.env`, study sets are made by an OpenRouter model, pass the same checker, and fall back to test mode with a clear label if anything fails. A fake AI provider with recorded responses means tests never need a key. The epic ends with one check of the chosen model and a manual review of AI items, within a $5 budget for the whole project.

### Story 4.1: Make study sets with AI through the same checker

As a student,
I want my study sets made by an AI model when a key is set up,
So that I get better questions than test mode, still checked against my notes.

**Requirements:** FR-8, FR-12, FR-13, FR-14, FR-16, FR-17, FR-20, NFR-2, NFR-3, NFR-6, NFR-7, NFR-12, UX-DR23, UX-DR42, UX-DR43, UX-DR44, UX-DR54, AD-6, AD-8, AD-9, AD-13, AD-15

**Acceptance Criteria:**

**Given** the OQ-2 decision (2026-12-14: `openai/gpt-6-luna`, at most $5 OpenRouter spend for the whole project)
**When** this story starts
**Then** `.env.example` sets `OPENROUTER_MODEL=openai/gpt-6-luna`; if OpenRouter does not offer that model with a zero-data-retention endpoint and structured output, the cheapest shortlist model that does (`deepseek/deepseek-v4.1-flash`, `google/gemma-4-31b-it`) is used instead and the reason is logged in the session log
**And** the README tells the user to set a credit limit of $5 on the key, so the project stays under its $5 cap (changed 2026-12-16 from 50 NOK / about USD 4); recording the fixtures uses one real call per sample file (Bokmål, Nynorsk, English), and the model stays only a setting (FR-16).

**Given** `OPENROUTER_API_KEY` is set in `.env`
**When** a study set is made
**Then** `generation` uses `OpenRouterGenerator` behind the same port: a thin sync `httpx.Client` that sends only the notes text and the output language (never the file or username), and, as code constants, `response_format` `json_schema` with `strict: true`, `provider.require_parameters: true`, `provider.zdr: true`, `provider.data_collection: "deny"`, reasoning low or off and `max_tokens: 8000`
**And** only this adapter reads the key; it is never logged, returned or sent to the browser, and from this story `GET /api/mode` returns `{"ai_mode": true}` when a key is set.

**Change note (Story 4.1, 2026-12-16):** the answer format is `{items: [{question, correct_answer, wrong_options[2], quote}]}`; the adapter puts the correct answer first and the checker shuffles. An item with the wrong number of wrong options is skipped alone, so one bad item does not cost the others. The checker does not require that the correct answer occurs in the quote: AI answers are often a rephrased fact, and the quote only has to stand in the notes (FR-11). Page markers (`=== Page N ===`) are sent for PDFs so a quote stays on one page. The dry run on add notes uses test mode only, so it never makes a paid call.

**Given** the prompt
**When** the adapter builds a request
**Then** it uses `modules/generation/prompts/v1.md`, which asks for up to 15 items (question, correct answer, two wrong options, quote of at most 40 words, no page numbers) and includes the FR-10 item-writing rules, with the set's language (`nb`, `nn`, `en`) as the output language
**And** a migration adds `model` and `prompt_version` to `study_sets`; both are stored on the set and logged with time and cause, never the notes text.

**Given** an AI answer
**When** it reaches the shared checker (the same one as test mode)
**Then** only passing items are saved, with cause `ai`, and the label shows the «KI» badge with «Laget av KI.» / «Kan inneholde feil – sjekk sitatet.»; with 1–9 passing items the set page shows «Vi laget {n} kort. KI-en kan lage opptil 15, men bare {n} besto kontrollen vår. Kontrollen sjekker blant annet at sitatet står i notatene.» (both texts already in `components/ui/generation-label/labels.ts` from Story 2.1)
**And** an unreadable answer gives zero items, not a crash; in this story any adapter failure or zero passing items makes the set in test mode with cause `no_usable_items` (Story 4.2 adds the other causes, retries and the time limit).

**Given** AI mode is on
**When** the student is on add notes
**Then** the privacy notice reads «Teksten i notatene sendes til OpenRouter i USA, utenfor EØS, og videre til en KI-leverandør. Vi ber dem om ikke å lagre teksten og ikke trene på den. Noen leverandører kan likevel lagre den en kort tid for å oppdage misbruk, så vi kan ikke garantere det. Ikke legg inn sensitive personopplysninger, opplysninger om andre eller stoff du ikke har lov til å dele.»

**Given** AI mode is on
**When** the student is on the making screen
**Then** it shows the mode text «KI-en lager kort og quiz fra notatene, og vi sjekker at hvert sitat står i teksten.» and «Opptil 1:30 med KI» (no privacy notice there)
**And** the UI says «KI», never «AI», except in the product name.

**Given** the test suite
**When** it runs
**Then** a fake OpenRouter (`httpx.MockTransport`) replays responses recorded once from the Bokmål, Nynorsk and English sample notes with the chosen model, stored in `backend/tests/fixtures/openrouter/` without the key; test setup empties the key and blocks the network, so no test calls OpenRouter (NFR-3)
**And** hand-written broken answers cover every FR-17 case: invalid JSON, missing fields, wrong number of options, two correct options, quote not in the notes, quote spanning two pages, empty answer, error message inside a normal answer, and refusal.

**Given** a fake-AI set and a test-mode set
**When** both run through the same flashcard round and quiz
**Then** the same components render, and only the generation label text differs (FR-20).

**Given** this story's tests
**When** the one test command runs
**Then** pytest covers the request body constants, the key never appearing in logs or responses, the recorded responses passing the checker with cause `ai`, every broken answer, and the stored model and prompt version (FR-16, FR-17, NFR-6); Vitest covers the AI privacy notice, AI making text and AI fewer-items notice; e2e still runs with an empty key
**And** all tests pass without an API key or network.

### Story 4.2: Fall back to test mode with a clear reason

As a student,
I want a study set even when the AI service fails, with a label saying why,
So that I can always practise and know how my set was made.

**Requirements:** FR-13, FR-14, FR-16, FR-18, NFR-2, NFR-3, NFR-6, NFR-10, UX-DR23, AD-6, AD-8, AD-9, AD-13, AD-15

**Acceptance Criteria:**

**Given** the optional backup model
**When** settings are read
**Then** `OPENROUTER_BACKUP_MODEL` is an optional setting in `core/settings.py`, empty by default, and listed (empty, with a comment) in `.env.example` (FR-16 Could).

**Given** OpenRouter answers 401 or 402 (invalid key or no credit), or any other 4xx except 408 and 429 (for example 400 or 404 when no provider meets the privacy settings)
**When** `make_items` handles it
**Then** it falls back to test mode at once with no retry, with cause `ai_refused`, and the label reads «Laget uten KI.» / «KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp.» (AD-8 and AD-9 as updated 2026-12-14).

**Given** a time-out, 408, 429 or 5xx
**When** `make_items` handles it
**Then** it retries once, using `OPENROUTER_BACKUP_MODEL` if set, only if at least 10 s remain of the 90 s total measured by `core.clock.monotonic()`, honouring `Retry-After`; a `Retry-After` longer than the time left means no retry
**And** if there is no retry, the retry also fails, or no usable answer arrives within 90 s in total, it falls back with cause `timeout` and the label «Laget uten KI.» / «KI-tjenesten svarte ikke i tide.» (NFR-10).

**Given** an error object inside a 200 answer, `finish_reason: "length"`, a refusal, unparseable JSON, or zero items passing the checker
**When** `make_items` handles it
**Then** it falls back with cause `no_usable_items` and the label «Laget uten KI.» / «KI-en ga ingen kort vi kunne bruke.»
**And** with 1–9 passing items it keeps them with cause `ai`, shows the AI fewer-items notice and does not fall back (FR-13).

**Given** any fallback
**When** it happens
**Then** it is never silent: the label names the cause on home, the set page and the top of every round and quiz, and the making screen has no special state
**And** it is logged with time, cause, model and prompt version, never the notes text or the key (NFR-6).

**Given** the backend restarts with a key set while a set is `making`
**When** startup recovery runs
**Then** the set is finished in test mode with cause `timeout` and shows that label.

**Given** this story's tests
**When** the one test command runs
**Then** pytest with `fake_clock` and `MockTransport` covers each status code and its cause (including a 404 "no provider meets your privacy settings" → `ai_refused` with no retry), exactly one retry and only when at least 10 s remain, `Retry-After` (inside and beyond the time left), the 90 s limit, the backup model on the retry, 1–9 items with no fallback, the log lines without notes text or key, and `GET /api/study-sets/{id}` returning each fallback cause (FR-18, NFR-3)
**And** all tests pass without an API key or network.

### Story 4.3: Check the chosen model and review AI items by hand

As the group,
I want to check the chosen model with a real key and review AI items by hand,
So that we know the AI items are good enough and the project stays under its $5 budget.

**Requirements:** FR-12, FR-16, NFR-1, NFR-2, NFR-3, NFR-4, NFR-5, NFR-6, AD-8

**Acceptance Criteria:**

**Given** the chosen model from Story 4.1 and a key with a credit limit of $5
**When** it is run once with a real key on the Bokmål, Nynorsk and English sample notes
**Then** the group logs items returned, items dropped by the checker (misquotes), language kept, cost and response time for each file
**And** no other model is compared; the model is changed only if the run shows it cannot meet FR-16, and then the reason is logged.

**Given** the chosen model
**When** the fixtures are checked
**Then** the recorded responses in `backend/tests/fixtures/openrouter/` come from that model
**And** an automated test checks that every recorded fixture names the same model as `OPENROUTER_MODEL` in `.env.example`, so a model change without new fixtures fails the test command; all tests still pass without a key or network.

**Given** the sample notes used for the review
**When** they are prepared
**Then** each lists its expected key points next to it (NFR-4).

**Given** at least 30 AI items from the sample notes
**When** they are reviewed by hand on the five NFR-5 checks (correct answer right; only one option right; quote supports the answer; item in the notes' language; follows the FR-10 item-writing rules)
**Then** the review is logged in `.docs/testing/manual-test-log.md` with date, model, prompt version, result per check and resulting changes, and a person decides each result (no AI decides alone)
**And** the target is at least 80% of items passing all five checks (SM-3); sets made by fallback are not counted, and the fallback log is checked after every AI test (SM-C2); the review is repeated after any model or prompt change
**And** if fewer than 80% pass, the prompt is changed (v2) and the review repeated, or the group logs why the missed target is accepted.

**Given** all real OpenRouter calls in the project (fixture recording, the model check and the review)
**When** this story is done
**Then** the total spend is read from the OpenRouter account and logged in the manual test log
**And** it is confirmed to be under $5 for the whole project.

**Given** the README
**When** this story is done
**Then** it has an AI-mode section: creating an OpenRouter key and what a key looks like (format only, for example `sk-or-v1-…`, never a real key), adding a small amount of credit (OpenRouter adds a 5.5% fee, minimum USD 0.80, and the account holder must be at least 18), setting a credit limit of $5 on the key (from Story 4.1), putting the key in `.env`, the optional backup model, keeping OpenRouter's prompt-logging and training settings off, that test mode is used with no key or no credit, what test mode cannot do, and small screenshots of an AI-mode set and a test-mode set
**And** the "Not built" list from Story 3.6 is updated after Epic 4; the README links to the review in the manual test log; no real key is in the repo or its history, and the key appears in no log.
