---
title: 'Adversarial review: ARCHITECTURE-SPINE.md'
reviewer: adversary (subagent)
date: 2026-12-14
target: ../ARCHITECTURE-SPINE.md
lens: 'Two units one level down, built by different AI agents, that obey every AD to the letter and still do not fit together'
---

# Adversarial review: AI Study Buddy architecture spine

## Verdict

The spine is strong on ownership, privacy and determinism, but it leaves the **seams between slices and between frontend and backend** open. The generation result type, the completion response, the error body, how the frontend learns the mode, and how the frontend fetches with the session cookie are all unspecified. Two agents building neighbouring stories will each pick a reasonable answer, and the answers will not match. 17 holes found: 5 high, 8 medium, 4 low. All can be closed with short ADs or table rows. None needs enterprise machinery.

## Blocking finding outside the lens: AD-1 contradicts NFR-1

PRD NFR-1 (prd.md line 404) says: *"Setup needs only the prerequisites the README lists: **no Docker, no separate database server**, no paid service and no cloud account."* NFR-2 (line 413) talks about "the local database file". AD-1 requires Docker Compose and a Postgres container. The spine says nothing about this deviation. Either the PRD is updated with a reason (CLAUDE.md: "When the code deviates from the brief, PRD ... update the document and say why"), or the stack changes (for example SQLite plus two local processes). This must be settled before any story is written, because it changes AD-1, AD-15, the Conventions "Commands" row and the README. The holes below assume the spine as written. Most of them apply either way.

## How to read each hole

- **Unit A / Unit B:** two stories or epics an agent would plausibly build separately.
- **Clash:** what each does while obeying the spine, and why the result breaks.
- **Severity:** High = a core flow (UJ-1 to UJ-4) breaks or privacy is wrong; Medium = an FR or test fails, or rework is needed at merge; Low = friction or inconsistency.
- **Proposed AD:** text ready to paste into the spine.

---

## H1. Who owns fallback and the cause? (High)

**Unit A:** the OpenRouter adapter story (FR-16, FR-18). **Unit B:** the study-set creation and background job story (FR-13 to FR-15).

**Clash.** AD-6 gives the port as `Generator.generate(pages, lang) -> list[CandidateItem]`. The return type has no room for a cause, a model or a prompt version. AD-8 says the adapter must "fall back at once" on 401 or 402. Agent A reads that literally: on 402 the adapter calls `TestModeGenerator` itself and returns test-mode candidates. Agent B wraps `generate()` in its own try/fallback and sets `cause = ai` whenever the OpenRouter adapter returned items. Result: a key with no credit gives a set labelled "Laget av KI" (FR-18 "a fallback is never silent" fails). The reverse also happens: A raises, B has no fallback, and the set is stuck in `making` until restart. AD-9 says "the backend sets it once", but not *which module* decides it.

**Proposed AD-16: Generation returns one result; only `generation.service` falls back.**
> Adapters never call each other. `OpenRouterGenerator.generate()` returns candidates or raises `GeneratorFailure(kind)` with `kind` in `refused | timeout | unusable`. `generation.service.make_items(pages, lang, seed, deadline) -> GenerationResult` is the only place that picks the adapter, retries, falls back to test mode, runs the checker and sets the cause. `GenerationResult = {items: list[CheckedItem], cause, model: str | None, prompt_version: str | None}`. `study_sets` stores the result as it is and never infers a cause.

---

## H2. How the frontend reaches the backend with the session cookie (High)

**Unit A:** the log-in / sign-up story (FR-1, FR-2). **Unit B:** the home page and HUD story (FR-28), or any page rendered on the server.

**Clash.** AD-1 says the browser goes through the `/api/*` rewrite. It does not say how **server components** fetch. Agent B fetches from a React Server Component with a relative `/api/...` URL. That fails on the server, because there is no origin, or it reaches the backend with no cookie and gets 401. Agent A uses a Server Action to post the log-in form. The backend's `Set-Cookie` then reaches the Next.js server, not the browser, so the user is never logged in. Both obey "the frontend only calls `/api`".

Two more clashes come from AD-11's middleware:

- **Redirect loop.** The middleware sends `/logg-inn` to `/` when a cookie exists ("visited while logged in → home"). The cookie is expired, `/` gets 401 and redirects to `/logg-inn`, and the middleware sends it back. The browser loops.
- **Upload truncation.** If the middleware matcher includes `/api/*`, Next.js buffers proxied request bodies up to a default limit of about 10 MB when middleware runs. A 10 MB PDF plus multipart overhead goes over that, so FR-5's limit check never sees the real file.

**Proposed AD-17: One fetch path per side; the middleware never decides "logged in".**
> - Browser code calls relative `/api/...` through `lib/api/client.ts`. Server components call `lib/api/server.ts`, which uses `BACKEND_URL` (default `http://backend:8000`) and forwards the incoming `cookie` header.
> - Log-in, sign-up and log-out are sent from the browser through the rewrite, so `Set-Cookie` reaches the browser. No Server Actions anywhere.
> - The middleware matcher excludes `/api`, `/_next`, `/fonts` and static files. It only redirects a request **without** a cookie away from logged-in pages.
> - "Logged in → leave `/logg-inn`" is decided by the page, from `GET /api/me`.
> - On an invalid or expired session the backend answers `401 not_authenticated` and clears the cookie (`Max-Age=0`). The frontend then goes to `/logg-inn?utlogget=1`.

---

## H3. The completion response and the end screen's "+1" (High)

**Unit A:** the practice slice (FR-22 to FR-25). **Unit B:** the end screens (EXPERIENCE: score, +XP, new total, streak, "+1", checkpoint).

**Clash.** The dependency graph allows `progress → practice` but not `practice → progress`. So the completion `POST` in `practice` cannot return the streak or total XP without a cycle. Three outcomes are likely:

- Agent A returns `{score, xp}` only. Agent B needs the streak and works out "+1" by comparing the HUD value from before the round with the new one. The frontend then decides streak logic, which breaks AD-2.
- Agent A copies the streak code into `practice`, so the streak has two implementations.
- An idempotent replay (AD-12) returns the stored row. The row has no "streak went up" flag, so a retried `POST` after a lost connection shows no "+1" even though this attempt caused it.

**Proposed AD-18: The completion response is fixed, and the end screen reads progress separately.**
> `POST .../quiz-completions` and `POST .../round-completions` return `CompletionResult{attempt_id, kind, correct, total, xp_earned, oslo_day, first_of_day}`. `first_of_day` is true when this is the user's earliest completion on its `oslo_day`. It is recomputed from `completions`, so a replay gives the same answer. `correct` and `total` are null for rounds, and `xp_earned` is 0 for them. The end screen then calls `GET /api/progress` → `{xp_total, streak, today_counts, last_7_days: [{date, counted}]}`. It shows "+1" if and only if `first_of_day` is true and `oslo_day` is today. Only `progress` computes the streak.

---

## H4. How the frontend learns AI mode or test mode (High, privacy)

**Unit A:** the add-notes page with the privacy notice (FR-8). **Unit B:** settings and Compose (AD-13), and the making screen (FR-15: "Opptil 1:30 med KI" in AI mode only).

**Clash.** AD-13 passes `.env` to `backend` only and forbids `NEXT_PUBLIC_` secrets. Agent A needs the mode to pick the notice. It reads `process.env.OPENROUTER_API_KEY` in a server component, which is always empty in the frontend container, so the test-mode notice ("not sent to any AI service") shows **while notes are being sent to OpenRouter**. That is a wrong privacy statement, against FR-8 and NFR-6. Another agent adds `NEXT_PUBLIC_AI_MODE`, which is a second source of truth that can disagree with the backend.

**Proposed AD-19: The backend states the mode.**
> `GET /api/mode` returns `{mode: "ai" | "test"}`, from the same settings check that picks the generator (AD-13). The add-notes page and the making screen read the mode only from this endpoint. `GET /api/study-sets/{id}/status` returns `{status, mode, created_at}`, so the making screen shows the right text and keeps counting "Har ventet" from `created_at` after a reload.

---

## H5. The error body cannot carry a field or a number (High)

**Unit A:** notes validation (FR-5, FR-6, FR-9). **Unit B:** the frontend error map and the add-notes and sign-up forms (EXPERIENCE upload errors and sign-up messages).

**Clash.** AD-14 fixes the body as `{"error": {"code"}}` and nothing else. The UX needs values and targets:

- "PDF-en har **{n}** sider" and "Teksten har **{n}** ord" need a number.
- Sign-up shows the message under the field it belongs to.

Agent A adds `"pages": 42` at the top level of the error. Agent B expects `params.n`. Also, the Conventions row maps every FastAPI validation error to `invalid_input`. An identity agent that puts `min_length=8` on the Pydantic schema, which is the natural thing to do, produces `invalid_input` for a short password, a bad username and an 81-character name. The frontend can no longer say which rule failed (FR-1, FR-7). The "closed list" exists only as two examples, so each agent invents its own codes.

**Proposed change to AD-14:**
> The body is `{"error": {"code": str, "field": str | null, "params": object | null}}`. `params` carries named numbers, for example `{"pages": 42, "limit": 30}`. Rules the user can break (username, password length, name length, every FR-9 case) are checked in the service and raise `AppError(code, field, params)`. Pydantic schemas check only shape and type, so `invalid_input` means a client bug, not a user mistake. The full code list, each with its HTTP status, is a table in `core/errors.py`, mirrored in `lib/errors.ts`, and one test checks that the two lists match. The password-confirmation match is checked only in the frontend; the API takes one password.
>
> Starting list: `not_authenticated` 401, `not_found` 404, `invalid_credentials` 401, `username_taken` 409, `username_invalid` 422, `password_too_short` 422, `name_too_long` 422, `not_a_pdf`, `pdf_no_text`, `pdf_damaged`, `pdf_password_protected`, `file_too_large`, `pdf_too_many_pages`, `no_file`, `text_empty`, `text_too_long`, `notes_too_short` (no item can be made), all 422, `set_not_ready` 409, `answers_mismatch` 422, `invalid_input` 422, `internal` 500.

---

## H6. The shape of an item and of the quiz answers (High)

**Unit A:** the checker and `items` model (FR-10, FR-11, AD-6, AD-7). **Unit B:** the quiz page (FR-23) and the quiz scoring in `practice` (FR-24, NFR-7).

**Clash.**

- **Correct option on the client.** The UX shows right or wrong **right after each pick**, before the one completion `POST` (AD-12). So the frontend must know `correct_index` for every item when the quiz starts. A security-minded agent B ("never trust the browser", NFR-7) leaves `correct_index` out of the set payload and adds a per-answer check endpoint. Agent A's quiz page expects it in the payload. One side is rebuilt.
- **How options are stored.** AD-15 forbids `ARRAY` and `JSONB`. One agent stores `option_0..option_2` columns, another uses SQLAlchemy `JSON`, a third adds an `item_options` table.
- **The quote.** AD-6 says the checker "finds" the quote but not **which text is stored**. FR-11 and addendum §1.2 say the student sees the matching text from the notes. Agent A stores the AI's quote, which may differ in quotation marks, dashes or hyphenation. The golden-file story expects the page substring.
- **Order.** FR-21 says cards come "in the order of the study set", but there is no `position` column.
- **Answers.** The format of the quiz `POST` is not defined (a list in item order, or `{item_id: index}`), and nothing says what happens with partial or extra answers.

**Proposed AD-20: Item and answer contract.**
> - `items` has `id`, `set_id`, `position` (0..n-1, set by the checker), `question`, `option_0`, `option_1`, `option_2`, `correct_index` (0..2), `quote` and `page_no` (int or null).
> - `quote` is the exact text from the stored `note_pages.text` that matched after normalisation, never the generator's text.
> - `GET /api/study-sets/{id}` returns the items in `position` order with `options[3]` and `correct_index`. The page needs them for instant feedback; XP is still computed only on the server.
> - The quiz `POST` body is `{attempt_id, answers: [{item_id, chosen_index}]}` with exactly one entry per item of the set. Anything else gives `422 answers_mismatch`, and nothing is saved.

---

## H7. A set that is still being made, seen from other routes (Medium)

**Unit A:** the making-screen story (AD-5, FR-15). **Unit B:** the study set page, flashcard and quiz stories, and the delete story (FR-29).

**Clash.**

- **Making set looks missing.** AD-5.4 says set routes "show only `ready` sets". Agent B returns 404 for a `making` set. EXPERIENCE says a study set page, round or quiz opened for a set that is still being made redirects to `/lager/{id}`. With 404 the frontend shows "not found" instead.
- **Delete during making.** `DELETE` on a `making` set removes the row, and the background job then inserts items into a set that no longer exists.
- **Completion during making.** Nothing says what a completion `POST` on a `making` set does.

**Proposed addition to AD-5:**
> A `making` set owned by the user answers `409 set_not_ready` on `GET /api/study-sets/{id}`, on both completion routes and on `DELETE`. The frontend redirects `set_not_ready` to `/lager/{id}`. `/lager/{id}` on a `ready` set goes to `/studiesett/{id}`. If the job finds its set gone when it finishes, it logs this and stops.

---

## H8. Which failure gives which cause (Medium)

**Unit A:** the OpenRouter adapter (AD-8). **Unit B:** the label UI (`labels.ts`, FR-14) and the fallback tests (NFR-3).

**Clash.** AD-9 lists the causes, but not the mapping from failures. These cases are open:

- 429 or 5xx after the one retry: `ai_refused` or `timeout`?
- A 404 "no endpoints match your data policy", meaning no ZDR provider: `ai_refused`?
- Unparseable JSON: `no_usable_items`?

Each agent picks one, and the fallback tests in NFR-3 ("the label for each cause") encode different answers.

AD-5.5 also finishes every leftover `making` set with cause `timeout`. In **test mode** (no key) a restart during making then labels the set "KI-tjenesten svarte ikke i tide", which is false and breaks the Voice rule "never state a cause the site does not know".

**Proposed table in AD-9:**
> | Outcome | Cause |
> |---|---|
> | No key set | `no_key` |
> | Seed | `sample` |
> | 401, 402, 403, 404 (no endpoint for the privacy settings), or 429 or 5xx after the retry | `ai_refused` |
> | Deadline of 90 s reached, including 408 after the retry | `timeout` |
> | 200 but unparseable, refused, `finish_reason: length`, or 0 items after the checker | `no_usable_items` |
> | 1 or more items pass the checker | `ai` |
>
> Startup recovery uses `timeout` only if the key is set, and `no_key` otherwise.

---

## H9. `few_items_reason` and the "fewer items" notice (Medium)

**Unit A:** study_sets and generation (AD-9). **Unit B:** the study set page notice (EXPERIENCE "Fewer items").

**Clash.** AD-9 says `few_items_reason` is set only for AI sets with 1 to 9 items. The values are not given. The UX shows the notice for **any** set with fewer than 10 items, including test mode, fallback and the sample set, and picks the text by mode. Agent B shows the notice when `few_items_reason` is not null, so test-mode sets with 4 items never show it (FR-13 says the student is told how many were made and why). Agent A could also fill it with free text, which breaks AD-14's "no prose from the backend".

**Proposed change to AD-9:**
> Drop `few_items_reason`. The notice shows when `item_count < 10`. The AI text is used when `cause = ai`, the test-mode text otherwise. Both texts live in `labels.ts`.

---

## H10. Migrations and SQLite/Postgres drift (Medium)

**Unit A:** any two stories built on parallel branches that each add a table. **Unit B:** the test setup (AD-15) and the delete test (FR-29).

**Clash.**

- **Two heads.** Two branches each add an Alembic migration with the same `down_revision`. After both merge there are two heads, and `alembic upgrade head` at container start fails, so the examiner's start fails (NFR-1).
- **Tests skip the migrations.** Tests build the schema with `create_all` on SQLite, so a migration that differs from the models (a hand-written `server_default=now()`, a missing index) passes every test and breaks only in Compose.
- **Foreign keys are off.** SQLite does not enforce foreign keys unless `PRAGMA foreign_keys=ON`. So the FR-29 test of `ON DELETE SET NULL` checks nothing, or fails differently than Postgres.
- **Time zones are dropped.** SQLite returns naive datetimes, so code comparing with an aware `clock.now()` crashes only in tests.
- **In-memory databases split.** `sqlite://` in memory gives each new connection an empty database, so a background job or a second session sees no tables.

**Proposed addition to AD-15 and the "DB changes" convention:**
> - Each story adds at most one migration, rebased onto the current head before merge. A test asserts exactly one Alembic head.
> - Defaults are Python-side only, and IDs use `sqlalchemy.Uuid`.
> - Timestamps use a shared `UtcDateTime` type (stored as timezone-aware, always returned aware in UTC).
> - The test engine is `sqlite://` with `StaticPool`, `check_same_thread=False` and `PRAGMA foreign_keys=ON` on connect.
> - One test runs `alembic upgrade head` on a temporary SQLite file and compares the result with the models (`alembic check`).

---

## H11. The background job's database session, and sync or async (Medium)

**Unit A:** the creation route (AD-5.2). **Unit B:** the background job and the OpenRouter adapter (AD-5.3, AD-8).

**Clash.**

- **Closed session.** Agent A passes the request's `db` session into `BackgroundTasks`. In current FastAPI, `yield` dependencies close before background tasks run, so the job writes through a closed session, or the objects it holds are detached.
- **Async adapter on a sync stack.** Agent B writes the adapter with `httpx.AsyncClient` and `async def`, while the stack is sync SQLAlchemy. That mixes event-loop and thread code, or an `async def` route calls blocking database code and stalls every other request during the 90 s window.

**Proposed addition to AD-5:**
> The job receives only the set id and opens its own session with `core.db.SessionLocal()`. The whole backend is sync: route handlers are `def`, the adapter uses `httpx.Client`, and there is no `async def` in `modules/`.

---

## H12. The seed path, the sample notes and the start order (Medium)

**Unit A:** the seed story (FR-3, Conventions "Seeding"). **Unit B:** the creation flow (AD-5) and Compose (AD-1).

**Clash.**

- **Seed set ends up labelled `timeout`.** Agent A reuses the HTTP creation service, which creates a `making` row and schedules `BackgroundTasks`. Outside a request nothing runs the task. The sample set stays `making` until uvicorn starts, and startup recovery then finishes it with cause `timeout`, not `sample`.
- **Sample notes not in the container.** The spine names both `sample-notes/` (repo root) and `backend/tests/fixtures/sample_notes/`. If Compose mounts only `./backend`, the seed cannot open the root file inside the container. Two copies would also drift from their golden files.
- **Start order.** The order of migrations, seed and recovery at start is not fixed.

**Proposed addition to the "Seeding" convention:**
> `study_sets.service.create_ready_set(owner, pages, name, lang, cause_override=None)` runs generation in-line and is used by both the seed and the background job. The backend command is `alembic upgrade head && python -m app.seed && uvicorn ...`. Startup recovery runs in the FastAPI lifespan. Sample notes live only in `/sample-notes`, mounted read-only into `backend` at `/sample-notes` (setting `SAMPLE_NOTES_DIR`), and tests read the same folder. The test user's name and password are constants in `seed.py`, the same values as in the README.

---

## H13. The seed formula is ambiguous (Medium, golden files)

**Unit A:** the checker (AD-7). **Unit B:** the test-mode generator and its golden files (FR-19, NFR-4).

**Clash.**

- **The expression itself.** `seed = sha256(normalised notes text)` gives a hex string, and `random.Random(seed + item_index)` adds an int to it. One agent concatenates strings, another converts the hex to an int and adds. Both obey AD-7, and the option orders differ, so the golden files of one unit fail in the other.
- **"Normalised" is undefined.** Addendum §1.3 means line endings and Unicode; §1.2 means case, quotation marks and dashes as well. The page separator is also not given.
- **`item_index` is undefined.** It could be the index before or after duplicate removal and the cut to 15.
- **"Every random choice" is undefined.** "Test mode uses the same seed for every random choice" does not say how the seed is derived for each choice.

**Proposed change to AD-7:**
> - `seed_hex = sha256("\f".join(NFC(page.text with \r\n → \n) for page in pages).encode("utf-8")).hexdigest()`, computed once by `notes.service` and stored on the set.
> - The option shuffle uses `random.Random(f"{seed_hex}:{position}")`, where `position` is the item's final position after duplicate removal and the cut to 15.
> - Test mode uses `random.Random(f"{seed_hex}:tm")` once per run.
> - The case-folding normalisation in §1.2 is only for finding quotes, never for the seed.

---

## H14. Idempotency-Key storage and the double-click race (Medium-Low)

**Unit A:** the add-notes frontend (Interaction Primitives: double-click safety). **Unit B:** the creation route (AD-5.2).

**Clash.**

- **No place to store the key.** AD-3's table has no column for it. Agent B keeps keys in a dict in memory, which is lost on restart.
- **Race.** Two requests sent at the same time both pass the dry run (which takes seconds) before either inserts, so both create a set.
- **Key lifetime.** Agent A makes the key once per page mount. Agent B treats a key as single-use, even after a 4xx, so a student who fixes the file and submits again gets the old error.

**Proposed addition to AD-5.2:**
> `study_sets.idempotency_key` (UUID, nullable) has a unique constraint on `(owner_id, idempotency_key)`. An `IntegrityError` on insert returns the existing set. Keys are only stored on success, so after a 4xx the same key can be reused. The frontend makes a new key each time the add-notes page loads. A repeat answers `202 {id}` like the first request.

---

## H15. Reloading an end screen (Low-Medium)

**Unit A:** the quiz and flashcard stories (end screen "same route, after the last answer"). **Unit B:** the NFR-11 stability story ("reloading an end screen opens the study set page").

**Clash.** If the end screen is client state on `/studiesett/{id}/quiz`, a reload starts a new quiz at question 1. The spine gives no mechanism to tell the two cases apart, so each agent invents one: a sessionStorage flag, a query parameter, or a server lookup of the attempt.

**Proposed addition to AD-12:**
> After a completion `POST` succeeds, the page does `history.replaceState` to `?ferdig=1`. Loading a round or quiz route with `ferdig` set redirects to `/studiesett/{id}`. The `attempt_id` is kept in component state only. A retry after a lost connection reuses it, and a reload drops it.

---

## H16. The clock API (Low-Medium)

**Unit A:** the progress and streak tests (FR-26, FR-27, including the DST days). **Unit B:** the OpenRouter 90 s deadline (AD-8) and the completion `oslo_day` (AD-12).

**Clash.** AD-15 says time comes only from `core/clock.py`, but does not give its interface. Agent B measures the deadline with `time.monotonic()`, which is not a `datetime.now()` call and so does not break the rule. The fake clock then cannot drive the 90 s test. Agent A patches a module function, while another agent injects a `Clock` object through a FastAPI dependency, which background jobs cannot reach. "Today in Oslo" is also computed in two places.

**Proposed addition to AD-15:**
> `core/clock.py` exposes `now() -> datetime` (aware, UTC), `monotonic() -> float` and `oslo_today() -> date`. These delegate to one module-level implementation that tests replace with a `fake_clock` fixture. `oslo_day` is always `now().astimezone(ZoneInfo("Europe/Oslo")).date()`, done only in `clock.py`.

---

## H17. Small enums and defaults that two units fill in differently (Low)

| Item | Unit A | Unit B | Proposed rule |
|---|---|---|---|
| Language codes | add-notes sends `bokmal` | item text needs `lang="nb"`; the prompt needs a language name | `language` is `nb`, `nn` or `en` everywhere (API, DB, `lang` attribute). The prompt maps the code to a name. |
| Empty name (FR-7) | frontend fills in the file name | backend stores `""` | The backend fills in the default; the frontend sends what was typed. |
| Username case (AD-11) | unique index on `lower(username)` | log-in compares `username == input` | Store `username` as typed plus `username_lower` (unique); always look up by `username_lower`. |
| Delete notice "«{navn}» er slettet" | `DELETE` returns `204` | home needs the name after it is gone | The frontend keeps the name it already shows and navigates to `/?slettet=<name>`. |
| `schema.d.ts` | each branch regenerates it from a running backend | merge conflicts in generated code | `npm run gen:api` dumps `app.openapi()` with a Python one-liner (no running server). The file is regenerated after merge, never hand-merged. |

---

## Summary table

| # | Hole | Severity | Fix in one line |
|---|---|---|---|
| H1 | Fallback and cause have no owner | High | Adapters raise `GeneratorFailure`; only `generation.service.make_items` falls back and returns `GenerationResult{items, cause, model, prompt_version}`. |
| H2 | Server-side fetch, cookies, middleware loop, upload limit | High | `client.ts` and `server.ts` (forwards the cookie); auth calls from the browser; no Server Actions; middleware skips `/api` and only checks that a cookie exists. |
| H3 | Completion response and "+1" | High | Completion returns `first_of_day`, recomputed on replay; the end screen reads `GET /api/progress`. |
| H4 | Frontend cannot see the mode, so the privacy notice can be wrong | High | `GET /api/mode`; the status endpoint returns `{status, mode, created_at}`. |
| H5 | Error body has no field or params; Pydantic errors collapse | High | `{code, field, params}`; rules the user can break are checked in services; one code table mirrored and tested. |
| H6 | Item shape, `correct_index`, quote text, answers | High | Fixed item columns plus `position`; payload includes `correct_index`; quote is the page substring; answers are one per item. |
| H7 | Making set treated as not found | Medium | `409 set_not_ready` on GET, completion and DELETE; the frontend redirects to `/lager/{id}`. |
| H8 | Failure-to-cause mapping; recovery in test mode | Medium | A mapping table in AD-9; recovery uses `no_key` when no key is set. |
| H9 | `few_items_reason` hides the test-mode notice | Medium | Drop the field; show the notice when `item_count < 10`, with the text chosen by cause. |
| H10 | Alembic heads, SQLite foreign keys, time zones, in-memory DB | Medium | One head (tested), `UtcDateTime`, `StaticPool`, foreign keys on, `alembic check` test. |
| H11 | Background job reuses a closed session; async mixing | Medium | The job opens its own session; the backend is sync only. |
| H12 | Seed set ends with cause `timeout`; sample notes path | Medium | Shared `create_ready_set`; command order fixed; one `/sample-notes` mount. |
| H13 | Seed formula ambiguous | Medium | Exact `seed_hex` recipe; `Random(f"{seed_hex}:{position}")`. |
| H14 | Idempotency key storage and race | Medium-Low | Unique `(owner_id, idempotency_key)`; stored only on success. |
| H15 | Reloading an end screen | Low-Medium | `replaceState ?ferdig=1` → redirect to the study set page. |
| H16 | Clock API | Low-Medium | `now()`, `monotonic()`, `oslo_today()` behind one swappable implementation. |
| H17 | Language codes, name default, username case, delete notice, generated types | Low | Rules in the H17 table. |
