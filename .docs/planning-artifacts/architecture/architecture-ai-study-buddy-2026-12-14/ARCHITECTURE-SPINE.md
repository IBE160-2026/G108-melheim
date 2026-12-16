---
name: 'AI Study Buddy'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'modular monolith (vertical slices) with ports and adapters at the AI boundary; thin client'
scope: 'AI Study Buddy v1 (MVP): the whole website, all PRD FR-1 to FR-29 and NFR-1 to NFR-12, run locally'
status: final
created: '2026-12-14'
updated: '2026-12-15'
binds: [FR-1..FR-29, NFR-1..NFR-12]
sources:
  - ../../prds/prd-ai-study-buddy-2026-12-06/prd.md
  - ../../prds/prd-ai-study-buddy-2026-12-06/addendum.md
  - ../../ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md
  - ../../ux-designs/ux-ai-study-buddy-2026-12-14/EXPERIENCE.md
  - ../../research/technical-ai-question-generation-and-quality-2026-11-30/research.md
  - ../technology.md
companions: []
---

# Architecture Spine: AI Study Buddy

## Design Paradigm

**Modular monolith with vertical slices.** One FastAPI backend holds all rules and data. Each slice owns its tables and HTTP routes. Generation is a **port with two adapters** (test mode and OpenRouter) behind one shared checker. The Next.js frontend is a **thin client**: it renders, collects input and calls `/api`. It never decides a score, XP, a streak or whether an item is valid.

| Layer | Where | Holds |
| --- | --- | --- |
| HTTP | `backend/app/modules/<slice>/routes.py` | FastAPI routers, Pydantic request and response schemas |
| Slice logic | `backend/app/modules/<slice>/service.py` | the rules of that slice |
| Data | `backend/app/modules/<slice>/models.py`, `repo.py` | SQLAlchemy models and queries for the slice's own tables |
| Shared core | `backend/app/core/` | settings, DB engine and session, error type and codes, clock |
| Frontend | `frontend/src/app/` (routes), `frontend/src/modules/<slice>/` (views) | pages, components, CSS Modules |
| Frontend shared | `frontend/src/components/ui/`, `frontend/src/lib/`, `frontend/src/styles/` | reusable UI components from DESIGN.md, API client, error texts, helpers, design tokens |

## Invariants & Rules

```mermaid
flowchart LR
  FE[frontend] -->|HTTP /api only| routes
  routes --> service --> repo --> core
  service --> core
  study_sets --> notes
  study_sets --> generation
  generation --> notes
  practice --> study_sets
  progress --> practice
  study_sets --> identity
  practice --> identity
  progress --> identity
  notes --> identity
```

Arrows point from a slice to what it may call. A slice calls another slice only through that slice's `service.py`, never its `repo.py` or models. `core` depends on no slice. The `current_user` dependency lives in `identity`. No cycles.

**Shared code (DRY) without breaking the slices.** Code that two or more slices need lives in a shared folder, never copied: `backend/app/core/` on the backend; `frontend/src/components/ui/` (UI components such as buttons, badges, cards and form fields from DESIGN.md), `frontend/src/lib/` (API client, error texts, helpers) and `frontend/src/styles/` on the frontend. Shared folders import from no slice. A frontend slice (`src/modules/<slice>/`) imports only from shared folders and its own folder, never from another slice's folder; when a second slice needs a component, the component moves to `components/ui/`. *Added 2026-12-14 at the epics step: Steffen asked for epics as vertical slices with code kept as isolated as possible, but with shared components reused through common folders.*

### AD-1: Three services in Docker Compose, single origin [ADOPTED]

- **Binds:** NFR-1, NFR-2, NFR-8, all
- **Prevents:** two origins with CORS and cookie mismatches; a phone on the LAN needing several ports; a first start that fails because the database is not ready yet.
- **Rule:**
  - `docker compose up --build` starts exactly three services:
    - `db`: `postgres:18.7`, volume `pgdata` at `/var/lib/postgresql`, healthcheck `pg_isready`
    - `backend`: FastAPI on `:8000`, healthcheck `GET /api/health`, starts after `db` is healthy
    - `frontend`: Next.js on `:3000`, starts after `backend` is healthy
  - Only port 3000 is published. Next.js rewrites `/api/*` to `http://backend:8000/api/*`, and every backend route is under `/api`.
  - The default compose file is the production-like path the examiner runs: `next build` + `next start` and `uvicorn` without reload.
  - `compose.dev.yml` is the only place for dev mode: source mounts, reload, `next dev`, `allowedDevOrigins`, a published db port.
  - `.env` is optional (`env_file` with `required: false`). `docker compose down -v` resets the data.
  - The host needs only Docker Desktop and git. No AI key, paid service or cloud account.
  - *Deviation:* PRD NFR-1 originally said "no Docker, no database server". Steffen chose Docker Compose with Postgres on 2026-12-14, and NFR-1 was updated to match.

### AD-2: The server is the source of truth for scores and progress

- **Binds:** FR-10, FR-23 to FR-28, NFR-7
- **Prevents:** a frontend that computes or shows XP, scores or streaks the server never confirmed.
- **Rule:** the backend computes quiz score, XP, counting days and streak from stored data. The frontend shows only numbers the API returned. Item order, option order and `correct_index` come from the stored set. The frontend never reshuffles anything.

### AD-3: Each table has one owning slice

- **Binds:** all
- **Prevents:** two slices writing the same rows with different rules.
- **Rule:** only the owner writes. Other slices read through the owner's service.

| Table | Owner | Notes |
| --- | --- | --- |
| `users`, `sessions` | identity | |
| `study_sets` | study_sets | status, name, language, cause, model, prompt version, seed, idempotency key |
| `note_pages` | notes | inserted through the notes service inside study_sets' create transaction |
| `items` | study_sets | inserted only from the `GenerationResult` that generation returns (AD-6). Generation writes no rows. |
| `completions` | practice | progress only reads them |

### AD-4: Notes are stored as page text, never as a file

- **Binds:** FR-5, FR-6, FR-9, FR-11, NFR-6, OQ-4
- **Prevents:** files left on disk; page numbers that differ between extraction and the checker.
- **Rule:**
  - The `notes` slice turns an upload into an ordered list of `note_pages(page_no, text)`. Page 1 is the first page of the file. Pasted text becomes one page with `page_no = null`.
  - PDFs are read in memory with **pypdf** (exact pin) and then discarded.
  - The 10 MB, 30-page and 15,000-word limits are checked by the backend, which returns its own error codes.
  - All FR-9 checks and the header and footer clean-up happen here, before a set exists.
  - The checker and both generators read only `note_pages`.

### AD-5: Generation lifecycle: check first, then make in the background

- **Binds:** FR-9, FR-13 to FR-15, FR-18, NFR-11
- **Prevents:** a making screen that can fail; duplicate sets on reload or double-click; sets stuck in `making`; a set page that is shown half-made.
- **Rule:**
  1. **Create.** `POST /api/study-sets` (multipart) checks the input (AD-4) and runs a quick test-mode dry run. If either fails, it returns 4xx with an error code and saves nothing.
  2. **Save and answer.** On success, it creates the set with `status = making`, its `note_pages` and its `idempotency_key` in one transaction, and returns `202 {id}`.
     - The key comes from the `Idempotency-Key` header. The add-notes page makes one key per submission and keeps it in `sessionStorage` until the set is created, so a reload and a second submit reuse the same key.
     - `(owner_id, idempotency_key)` is unique, so a repeated key returns the same `202 {id}`, also when two requests with the same key arrive at the same time (the loser of the unique-key race returns the winner's set).

     *Changed 2026-12-14 at the epics step: a new key on every page load would make a second set after a reload and resubmit (FR-15), and the concurrent case was not covered.*
  3. **Generate.** The route schedules a FastAPI `BackgroundTasks` job and passes it only the set id.
     - The job opens its own DB session and calls `generation.service.make_items`.
     - It saves the items and sets `status = ready`, with cause, model, prompt version and item count, in one transaction.
     - If the set was deleted in the meantime, the job saves nothing.
  4. **While making.** A set in `making` is never listed. Its `GET`, completion and `DELETE` routes answer `409 set_not_ready`, and the frontend then goes to `/lager/{id}`. That page polls `GET /api/study-sets/{id}/status`.
  5. **On startup.** The backend finishes every set still in `making` in test mode, with cause `no_key` if no key is set and `timeout` otherwise.

  There is no queue or worker service.

### AD-6: One generator port, one shared checker, one owner of fallback

- **Binds:** FR-10, FR-11, FR-13, FR-17 to FR-20
- **Prevents:** test mode and AI mode accepting items by different rules; AI page numbers or quotes reaching the database unchecked; two places deciding when to fall back.
- **Rule:**
  - **Adapters.** `generation` defines `Generator.generate(pages, lang) -> list[CandidateItem]` with two adapters, `TestModeGenerator` and `OpenRouterGenerator`. An adapter only produces candidates, or raises `GeneratorFailure(kind)`.
  - **Fallback.** Only `generation.service.make_items(pages, lang, seed)` decides retries and test-mode fallback. It returns `GenerationResult(items, cause, model, prompt_version)`.
  - **Checker.** Every candidate passes through the one `checker` module, which:
    - applies the FR-10 rules
    - finds the quote inside a single page after normalisation (addendum §1.2); if it is found on several pages, the first of them is used
    - stores the **original matched span** from the page text as `quote`
    - sets `page_no` itself
    - removes duplicates and keeps at most 15
    - orders the options (AD-7)

    Only checker output is saved. Adapters never assign page numbers or option order.

### AD-7: Fixed option order from a per-set seed

- **Binds:** FR-10, FR-19, FR-21, FR-23
- **Prevents:** option order changing between retakes; tests that cannot repeat.
- **Rule:**
  - `seed = sha256(NFC-normalised notes text as UTF-8).hexdigest()`, stored on the set.
  - For the item at final `position` p, the checker shuffles with `random.Random(f"{seed}:{p}")`.
  - Each item stores `option_0`, `option_1`, `option_2` and `correct_index` (0–2).
  - Test mode makes every random choice from the same seed.
  - Nothing is reshuffled after save.

### AD-8: The OpenRouter adapter's contract is fixed in code

- **Binds:** FR-16, FR-18, NFR-2, NFR-6, research P3
- **Prevents:** a setting that loosens privacy; retries past the time budget; the key leaking; truncated answers that always fall back.
- **Rule:**
  - **Client.** The adapter is a thin sync `httpx.Client`.
  - **Model.** The model is the setting `OPENROUTER_MODEL`; the default in `.env.example` is `openai/gpt-6-luna` (PRD OQ-2, decided 2026-12-14; total OpenRouter spend for the project at most $5, kept by a credit limit of $5 on the key). *Changed 2026-12-14 at the epics step: OQ-2 moved from Deferred to decided. Changed 2026-12-16 in Story 4.1: the cap is $5 instead of 50 NOK / about $4, because Steffen set the limit on the key to $5.* Story 4.1 also sets `max_tokens` and reasoning `low` as constants (`reasoning: {"effort": "low"}`), stores `model` and `prompt_version` on `study_sets` (migration 0007) and, until Story 4.2, makes any adapter failure a `no_usable_items` fallback with one request and a 90 s timeout and no retry.
  - **Request constants.** Every request sends these values, which are constants in code, not settings:
    - `response_format` `json_schema` with `strict: true`
    - `provider.require_parameters: true`
    - `provider.zdr: true`
    - `provider.data_collection: "deny"`
    - reasoning at low effort, or off
    - `max_tokens: 8000`
  - **Time budget and retries.** The total deadline is 90 s, measured with `core.clock.monotonic()`. Retry once (with the backup model if one is set) only on timeout, 408, 429 or 5xx, and only if time remains; honour `Retry-After`. On 401 or 402, or any other 4xx except 408 and 429 (for example 400 or 404, such as "no provider meets your privacy settings", or 403 or 413), fall back at once with no retry. *Changed 2026-12-14 at the epics step: these errors were not mapped, and with the fixed privacy constants they can happen for some models. Wording aligned with the AD-9 table on 2026-12-16 in Story 4.2 (readiness finding M5).*
  - **How Story 4.2 does it.** `make_items` gives the adapter the time that is left of the 90 s (`generate(..., time_left)`); the adapter makes it a true total: the request runs in a worker thread and the caller waits at most `time_left` (httpx alone limits each phase only), with an httpx timeout per phase and a deadline check while the body arrives; an answer over 2 MB is `unusable`; a corrupt body (`DecodingError`) is `unusable`, not a time-out. The retry waits out `Retry-After` (seconds only; a date counts as absent) with `core.clock.sleep()` and goes ahead only if at least 10 s remain after the wait. A lost connection counts as a time-out (tried once more, then cause `timeout`). A bug in our own code is not retried and gives `no_usable_items`. If the retry fails differently (for example 401), the cause is the one for the last failure. The set stores the model that made the items (the backup model if the retry made them). *Added 2026-12-16 in Story 4.2.*
  - **Bad answers.** An error object inside a 200, `finish_reason: "length"`, a refusal or unparseable JSON raises `GeneratorFailure("unusable")`.
  - **Prompt.** The prompt lives in one versioned file, `modules/generation/prompts/v<N>.md`. Its version is logged and stored on the set.
  - **Key.** Only this adapter reads the key. It is never logged, returned or sent to the frontend.

### AD-9: The generation cause is a closed enum, set by one table

- **Binds:** FR-14, FR-18, FR-20
- **Prevents:** labels inferred differently on different screens; the same failure stored as different causes.
- **Rule:** `make_items` sets `study_sets.cause` once, from this table:

| Situation | `cause` |
| --- | --- |
| AI mode returned ≥ 1 checked item | `ai` |
| no key set (incl. startup recovery without a key) | `no_key` |
| OpenRouter answered 401 or 402, or any other 4xx except 408 and 429 (for example 400 or 404, such as "no provider meets your privacy settings") (*changed 2026-12-14 at the epics step: these errors were unmapped*) | `ai_refused` |
| 90 s used up, or timeout/408/429/5xx after the retry (incl. startup recovery with a key) | `timeout` |
| AI answered, but unusable output or 0 checked items | `no_usable_items` |
| the seed's sample set | `sample` |

  The frontend maps the cause to its label in one place, `components/ui/generation-label/labels.ts` (shared, since study set, flashcard and quiz views all show the label; moved from `modules/study_sets/` on 2026-12-14 under the shared-folder rule). The "fewer items" notice shows when `item_count < 10`, with its text chosen by cause in the same file.

### AD-10: Every data query is scoped to the owner

- **Binds:** FR-4, NFR-7
- **Prevents:** one student reading or changing another student's set.
- **Rule:**
  - Every repo function for owned data takes `owner_id` and filters on it.
  - A set that belongs to someone else gets the same `404 not_found` as one that does not exist.
  - Routes get the user only from `identity`'s `current_user` dependency, never from the request body.
  - A two-user test covers every owned route.
  - **Built in Story 1.5** (*added 2026-12-15*). The `two_students` fixture in `backend/tests/conftest.py` gives students A and B, each with their own logged-in `TestClient`; its docstring shows the pattern (B gets `404 not_found` for A's data). Its first test checks that `GET /api/me` answers each student with only their own username. No owned table exists yet, so the repo rule first applies in Epic 2.

### AD-11: Sessions live in the database, behind an HttpOnly cookie

- **Binds:** FR-1 to FR-3, NFR-7
- **Prevents:** an auth secret the examiner must configure; a logout that does not end the session; a redirect loop on a stale cookie.
- **Rule:**
  - **Log-in.** Log-in creates a random 32-byte token. The client gets it in the `session` cookie (HttpOnly, SameSite=Lax, Path=/, Max-Age 30 days). The DB stores only its SHA-256 hash and expiry. Log-out deletes the row.
  - **Passwords.** Hashed with `bcrypt`, used directly. A password over 72 UTF-8 bytes is rejected with `password_too_long`.
  - **Usernames.** Uniqueness is on `username_key = username.casefold()`, stored in its own column. There are no roles and no JWTs.
  - **Failed log-in.** A wrong username or password gets `401` with code `invalid_credentials`, the same response for both.
  - **Expired session.** Any `401` from the backend also clears the cookie. The client then goes to `/logg-inn?utlopt=1`. This rule does not apply to the log-in request (`POST /api/auth/login`), whose `401` is shown as the log-in error on the same page. *Changed 2026-12-14 at the epics step: a failed log-in also answers 401, so without this exception the log-in page would redirect to itself with the wrong message. The spine named no auth paths before; `POST /api/auth/login` is the name used from here on.*
  - **Frontend check.** `src/proxy.ts` (Next 16's name for middleware) only redirects protected pages to `/logg-inn` when there is no cookie. Its matcher excludes `/api`, `/_next` and `/fonts`. `/logg-inn` and `/registrer` call `GET /api/me` and go to `/` on 200.
  - **Built in Story 1.4** (*added 2026-12-15*). Sign-up starts a session the same way as log-in (FR-1). `GET /api/me` and every route that needs the student use identity's `current_user` dependency (`modules/identity/deps.py`); a missing, unknown or expired session gives `401 not_authenticated`. `POST /api/auth/logout` answers `204` and clears the cookie also when there is no session. The cookie helpers live in `core/cookies.py`, because the one error handler in `core` clears the cookie on every `401 not_authenticated`; a `401 invalid_credentials` from log-in clears nothing, so a wrong password typed in a second tab does not log the student out (code review). An ended session's row is deleted when `current_user` finds it. `src/proxy.ts` protects every page except `/logg-inn` and `/registrer`. Two changes to the rules above, found while building: (1) the "already logged in?" check on `/logg-inn` and `/registrer` calls `GET /api/me` with `redirectOn401: false`, because otherwise a visitor who never logged in would be sent to `/logg-inn?utlopt=1` and told the session ended; (2) after log-in, sign-up, log-out and a 401 the browser does a full page load (`window.location`) instead of a client-side route change, because the Next.js client router can keep the redirect to `/logg-inn` it saw before the cookie existed, and a full load drops all student data from memory. Logged-in pages show their content only after `GET /api/me` answered 200, hide it before the browser stores the page in its back-forward cache (`pagehide`), and check again on `pageshow` with `persisted` (FR-2).
  - **Changed in Story 1.5** (*2026-12-15*). `src/proxy.ts` no longer protects "every page except the guest pages". It protects the logged-in pages listed in `src/lib/routes.ts` (`PROTECTED_PAGES`, now only `/`; an entry ending in `/*` covers the addresses below it). Every other address goes through, so an unknown address shows the not-found page also to a visitor who is logged out, with «Til innlogging» (UX-DR52). Why: the proxy cannot know which addresses exist, and redirecting unknown ones to `/logg-inn` hid the not-found page. A Vitest test fails if a `page.tsx` is neither a guest page nor in the list, so a later story cannot forget to protect its page. The not-found page asks `GET /api/me` with `redirectOn401: false` to choose its button. If `GET /api/me` fails with anything other than a 401, logged-in pages show the crash fallback with «Prøv igjen» (runs the check again) and «Til hjem». No `next` parameter after log-in yet: `/` is the only protected page.

### AD-12: Completions are idempotent, and progress is derived from them

- **Binds:** FR-22 to FR-29, NFR-11
- **Prevents:** double XP on reload or retry; XP or streak lost when a set is deleted; time-zone errors at midnight or DST.
- **Rule:**
  - **Attempt id.** The frontend creates one `attempt_id` (UUID) when a quiz or round starts, and sends it with the single completion `POST`. `completions.attempt_id` is unique. A repeat, including a race on the unique key, returns the stored result.
  - **Quiz.** A quiz `POST` carries exactly one answer per item, or the server answers `answers_mismatch`. The server scores it, and XP = 10 × correct.
  - **Round.** A round `POST` carries the attempt id only, and gives 0 XP.
  - **Stored per row.** `completed_at` (UTC) and `oslo_day` (the `Europe/Oslo` date at that moment, from `core.clock.oslo_today()`). `set_id` is nullable with `ON DELETE SET NULL`.
  - **Derived values.** Total XP, counting days, the streak and the 7-day strip are computed from `completions` and never kept as counters.
  - **Practice does not call progress.** The completion `POST` returns `CompletionResult` with no progress object. It carries `first_today: bool`, true when this is the student's first counting completion of the current `Europe/Oslo` day; practice owns `completions`, so it can tell this itself. The end screen calls `GET /api/progress` after the `POST` for total XP and streak, and shows the «+1» streak badge only when `first_today` is true. The frontend never computes the streak (AD-2). *Story 3.1 build (2026-12-15): `first_today` is derived, not stored: true when no other completion of the same owner and `oslo_day` sorts earlier by `(completed_at, attempt_id)`. A repeat `POST` therefore returns the same value as the first call (readiness finding M3), and no extra column is needed. A repeat is answered from the stored row before the set is looked at, so a retry after the set was deleted still works.* *Changed 2026-12-14 at the epics step: returning `Progress` from the completion would make practice call progress while progress reads practice's completions, a cycle in the slice graph.*
  - **Quiz scoring and the XP cap.** *Story 3.3 build (2026-12-15):* the quiz `POST` carries `answers: [{item_id, picked_index}]`, one per item. A stored attempt is looked up first, then the set is checked, then the answers: a missing, extra, duplicate or unknown `item_id`, or a pick outside 0-2, is `400 answers_mismatch` and stores nothing. Score is counted against the stored `correct_index`; XP is 10 x correct, but per set per Oslo day only the first 3 quiz completions earn XP (counted over stored quiz completions of the same owner, set and `oslo_day` that sort before this one by `(completed_at, attempt_id)`, so a repeat returns the same XP); later ones store the score with 0 XP. A completion whose set was deleted has `set_id` NULL and never counts as the same set. `progress` (`GET /api/progress`, `total_xp` = SUM of `completions.xp`) reads through `practice`'s service; practice never imports progress. `ItemOut` carries the item `id` so answers can name items.
  - **Streak and counting days.** *Story 3.4 build (2026-12-15):* `progress.service.get_progress` reads the set of the student's distinct `oslo_day` values through `practice.service.counting_days` and computes `streak_of(days, today)` (today if it counts, else yesterday, else 0) with `today = clock.oslo_today()`; `last_7_days` is the 7 Oslo days ending today, oldest first. Because each completion stores its Oslo day, summer-time days need no special code; tests freeze the clock around Oslo midnight on both DST change days. The first-step line on home is shown when `Progress` has no XP, no streak and no counted day in the strip (no extra field).
  - **End screen.** After a successful completion the page replaces its URL with `?fullfort=1`. Loading a round or quiz page with that flag redirects to `/studiesett/{id}`.
  - **Abandoned.** An abandoned quiz or round sends nothing.

### AD-13: Settings come from `.env`, and an empty key means test mode

- **Binds:** NFR-1, NFR-2, FR-8, FR-16
- **Prevents:** a crash or a half-on AI mode when the key is missing; secrets in the frontend bundle; a privacy notice that shows the wrong mode.
- **Rule:**
  - The backend reads all settings through one `pydantic-settings` class in `core/settings.py`.
  - An empty or missing `OPENROUTER_API_KEY` means test mode only, with no error.
  - The frontend learns the mode only from `GET /api/mode`.
  - Compose passes `.env` to `backend` only. No secret uses the `NEXT_PUBLIC_` prefix.
  - `.env` is gitignored. `.env.example` is committed with an empty key. Every other setting has a working local default.

### AD-14: Errors travel as codes; the frontend owns the Norwegian text

- **Binds:** FR-1, FR-9, NFR-7, NFR-9, NFR-11, NFR-12
- **Prevents:** the same error shown with two texts; a missing text for a new code; stack traces reaching the user.
- **Rule:**
  - **Body.** Every 4xx or 5xx body is `{"error": {"code": ErrorCode, "field": str | null, "params": {str: number} | null}}`, set in one place in `core` (`register_error_handlers` in `core/errors.py`). `field` names the form field. `params` carries only numbers, such as limits and counts.
  - **Codes.** `ErrorCode` is a `StrEnum` in `core/errors.py` and appears in the OpenAPI schema. The frontend's `src/lib/errors.ts` is a `Record<ErrorCode, string>` of EXPERIENCE.md texts, so the type check fails if a text is missing.
  - **Validation errors.** FastAPI validation errors map to `invalid_input` with `field` set.
  - **No prose.** The backend never returns user-facing prose, paths or traces.
  - **Sign-up codes** (Story 1.3, `POST /api/auth/register`): `username_invalid`, `password_too_short`, `password_too_long` and `passwords_differ` with status 422, and `username_taken` with 409, each with the form `field` it belongs to. Checks stop at the first problem, in form order. *Added 2026-12-15 in Story 1.3: the epics named the codes but not their status.*
  - **Log-in code** (Story 1.4): `invalid_credentials` with status 401 and no `field`, the same body for a wrong username and a wrong password. A password over 72 UTF-8 bytes also gets it (bcrypt cannot check it, and sign-up never accepted it). *Added 2026-12-15 in Story 1.4.*
  - **No 403 or 429 codes in v1.** Nothing answers 403, and rate limiting is out of scope (see "Deferred"), so no code was added for them; an unmapped 4xx still becomes `invalid_input`. *Decided 2026-12-15 in Story 1.4, which closes readiness finding M4: both named codes are now used, `not_authenticated` by `current_user` and `server_error` by the crash handler.*
  - **Add-notes codes** (Story 2.1, `POST /api/study-sets`): `name_too_long` (field `name`), `text_empty` and `text_too_long` (field `text`, `params.n` = the word count) with status 422, and `no_items` (422, no field) when test mode can make no item. Checks stop at the first problem in form order (name, then text, then the generator). A study set id that is not a UUID gives `404 not_found`, like an unknown one. The frontend keeps the two-line texts (what is wrong, what to do) in `notesErrorLines` in `src/lib/errors.ts`; `errorTexts` holds the same text as one line. *Added 2026-12-15 in Story 2.1.*
  - **Deviation from AD-5 step 1 in Story 2.1, partly closed in 2.3.** `POST /api/study-sets` takes a JSON body `{name, lang, text}`, because PDFs (multipart) arrive in Story 2.4; that story changes the body to multipart. Since Story 2.3 it answers `202 {id}` and makes the set in the background, as AD-5 says, with an optional `Idempotency-Key` header (a missing header means no deduplication; a key over 100 characters gives `invalid_input`). *Added 2026-12-15 in Story 2.1, updated in Story 2.3.*
  - **Story 2.3 details.** `GET /api/study-sets/{id}/status` returns `SetStatus {id, name, status, ai_mode}`; the making screen polls it every 2 s. The job deletes a set only when no item can be made (the dry run makes that very rare); on an unexpected error it logs and leaves the set `making` for startup recovery, so a transient error never deletes the student's notes. Startup recovery assumes one backend process (v1 runs one). `SetStatus` also carries `created_at`, so a reload shows the same «Har ventet» time. A replayed key is still validated against the body; the form stores its key with a fingerprint of name, language and text, so changed notes get a new key. The polling screen waits out a lost connection or up to five 5xx answers in a row. `409 set_not_ready` has its own error code. The add-notes form removes the stored key after success and after any answered 4xx (nothing was saved); a lost response or a 5xx keeps it. *Added 2026-12-15 in Story 2.3.*
  - **Story 2.4 details (deviation from AD-5).** `POST /api/study-sets` takes `multipart/form-data` (`name`, `lang`, `text` or `file`, header `Idempotency-Key`) instead of JSON, because a PDF must be sent. A file wins over text; an empty file part (no file chosen) counts as no file. The backend reads at most 10 485 761 bytes of the file in memory and never stores it; `413 file_too_large` (any HTTP 413 maps to this code) and `422 too_many_pages` (`params.n`) are new codes; a PDF that cannot be read answered `422 invalid_input` on field `file` until Story 2.5 (see the next entry). pypdf needs `cryptography` to open AES-protected PDFs, so it is pinned too. The Next.js rewrite's body limit is raised to 15 MB (`experimental.proxyClientMaxBodySize`) so an 11 MB file reaches the backend's own check. The client fingerprint for the idempotency key covers the file name, size and last-modified time. *Added 2026-12-15 in Story 2.4.*
  - **Story 2.5 codes (PDF read problems).** All are `422` on field `file`: `not_pdf` (the file does not start with `%PDF-`), `pdf_encrypted` (does not open with an empty password; one that does is read normally), `pdf_damaged` (any other pypdf failure, also a PDF with zero pages) and `pdf_no_text` (no page has text, i.e. scanned), and `no_file` (the PDF tab was used and no file came). Order of the checks, first failure only: name length, file chosen or text present, file size, PDF type, encryption, page count, text content, word limit, test-mode dry run. *Deviation: `no_file` needs to know which tab the form was on, so the multipart form has an optional `source` field (`pdf` or `text`). Only `source=pdf` with no file gives `no_file`; without `source` no file and no text still gives `text_empty`. The browser still checks «no file chosen» itself and sends no request; the code is the server-side backstop. A zero-page PDF counts as damaged, not scanned, because «Den ser ut til å være skannet» would be wrong for it. Added 2026-12-15 in Story 2.5.*
  - **Generic codes.** `not_authenticated` (401 without a valid session; text = the session-ended text «Du er logget ut. Logg inn for å fortsette.»), `server_error` (500, any unhandled exception, logged to stdout; text = the crash-page text), `not_found` (404, also 405) and `invalid_input` (validation errors). *Added 2026-12-15 in Story 1.1: readiness finding M4 left the 401 and 500 names open; the architecture review drafts' `internal` was renamed `server_error` to say what it is.*

### AD-15: Tests never touch the network or the real database

- **Binds:** NFR-3, NFR-9, FR-4, FR-17 to FR-19, FR-26, FR-27, FR-29
- **Prevents:** tests that need a key, a running Postgres or today's date; schema features that work on only one of the two databases.
- **Rule:**
  - **Merge gate.** One documented command runs the backend pytest and the frontend Vitest in containers, with no key and no network. It exits non-zero if any test fails, and all tests must pass before merging.
  - **Backend tests.** They run on SQLite in memory (`StaticPool`, `PRAGMA foreign_keys=ON`). `pytest-socket` runs with `--disable-socket --allow-unix-socket`.
  - **Fake OpenRouter.** An `httpx.MockTransport` replays recorded responses from `backend/tests/fixtures/openrouter/`.
  - **Clock.** Time comes only from `core/clock.py` (`now()`, `monotonic()`, `oslo_today()`), which a `fake_clock` fixture swaps.
  - **Portable models.** Models use only types that behave the same on Postgres and SQLite. A UTC-aware `DateTime` type is used, and there are no `JSONB`, `ARRAY`, `citext` or Postgres-only functions. A test checks that there is exactly one Alembic head.
  - **Second tier.** End-to-end and automated accessibility checks (Playwright + axe, NFR-9) run in the official Playwright image against a separate compose project with an empty key. They run for UI stories and before submission. *Decided 2026-12-15 in Story 1.2:* the command is `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` (project `ai-study-buddy-e2e`). It starts its own `db`, `backend` and `frontend` with an empty key and no `.env`, on an `internal` network with no published ports and no internet, plus an `e2e` service built from `e2e/` on `mcr.microsoft.com/playwright:v1.66.0-noble`. Screenshots go to the gitignored `.screenshots/`. A UI story merges only when both this command and the one test command pass (changed in the Story 1.2 code review, so browser-level accessibility checks are part of the merge gate for UI work).
  - **Traceability.** Every test names the FR, NFR or AD it covers. *Changed 2026-12-15 in the Story 1.1 code review: tests of core rules (error contract, clock, migrations) have no FR or NFR, so they name their AD; AD-14's "one exception handler" became "one place in `core`", because FastAPI needs one handler function per exception type.*
  - **The one test command** is `docker compose -f compose.test.yml up --build --abort-on-container-failure`: its own Compose project with two services, `backend-test` and `frontend-test`, both with `network_mode: none`. It exits non-zero if either container fails. *Decided 2026-12-15 in Story 1.1.*
  - **Linters and formatters** run inside the same command: ruff (lint and format check) for the backend, ESLint (`eslint-config-next`) and Prettier (`--check`) for the frontend, next to `tsc --noEmit`. *Decided 2026-12-15 in Story 1.1: readiness finding M2 said no linter or formatter was chosen.*

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | Python `snake_case` modules and functions, `PascalCase` models. DB tables plural `snake_case`. TS components `PascalCase.tsx`, each with a sibling `PascalCase.module.css`. Frontend routes in Norwegian (EXPERIENCE.md); API paths in English with plural nouns. |
| IDs | UUID v4 for every public id. Never sequential ids in URLs. |
| JSON | `snake_case` keys, the same as the Pydantic schemas. Frontend types are generated from the OpenAPI schema with `openapi-typescript` into `frontend/src/lib/api/schema.d.ts`. The file is committed, and its script exports the schema without a running server. No hand-written API types. |
| API calls | Pages are client components. All calls go through `src/lib/api/client.ts` to relative `/api`. No server-side fetching and no Server Actions. |
| Dates | Timestamps in ISO 8601 UTC with `Z`. Calendar days as `YYYY-MM-DD` in Europe/Oslo. |
| Language | `nb`, `nn` or `en`, stored per set, default `nb`. The frontend uses it for `lang`. The backend fills in the default name (FR-7). |
| DB changes | Only through Alembic migrations in `backend/migrations/`. The backend container runs `alembic upgrade head`, then the seed, then `uvicorn`. No `create_all` outside tests. |
| Seeding | `python -m app.seed` is idempotent. It creates the test user, and the sample set through the same save path as the job, with cause `sample`, reading from `/sample-notes` (setting `SAMPLE_NOTES_DIR`). The sample set is made when the test user has no study set, so a deleted sample set comes back at the next start (accepted, review L-10) and a half-finished start repairs itself. The test app never runs the seed. |
| Sample notes | One `sample-notes/` folder at the repo root (NFR-4), mounted read-only into the backend at `/sample-notes`. Seed and tests use it. |
| Styling | Plain CSS: CSS Modules per component, plus one `src/styles/tokens.css` that mirrors the DESIGN.md frontmatter tokens as custom properties. No Tailwind and no UI library. Native elements come first. Fonts are self-hosted WOFF2 files in `public/fonts/`. |
| Text | All UI text in Norwegian Bokmål, in the frontend. User content is rendered as plain text, never as HTML. |
| Logging | Python `logging` to stdout (`docker compose logs`). Generation logs time, cause, model and prompt version. Never notes text, passwords, tokens or the key. |
| Sync code | Backend routes and services are plain `def` (sync SQLAlchemy, sync `httpx`). No `async def` in modules. |

### Shared API shapes

Field names are binding; the code owns the rest of the endpoint list.

| Shape | Fields |
| --- | --- |
| `Me` (`GET /api/me`) | `id`, `username` |
| `Mode` (`GET /api/mode`) | `ai_mode: bool` |
| `SetStatus` | `id`, `name`, `status: making \| ready`, `ai_mode` |
| `SetSummary` (home list) | `id`, `name`, `created_at`, `item_count`, `cause` |
| `SetDetail` | `SetSummary` + `lang`, `items[]` |
| `Item` | `id`, `position`, `question`, `options: [str, str, str]`, `correct_index`, `quote`, `page_no: int \| null` |
| `Progress` (`GET /api/progress`) | `total_xp`, `streak`, `today_counted`, `last_7_days: [{day, counted}]` |
| `CompletionResult` | `kind: quiz \| round`, `correct`, `total`, `xp_earned`, `first_today: bool` |

*Changed 2026-12-14 at the epics step: `SetStatus` gained `name`, because the making screen shows the set name and polls only this route. `CompletionResult` lost `progress` and gained `first_today` (AD-12), so practice does not call progress.*

## Stack

| Name | Version |
| --- | --- |
| Docker Desktop (Compose v2.24+ for optional `env_file`) | current |
| PostgreSQL (image `postgres:18.7`) | 18.7 |
| Python (image `python:3.13-slim`), uv | 3.13 |
| FastAPI + python-multipart | 0.168 / 0.0.34 |
| Uvicorn | 0.57 |
| Pydantic / pydantic-settings | 2.14 / 2.16 |
| SQLAlchemy (sync) + psycopg 3 | 2.1 / 3.3 |
| Alembic | 1.20 |
| httpx | 0.29 |
| pypdf (exact pin) | 7.4.0 |
| bcrypt | 5.1 |
| tzdata | 2026.6 |
| pytest + pytest-socket | 9.2 / 0.8 |
| Node.js (image `node:24-alpine`), @types/node | 24 LTS |
| Next.js (App Router) + React | 16.5 / 19.3 |
| TypeScript (stay on 5.x) | 5.9 |
| openapi-typescript | 7.13 |
| Vitest | 5.1 |
| Playwright + @axe-core/playwright (official Playwright image) | 1.66 / 4.14 |

## Structural Seed

```mermaid
flowchart LR
  subgraph host[Student's machine]
    B[Browser, PC or phone on same Wi-Fi]
    subgraph compose[docker compose]
      FE[frontend\nNext.js :3000\npublished]
      BE[backend\nFastAPI :8000\ninternal]
      DB[(db\nPostgres 18.7\nvolume pgdata)]
    end
  end
  OR[OpenRouter API\nonly if key set]
  B -->|HTTP :3000| FE
  FE -->|rewrite /api/*| BE
  BE --> DB
  BE -.->|HTTPS, ZDR| OR
```

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ study_sets : owns
  study_sets ||--|{ note_pages : "made from"
  study_sets ||--o{ items : contains
  users ||--o{ completions : earns
  study_sets |o--o{ completions : "set null on delete"
```

```mermaid
stateDiagram-v2
  [*] --> making: POST passed checks + dry run (202)
  making --> ready: job saved items and cause
  making --> ready: startup recovery in test mode
  making --> [*]: deleted before ready (job saves nothing)
  ready --> [*]: deleted (pages and items removed, completions kept)
```

```text
.
  docker-compose.yml        # examiner path: db, backend, frontend
  compose.dev.yml           # dev override: mounts, reload, next dev
  .env.example
  sample-notes/             # NFR-4 files, mounted into backend
  backend/
    pyproject.toml uv.lock Dockerfile
    migrations/             # Alembic
    app/
      main.py seed.py
      core/                 # settings, db, errors, clock
      modules/
        identity/ notes/ study_sets/ practice/ progress/
        generation/         # service, checker, test_mode, openrouter, prompts/v<N>.md
    tests/
      fixtures/openrouter/ golden/
  frontend/
    package.json Dockerfile next.config.ts
    public/fonts/
    src/
      proxy.ts              # cookie-presence redirect only
      app/                  # Norwegian routes
      modules/<slice>/      # views and components per slice
      components/ui/        # shared UI components (used by 2+ slices)
      lib/api/              # client.ts + generated schema.d.ts
      lib/errors.ts
      styles/tokens.css
  e2e/                      # Playwright + axe (second tier)
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| FR-1 to FR-3 accounts, test user | `identity`, `seed.py` | AD-10, AD-11, AD-14, Seeding |
| FR-4 own data only | every slice's `repo.py` | AD-10 |
| FR-5, FR-6, FR-9 upload, paste, errors | `notes` | AD-4, AD-5, AD-14 |
| FR-7, FR-12 name, language | `study_sets` | Language convention |
| FR-8 privacy notice | frontend `legg-til` | AD-13 (`/api/mode`) |
| FR-10, FR-11, FR-17 item rules, quotes, checker | `generation/checker` | AD-6, AD-7 |
| FR-13, FR-15 counts, making screen | `study_sets`, `generation`, frontend `lager/[id]` | AD-5, AD-9 |
| FR-14, FR-20 generation label | `study_sets.cause`, frontend `components/ui/generation-label/labels.ts` | AD-9 |
| FR-16, FR-18 AI mode and fallback | `generation/service`, `generation/openrouter` | AD-6, AD-8, AD-9, AD-13 |
| FR-19 test mode | `generation/test_mode` | AD-6, AD-7, AD-15 |
| FR-21, FR-22 flashcards | frontend `studiesett/[id]/kort`, `practice` | AD-2, AD-12 |
| FR-23 to FR-25 quiz, result, XP | frontend `studiesett/[id]/quiz`, `practice` | AD-2, AD-12 |
| FR-26 to FR-28 counting days, streak, home | `progress`, frontend `/` | AD-2, AD-12 |
| FR-29 delete set | `study_sets` | AD-3, AD-5, AD-12 |
| NFR-1, NFR-2 setup and config | compose files, `.env.example` | AD-1, AD-13 |
| NFR-3, NFR-9 tests and a11y checks | `backend/tests`, frontend tests, `e2e/` | AD-15 |
| NFR-6, NFR-7 privacy and security | `core`, `identity`, `generation/openrouter` | AD-8, AD-10, AD-11, AD-14 |
| NFR-8, NFR-12 devices, language | frontend | AD-1, Styling and Text conventions |
| NFR-10, NFR-11 speed, no crash pages | whole app | AD-1 (production build), AD-5, AD-12, AD-14 |

## Deferred

| Item | Why it can wait |
| --- | --- |
| Legal points (OQ-3) | They do not change the architecture. Only own or made-up notes are used until they are answered. |
| 800-word threshold (OQ-5) and exact test-mode rules (addendum §1.3) | Rule values, fixed in the test-mode story and its golden files. |
| Endpoint paths beyond those named | The code and its OpenAPI own them, within the shapes above. |
| Polling interval and making-screen timing | UX detail for the making story, within AD-5. |
| Public hosting, HTTPS, backups, CI | v1 is local only (PRD 6.2). The container test command (AD-15) is the gate before merge. |
| Backup model (FR-16 Could) | The adapter already accepts an optional second model id. |
| Rate limiting, CSP, client data-fetching library | Local, single-user scale in v1. They can be added without breaking any AD. |
