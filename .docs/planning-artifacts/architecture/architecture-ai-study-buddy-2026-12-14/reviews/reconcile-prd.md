# Reconcile: PRD and addendum against ARCHITECTURE-SPINE.md

- **Date:** 2026-12-14
- **Spine:** `ARCHITECTURE-SPINE.md` (draft, AD-1 to AD-15) and `.memlog.md`
- **Inputs:** `prds/prd-ai-study-buddy-2026-12-06/prd.md` (final, updated 2026-12-14) and `addendum.md` (with special focus on §1, the input for the architecture step)
- **Method:** every FR, NFR, journey, glossary rule and addendum §1 bullet that has an architectural consequence was traced to an AD, a convention or a Deferred row. This report lists only what did not land, landed partly, or is contradicted. Line numbers refer to the files as they are on 2026-12-14.
- **Scope note:** Docker Compose and Postgres were chosen deliberately by Steffen (memlog line 13), overriding NFR-1. That is **not** treated as a spine error. Section 3 lists the PRD and addendum passages that must be updated because of it. Gaps that come *with* Docker but that the spine could close (healthcheck, published ports, dev mode) are still findings.

## Verdict

The spine covers the PRD well. Every FR and NFR has a home, and the hard parts (shared checker, fallback, idempotent completions, Oslo time, owner scoping, secrets) are pinned down. There are **no critical findings**. Six **high** findings remain, mostly where the Docker/Postgres choice meets the PRD's examiner and test promises: host Node for the root scripts, dev mode in front of the examiner, SQLite tests that do not prove the Postgres runtime, the e2e/a11y test path, the upload body limit through the Next.js proxy, and LAN access from phones. They should be fixed in the spine before epics and stories.

| Severity | Count |
| --- | --- |
| Critical | 0 |
| High | 6 |
| Medium | 11 |
| Low | 10 |

## 1. Findings

### High

**H-1. The root `npm` scripts need Node on the host, but no AD says so.**
- **What:** the Commands convention makes `npm run setup`, `npm start` and `npm test` (root `package.json`) the only documented entry points. Those need Node and npm on the examiner's machine. The memlog (line 28) says "Node/Python not needed on the host". The Stack table lists Node only as a container image. The README prerequisites would then be wrong, and the examiner's first command fails on a clean machine with only Docker.
- **PRD:** NFR-1 line 402 to 405 ("prerequisites with versions, exact commands to copy for setup, start and tests"), UJ-3 line 79, SM-2 line 560.
- **Spine fix:** decide one of: (a) list Node 24 LTS as a host prerequisite in AD-1 and the Stack table and fix the memlog line, or (b) make the plain `docker compose ...` commands the documented entry points and keep the npm scripts as optional shortcuts. Option (a) is also needed if Playwright runs on the host (H-4).

**H-2. The examiner runs Next.js in dev mode, which breaks NFR-7 and NFR-11 and risks NFR-10 and SM-2.**
- **What:** Deferred says "The Compose services run in dev mode with source mounted". In `next dev`, an unhandled error shows the dev error overlay with a stack trace and file paths. NFR-7 line 475 forbids traces and paths in messages to the student, and NFR-11 line 505 forbids crash pages. Dev mode also compiles each route on first request (slow on macOS bind mounts, against NFR-10 line 500 "within 1 second") and needs extra care so the mounted source does not hide the container's `node_modules`.
- **PRD:** NFR-7 line 475, NFR-11 line 505 to 508, NFR-10 line 499 to 500, SM-2 line 560 (15 minutes).
- **Spine fix:** in AD-1 or Conventions: `npm start` (the examiner path) runs a production build (`next build` + `next start`, uvicorn without `--reload`). A separate `npm run dev` uses the source mount and hot reload. Move "production build" out of Deferred; public hosting and HTTPS can stay deferred. If dev mode is kept, state that `node_modules` lives in a named or anonymous volume and not in the bind mount.

**H-3. SQLite tests do not prove the Postgres runtime the examiner runs.**
- **What:** AD-15 runs every backend test on SQLite in memory and only bans Postgres-only types. Several behaviours that the PRD makes testable differ between the two engines:
  - SQLite does not enforce foreign keys unless `PRAGMA foreign_keys=ON` is set on every connection. FR-29's test (pages and items removed, completions kept with `set_id` null via `ON DELETE SET NULL`, AD-12) then passes or fails for the wrong reason.
  - SQLite has no time-zone-aware timestamps. `DateTime(timezone=True)` comes back naive, which can hide or cause errors in the midnight and summer-time tests (FR-26, FR-27, NFR-3 line 432).
  - SQLite `lower()` folds only ASCII. AD-11's unique index on `lower(username)` treats `Ærlig` and `ærlig` as different in tests and the same in Postgres, if FR-1's "letters" includes æ, ø and å.
  - Tests build the schema without Alembic (`create_all` in tests), so the migrations the examiner runs at startup are never exercised. A model and migration drift shows up only at `npm start`.
- **PRD:** NFR-3 line 417 to 435, FR-29 line 395 to 396, FR-26/27 line 359 to 377, FR-1 line 126, NFR-1 (the examiner's run).
- **Spine fix:** extend AD-15:
  - the test engine sets `PRAGMA foreign_keys=ON` on connect
  - timestamps are stored as UTC and compared through `core/clock.py` helpers, never as naive datetimes
  - usernames are normalised in Python (`casefold()`) into a `username_normalized` column with a plain unique constraint, instead of a functional `lower()` index
  - one test runs `alembic upgrade head` on a fresh SQLite database and compares it with the models (or `alembic check`), so migrations are tested
  - optionally, a smoke check `npm run check` runs the migrations and the seed against the Compose `db`.

**H-4. The automated accessibility and e2e tests have no defined run path.**
- **What:** NFR-9 line 495 (Must) requires an automated accessibility checker, and NFR-3 line 419 requires all automated tests to run from one command without network. The Stack lists Playwright and `@axe-core/playwright`, but no AD says where they run or against what. Playwright needs a running app, which uses the real Postgres (against AD-15's "never the real database"), and it needs downloaded browsers (network). Playwright browsers are not supported on Alpine, so they cannot run in the `node:24-alpine` frontend image.
- **PRD:** NFR-9 line 495, NFR-3 line 419 and 435, NFR-1 line 406, UJ-3 line 79.
- **Spine fix:** add a rule to AD-15: e2e and axe tests are a separate `npm run test:e2e` that runs against the Compose stack with a separate test database (or a reset volume), on the host or in the official Playwright image (not Alpine). Say whether `npm test` includes them. If not, the README states that the a11y check is a second command, and the manual test log records the result. Note that browsers are downloaded once at setup.

**H-5. Uploads pass through the Next.js proxy, which has its own body limit.**
- **What:** AD-1 sends all `/api/*` traffic through Next.js rewrites, and AD-11 adds Next.js middleware (in Next 16 called `proxy`). When middleware runs on a request, Next.js buffers the body up to `proxyClientMaxBodySize`, with a default of 10 MB. A 10 MB PDF plus multipart overhead is over that limit, so the student can get a "damaged PDF" or a generic error instead of FR-5's "file over the limit" message. FastAPI also needs `python-multipart` for `UploadFile`, which is missing from the Stack table.
- **PRD:** FR-5 line 159 to 161 (30 pages and 10 MB, message states the limit), FR-9 line 190, NFR-7 line 472 (limits checked on the server).
- **Spine fix:** in AD-1 and AD-11: the middleware matcher excludes `/api/*` (it guards pages only), or `proxyClientMaxBodySize` is set above 10 MB with a margin. The backend enforces 10 MB itself (Content-Length and a read cap) and returns `pdf_too_large`. Add `python-multipart` (pinned) to the Stack. Add a test with a file just over and just under 10 MB.

**H-6. Phones on the same Wi-Fi are blocked by Next.js dev mode, and the internal ports are exposed to the LAN.**
- **What:** NFR-8 line 482 and section 6.2 line 543 make "phone on the same Wi-Fi" the only way to check phones, and SM-5 and SM-6 depend on it. Next.js 16 blocks cross-origin requests to dev resources from hosts not listed in `allowedDevOrigins`, so the page opened on the computer's LAN IP may not hydrate in dev mode (see H-2). Also, Docker publishes ports on all interfaces by default. If `db` (Postgres with a default password) or `backend` publish ports, they are reachable from the whole Wi-Fi, for example a school network.
- **PRD:** NFR-8 line 482, section 6.2 line 543, SM-5 line 566, SM-6 line 567, NFR-7.
- **Spine fix:** add to AD-1: only the `frontend` port is published, `db` and `backend` publish no ports (or bind to `127.0.0.1` for local tools). If dev mode stays, set `allowedDevOrigins` for private LAN ranges or document it. The README explains how to find the computer's LAN IP and that the firewall may ask.

### Medium

**M-1. The frontend has no defined way to know the current mode for the privacy notice.**
- **What:** FR-8 requires the add-notes page to show the notice for the current mode, but the key and mode are backend-only (AD-13). No AD gives the frontend the mode.
- **PRD:** FR-8 line 181 to 184, FR-19 line 295.
- **Spine fix:** add to AD-13: `GET /api/config` (or a field on `GET /api/me`) returns `{"ai_mode": bool}` and nothing else about the key. The add-notes page renders the notice from it.

**M-2. AD-9 lists the causes but not which failure maps to which cause.**
- **What:** AD-9 says it prevents "labels inferred differently", but the mapping from adapter outcomes to `ai_refused`, `timeout` and `no_usable_items` is left open. AD-8 also does not cover 4xx codes other than 401 and 402, such as OpenRouter's answer when no provider meets the ZDR and `require_parameters` settings. FR-18 line 286 names that case.
- **PRD:** FR-14 line 240 to 245, FR-18 line 286 to 291, NFR-6 line 465, NFR-3 line 426 ("the label for each cause").
- **Spine fix:** add a table to AD-8 or AD-9: 401, 402, 403 and other 4xx (incl. no matching provider) → `ai_refused`, no retry. Timeout or 90 s exceeded → `timeout`. 408, 429 and 5xx → retry once, then `ai_refused` (or `timeout` for 408). Error in 200, `finish_reason: "length"`, refusal, bad JSON, or 0 items after the checker → `no_usable_items`. Empty key → `no_key`.

**M-3. The stored quote must be the original page text, not the AI's or the normalised text.**
- **What:** AD-6 says the checker finds the quote after normalisation and sets `page_no`. It does not say what text is stored. FR-11 line 211 and addendum line 52 require the shown quote to be the matching text from the notes, with the original hyphens kept. That needs a mapping from the normalised match back to the original span.
- **PRD:** FR-11 line 210 to 211, addendum §1.2 line 50 to 52.
- **Spine fix:** add to AD-6: the checker stores the original substring of the page text that matched (kept via an offset map during normalisation), never the AI's quote string.

**M-4. "Exactly one page" is stricter than the PRD.**
- **What:** AD-6 says the quote must be found "in exactly one page". FR-11 line 213 says only that the quote must be found *within* one page (it must not span pages). A quote that is repeated on two pages, such as a definition repeated in a summary, would be dropped by the spine and kept by the PRD.
- **PRD:** FR-11 line 213, FR-17 line 280 ("a quote that spans two pages").
- **Spine fix:** change AD-6 to "found inside a single page; if it is found on several pages, the first page is used".

**M-5. The idempotency key for creating a set has no stored home.**
- **What:** AD-5 step 2 says a repeated `Idempotency-Key` returns the same set, but AD-3's table does not list where the key is stored or how it is scoped.
- **PRD:** FR-15 line 255, NFR-11 line 507 (double clicks).
- **Spine fix:** add `idempotency_key` to `study_sets` with a unique constraint on `(owner_id, idempotency_key)`. The frontend creates the key when the add-notes form loads. Say whether a key from a failed (4xx) attempt can be reused (it should, because nothing was saved).

**M-6. Tests must force an empty key, not only block sockets.**
- **What:** NFR-3 line 422 says "the test setup empties the key and blocks the network". AD-15 blocks sockets but does not empty the key. Compose passes `.env` to `backend` (AD-13), so a developer with a real key who runs `npm test` in the backend container loads that key into settings. NFR-3 line 424 also requires a test that `.env.example` copied unchanged gives test mode, and no AD says how. Vitest network blocking is not mentioned.
- **PRD:** NFR-3 line 419 to 424, NFR-2 line 414.
- **Spine fix:** add to AD-15: a session-wide fixture overrides settings with `OPENROUTER_API_KEY=""` and ignores `.env`. One test loads `.env.example` through the settings class and checks that the generator is `TestModeGenerator`. `npm test` runs with a test-only env file, not `.env`.

**M-7. Fixed request constants from addendum §1.1 are missing from AD-8.**
- **What:** AD-8 fixes the privacy and format parameters and the 90 s deadline, but leaves out these addendum §1.1 points:
  - reasoning low or off (line 29)
  - an output limit of at least 2 to 3 times the expected 4,200 tokens, capped by the provider's limit (line 29)
  - honouring `Retry-After` (line 27)
  - no page number field in the requested schema (line 30)
- **PRD:** addendum line 27 to 30, FR-18 line 287.
- **Spine fix:** add to AD-8: `max_tokens` and the reasoning setting are constants next to the privacy flags. The JSON schema has no page field. A retry waits for `Retry-After` only if the wait fits in the remaining time, and otherwise falls back.

**M-8. Logout and expired sessions do not fully close the student's pages.**
- **What:** AD-11 deletes the session row on logout, but does not say that the cookie is cleared or what the frontend does on a 401. Next.js middleware checks only that the cookie exists, so a stale cookie lets the page shell load. The back button can also show a cached page with data. FR-2 line 137 says no page with student data opens after logging out.
- **PRD:** FR-2 line 136 to 137, NFR-7 line 470.
- **Spine fix:** add to AD-11: logout sends `Set-Cookie` with `Max-Age=0`. Every 401 has code `not_authenticated`, and the fetch wrapper sends the student to `/logg-inn` on it. API responses with student data send `Cache-Control: no-store`.

**M-9. There is no Compose healthcheck before migrations.**
- **What:** the backend entrypoint runs `alembic upgrade head` before uvicorn. On the first `docker compose up` Postgres takes some seconds to initialise, so without a healthcheck the backend fails or restarts. The examiner sees errors in the first minutes.
- **PRD:** NFR-1 line 402, SM-2 line 560, NFR-11.
- **Spine fix:** add to AD-1: `db` has a `pg_isready` healthcheck. `backend` uses `depends_on: db: condition: service_healthy`, and `frontend` depends on `backend`.

**M-10. The README obligations are spread over the PRD and not gathered in the spine.**
- **What:** README content is graded (criterion 6, 10 %), and the Docker choice adds to it. The obligations are in NFR-1 line 405, FR-16 line 270 to 271, NFR-2 line 411 and 415, NFR-6 line 464, NFR-8 line 482, section 6.1 line 522, section 0 line 28 and addendum line 44. The spine has no convention row for the README, so stories can miss these items:
  - **Docker-specific:** Docker Desktop version, the LAN IP, `docker compose logs backend` to see the fallback log (FR-18 line 291, SM-C2 line 572), and resetting the database (`docker compose down -v`)
  - **AI key and credit:** the 5.5 % fee, the minimum of USD 0.80, the age of 18, and a credit limit on the key
  - **OpenRouter account:** prompt logging and training turned off
  - **Screenshots:** both modes, and what test mode cannot do
  - **Scope:** the Should and Could items that were not built
  - **Data:** own or made-up notes only
  - **Links:** the planning documents, the session logs and the manual test log
- **Spine fix:** add a "README" row to Consistency Conventions that points to this list (or to a README checklist story), so the epics get one README story with clear acceptance criteria.

**M-11. Test mode with short notes also needs a "fewer items" reason.**
- **What:** AD-9 defines `few_items_reason` only for AI sets with 1 to 9 items. FR-13 line 232 also requires test mode to tell the student how many items were made and why when the notes are short. UJ-3's edge case (line 80) is exactly this case, in test mode.
- **PRD:** FR-13 line 231 to 232, UJ-3 line 80.
- **Spine fix:** add to AD-9: `few_items_reason` is set in both modes, from a closed list (for example `short_notes`, `items_removed_by_checker`), with the text in the frontend.

### Low

**L-1. The startup recovery gives a misleading cause.**
- **What:** AD-5 step 5 finishes sets that are stuck in "making" with cause `timeout` ("the AI service gave no answer in time"). That is wrong when no key is set, and wrong when the backend simply restarted.
- **PRD:** FR-14 line 240 to 245, FR-18 line 290 ("never silent").
- **Spine fix:** use `no_key` when the key is empty. Otherwise keep `timeout` and note in the memlog that a restart is reported as a timeout, or add an `interrupted` cause to the PRD and the spine.

**L-2. Completions must be looked up by owner.**
- **What:** AD-12 makes `completions.attempt_id` unique, and "a repeat returns the stored result". AD-10 requires every query to be scoped to the owner.
- **PRD:** FR-4 line 148, NFR-7 line 471.
- **Spine fix:** look up the stored result by `(owner_id, attempt_id)`, and answer a key that belongs to another user with `404`.

**L-3. The server does not check that a quiz submission is complete.**
- **What:** the quiz POST carries every answer (AD-12), but no rule says the server checks that it has exactly one answer per item of the stored set, with each answer a valid option index. FR-23 says a quiz is completed only when every question is answered.
- **PRD:** FR-23 line 334 and 339, NFR-7 line 474.
- **Spine fix:** add to AD-12: an answer list that does not match the set's items gives `invalid_input`, and nothing is saved. A completion for a set deleted during the quiz gives `not_found`.

**L-4. Two folders for sample notes, and the backend container may not see them.**
- **What:** the Structural Seed has both a root `sample-notes/` and `backend/tests/sample_notes/` (plus `golden/`). NFR-4 describes one folder. The seed (FR-3) needs a sample file inside the backend container, whose build context is `backend/`.
- **PRD:** NFR-4 line 439 to 442, FR-3 line 143, examiner criterion 7.
- **Spine fix:** keep one folder, and mount or copy it into the backend image. Keep the golden files and the expected messages beside each sample.

**L-5. Determinism rules beyond the seed are missing.**
- **What:** addendum line 77 lists normalisation, code-point sorting and a fixed tie order. The spine pins pypdf and the seed, but does not ban iteration over Python `set`s of strings, whose order changes with `PYTHONHASHSEED`. It also does not say that golden files leave out random UUIDs.
- **PRD:** FR-19 line 301, addendum §1.3 line 77, NFR-3 line 427.
- **Spine fix:** add to AD-7: test mode iterates only over sorted sequences. Golden files store items without ids and timestamps.

**L-6. AD-4's "never a file" is not literally true.**
- **What:** Starlette's `UploadFile` writes uploads over 1 MB to a temporary file. That file is deleted, so the "no original files are stored" promise holds, but AD-4's claim that the PDF is "read in memory" does not.
- **PRD:** FR-5 line 162, NFR-6 line 461.
- **Spine fix:** reword AD-4 to "read in memory or a temporary spool file that is deleted when the request ends; nothing is kept". Or read the stream into `bytes` with the 10 MB cap (H-5).

**L-7. Nothing says that only the notes text is sent to OpenRouter.**
- **What:** NFR-6 line 462 says only the notes text goes to the AI. AD-8 does not ban OpenRouter's optional `user` field or metadata that carries the username or user id.
- **PRD:** NFR-6 line 462.
- **Spine fix:** add to AD-8: the request body holds only the prompt, the notes text, the language and the fixed parameters. There is no `user` field or any other identifier.

**L-8. There is no tool to record fixtures or run the manual review.**
- **What:** NFR-3 line 421 needs real responses recorded once without the key. NFR-5 needs at least 30 AI items generated from the sample notes, with the model and prompt version. The spine names only the fixture folder.
- **PRD:** NFR-3 line 421, NFR-5 line 446 to 454, OQ-2 line 578.
- **Spine fix:** add a Deferred row or convention: `python -m app.tools.record_fixtures` and `python -m app.tools.review_export` (manual, need a key, never run by `npm test`). Recorded files have the key and headers removed.

**L-9. The backend must run as one process.**
- **What:** BackgroundTasks (AD-5) and the startup recovery assume a single uvicorn process. With two workers, the recovery of one worker would finish sets the other is still making.
- **PRD:** FR-15 line 253 to 256.
- **Spine fix:** add to AD-5: the backend runs one uvicorn worker.

**L-10. The seed re-creates a sample set that the test user deleted.**
- **What:** the Seeding convention creates the sample set "only if missing" on every start. After the test user deletes it (FR-29), the next start creates it again. This does not break FR-3 line 144, but it can surprise someone who is testing FR-29.
- **PRD:** FR-3 line 144, FR-29.
- **Spine fix:** seed the sample set only when the test user is created, or accept the re-creation and note it in the memlog.

## 2. What landed well (no action)

- **FR-10, FR-11, FR-17, FR-19 and FR-20:** one port, one checker, and the program sets page numbers and option order (AD-6, AD-7).
- **FR-15 lifecycle:** checks first, then 202 and background work, no half-made sets, and startup recovery (AD-5).
- **FR-16, FR-18 and NFR-6:** P3 parameters as constants in code, 90 s with an injectable clock, retry rules, key isolation and a versioned prompt (AD-8).
- **FR-22 to FR-29 and NFR-11:** idempotent completions, XP and streak derived and never kept as counters, the Oslo day stored, and completions kept with `ON DELETE SET NULL` (AD-12).
- **FR-4 and NFR-7:** owner scoping and the same 404 for another student's set, sessions in the database with HttpOnly cookies, and bcrypt (AD-10, AD-11).
- **NFR-2:** `.env` handling, an empty key means test mode, and no `NEXT_PUBLIC_` secrets (AD-13).
- **FR-9, NFR-7 and NFR-12:** errors as codes, with the Norwegian text in the frontend (AD-14).
- **Logging:** the fallback is logged with time, cause, model and prompt version, without the notes text or the key (Logging convention).
- **Traceability:** test names carry the FR or NFR ID (AD-15). This matches PRD section 0, line 28.

## 3. PRD and addendum passages to update because of Docker Compose and Postgres

These are not spine errors. The deviation was chosen by Steffen (memlog line 13). CLAUDE.md requires that the document be updated with the reason.

| File | Line | Passage | Update needed |
| --- | --- | --- | --- |
| prd.md | 404 | NFR-1: "Setup needs only the prerequisites the README lists: no Docker, no separate database server, no paid service and no cloud account." | Replace "no Docker, no separate database server" with "Docker Desktop (Compose v2) is the only runtime prerequisite; the database runs in a container". Keep "no paid service and no cloud account". Add the reason (the group wants a real database and Docker; Compose keeps it to one command). |
| prd.md | 405 | NFR-1: README must give "prerequisites with versions, exact commands…" | Add the Docker Desktop version, and Node only if the root npm scripts stay (H-1). Add how to view the backend log, reset the database volume, and reach the site from a phone (LAN IP). |
| prd.md | 406 | NFR-1: "After the dependencies are installed, the site and the tests work in test mode without network access." | Clarify that "dependencies installed" means the Docker images are pulled and built (and Playwright browsers are downloaded, if used). Only after that do the site and the tests work offline. |
| prd.md | 413 | NFR-2: "The local database file and log files are never committed" | There is no database file any more. Reword to "the database volume, local data and log files are never committed" (logs go to stdout). |
| prd.md | 79 | UJ-3: "On a clean machine with the prerequisites the README lists … The test command passes with no key and no network." | The prerequisites now include Docker Desktop. The first setup needs network to pull images; the offline claim holds after setup. |
| prd.md | 518 | Section 6: "When two solutions meet a requirement, choose the simpler one." | Add a note that Postgres in Docker is a deliberate exception to "simpler" (SQLite would have met the requirement), with the reason. Otherwise the examiner sees a contradiction. |
| prd.md | 560 | SM-2: "in at most 15 minutes and without help" | Check against a cold Docker image pull and build. Either keep 15 minutes and measure it in the dry run, or state that Docker Desktop is already installed (it is a listed prerequisite). |
| prd.md | 583 to 588 | Section 9, change log | Add an entry dated 2026-12-14: NFR-1 and NFR-2 changed in the architecture step (Docker Compose + Postgres), with the reason. |
| addendum.md | 13 | §1: "The brief asks for one simple web stack … NFR-1 lists what setup must work without." | Update the reference: NFR-1 no longer rules out Docker or a database server. Mention the Compose stack. |
| addendum.md | 148 | §4 row: "Brief addendum: easy to medium, pick the simpler solution → PRD section 6" | Add "with the Docker/Postgres exception, see PRD section 6 and the architecture memlog". |
| addendum.md | 4 | frontmatter `updated: 2026-12-11` | Bump when the above is changed. |

Optional, for consistency, to say so explicitly in the spine itself: AD-1 binds NFR-1 but overrides its first bullet. A one-line "Deviation: overrides NFR-1 'no Docker, no separate DB server' by Steffen's decision, see memlog" under AD-1 makes the trace visible to the examiner.

## 4. Sources checked for the Next.js claims (H-5, H-6)

- [Next.js docs: proxyClientMaxBodySize](https://nextjs.org/docs/app/api-reference/config/next-config-js/proxyClientMaxBodySize). The 10 MB default is stated in the 16.x docs mirrors ([unpkg next@16.4.5](https://unpkg.com/next@16.4.5/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/proxyClientMaxBodySize.md)).
- [Next.js docs: allowedDevOrigins](https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins), with blocking by default in recent 16.x ([unpkg next@16.4.5](https://unpkg.com/next@16.4.5/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/allowedDevOrigins.md), [guardlayer write-up](https://www.guardlayer.io/blog/nextjs-alloweddevorigins)).
- Verify both against Next.js 16.5 when the first frontend story starts.
