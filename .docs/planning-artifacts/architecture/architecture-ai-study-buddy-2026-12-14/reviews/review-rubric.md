---
title: "Rubric review: ARCHITECTURE-SPINE.md (AI Study Buddy)"
reviewed: ARCHITECTURE-SPINE.md (draft, 2026-12-14)
context: .memlog.md, prd.md, addendum.md, EXPERIENCE.md
date: 2026-12-14
reviewer: rubric walker (subagent)
---

# Rubric review: Architecture Spine

## Verdict

The spine is a strong draft. The domain rules (AD-2 to AD-12) are concrete, enforceable and well aimed at the places where AI-built stories would drift. The weak part is the **operational envelope**: how the stack starts, in what mode, with which healthchecks, volumes and host tools, and where the tests run. That part is under-decided, and some of it contradicts the PRD (NFR-1) and the spine's own prerequisites. Fix the 2 critical and 5 high findings before epics and stories are written.

## Checklist walk

| Check | Result |
| --- | --- |
| Fixes the real divergence points for the level below | Mostly. Missed: the error shape for field errors, the shared API shapes, how the frontend learns the current mode, the idempotency-key storage, `few_items_reason` values, the mapping from failure to cause, the seed formula's types. |
| Every AD Rule is enforceable and prevents its divergence | Mostly. AD-5 contradicts EXPERIENCE.md (a set that is still making). AD-7's formula is ambiguous. The "no cycles" rule is broken by `core` ↔ `identity`. AD-15 conflicts with the Playwright e2e tests. |
| Nothing under Deferred lets two units diverge | No. "Endpoint list and payload fields" and "Production build" both hide shared decisions (H-4, M-6). |
| Named tech is verified current | Checked against PyPI and npm on 2026-12-14: every listed version is current except pypdf (7.4.0 is out, 7.3.1 is pinned on purpose). Next 16 file convention and the postgres:18 volume layout are not reflected (H-3, M-12). `python-multipart` is missing. `uv` and Docker have no version. |
| Covers all FR/NFR of the PRD | All FRs are mapped. NFR-4, NFR-5 and NFR-10 have no row in the capability map. **NFR-1 is contradicted** (C-1). |
| Every dimension is decided, deferred or an open question | No. Startup order and healthchecks, published ports, the volume path, the examiner run versus the dev run, where tests run, a missing `.env`, and line endings are all undecided (C-2, H-1 to H-3). There is no Open Questions section. |
| Over-engineering for easy-medium | Mild. The ports-and-adapters part is justified. Playwright inside Docker, committed OpenAPI codegen without a drift check, and an Idempotency-Key protocol are heavier than they need to be (M-14). |
| Internal consistency | Several gaps: the state diagram, the tree versus Seeding, AD-8 versus AD-13, AD-5 versus EXPERIENCE.md, and the dependency graph versus the "no cycles" rule. |

## Findings

### Critical

**C-1. The spine contradicts PRD NFR-1, and nothing records this.**
NFR-1 says: "no Docker, no separate database server". The spine binds NFR-1 but requires Docker Desktop and a Postgres server (AD-1). The memlog says "PRD NFR-1 to be updated with the reason", but the spine has no Open Questions section or list of PRD changes, so the conflict is invisible to the stories and to the examiner. CLAUDE.md requires deviations to be written into the document with a reason, and traceability is the 30 % criterion.
*Fix:* Add a section "PRD changes required by this spine" (or an Open Questions section) to the spine. It should list NFR-1 (Docker and Postgres replace "no Docker, no DB server") with the reason: Steffen chose it, see memlog. Update PRD NFR-1 and the change log (section 9) in the same PR. NFR-1's "prerequisites with versions" then needs a minimum Docker version (see M-15).

**C-2. The commands need Node on the host, but the prerequisites say Docker only.**
The Commands convention makes root `package.json` scripts (`npm run setup`, `npm start`, `npm test`) the only entry points. The memlog says "Prereqs: Docker Desktop (+ git). Node/Python not needed on the host". An examiner with only Docker cannot run `npm` at all, so UJ-3 fails at step 1.
*Fix:* Pick one option and write it into the Commands convention:
(a) List Node 24 LTS as a host prerequisite. This is the simplest option, because the Playwright tests probably need host Node anyway (H-5).
(b) Make the documented commands plain `docker compose …` lines. Keep the npm scripts as optional shortcuts.

### High

**H-1. Startup order and healthchecks are undecided.**
The backend entrypoint runs `alembic upgrade head` → seed → uvicorn. On a first `docker compose up`, Postgres is still initialising, so the migration fails and the backend exits or crash-loops. This is the examiner's very first experience. AD-1 names the three services but not the order they start in.
*Fix:* Add to AD-1: "`db` has a healthcheck (`pg_isready -U $POSTGRES_USER`). `backend` uses `depends_on: db: condition: service_healthy`. `frontend` uses `depends_on: backend`. The backend has its own healthcheck on `GET /api/health`. The migration and the seed run in that order, and the start fails loudly if either fails."

**H-2. The examiner run and the dev run are the same thing, and dev mode is fragile.**
Deferred says "Compose services run in dev mode with source mounted" (`next dev`, `uvicorn --reload`). That is what the examiner and the phone tests will run. Known problems:
- A bind mount of `./frontend` hides the image's `node_modules`. Musl and glibc binaries clash if the host has its own `node_modules`.
- Next 16 dev blocks dev resources and hot reload for origins that are not localhost unless `allowedDevOrigins` is set. That is exactly the phone-over-LAN case in NFR-8.
- The first visit to each route compiles it, so NFR-10's "1 second" is not met.
- File watching on Windows needs polling.

The deferral lumps "production build" together with "public hosting", but they are different decisions.
*Fix:* Decide this in AD-1, not in Deferred. Either:
(a) `docker-compose.yml` builds images that copy the source and run `next build && next start` and `uvicorn` without reload. A `compose.dev.yml` override adds the bind mounts and hot reload for the group.
(b) Keep dev mode, but fix the anonymous volume `/app/node_modules`, `allowedDevOrigins` for private LAN ranges, `HOSTNAME=0.0.0.0`, and `WATCHPACK_POLLING=true`.

Option (a) is safer for criterion 6.

**H-3. The volume and port layout is undecided, and the Postgres 18 data path is a trap.**
The Structural Seed names a volume `pgdata` but no mount path. From version 18, the official `postgres` image stores data under `/var/lib/postgresql/18/docker`, and its volume is `/var/lib/postgresql`. Older guides, and AI agents trained on them, mount `/var/lib/postgresql/data`. In 18 that mount fails at startup or does not persist data. The spine also does not say which ports are published to the host. If `5432` and `8000` are published, they clash with a local Postgres or another dev server, and the backend can be reached by the LAN without going through the single origin.
*Fix:* Add to AD-1:
- "Volume `pgdata` is mounted at `/var/lib/postgresql` (Postgres 18 layout)."
- "Only `frontend:3000` is published. `db` and `backend` are reachable only on the Compose network."
- "`docker compose down -v` resets all data, and the README says so."

Pin the image as `postgres:18.7` so it matches the Stack table.

**H-4. A shared API shape needed by many stories is deferred.**
"Endpoint list and payload fields: the code and its OpenAPI own them." OpenAPI codegen only helps after the backend exists. Several shapes are used by stories that will be built separately:
- the study-set summary (name, created_at, item_count, cause, few_items_reason, lang, status), used by home, the set page, the round, the quiz and the making screen
- the progress summary (total_xp, streak, today_is_counting_day, last_7_days), returned by both completion POSTs and by home
- the item shape, including whether `correct_index` is sent to the client (FR-23 needs instant feedback)
- how the frontend learns the current mode. FR-8's privacy notice and the making screen's "max wait (AI mode only)" depend on it, but AD-13 keeps all settings server-side.

If these are left open, the frontend and backend stories will each invent their own.
*Fix:* Add a short "Shared API shapes" convention that names these four, with their field lists, as Pydantic schemas in one place (`backend/app/core/schemas.py`, or in the owner's `schemas.py`). Add `GET /api/mode → {"ai_mode": bool}`, which never returns the model or the key. State in AD-2: "Items are sent with `correct_index`. Per-answer feedback is local. The server re-scores the full answer list on completion."

**H-5. Where the tests run is undecided, and AD-15 conflicts with the e2e tests.**
`npm test` "wraps docker compose", but:
- Playwright does not support Alpine, so it cannot run in `node:24-alpine`.
- Playwright e2e tests need the full running stack, so they touch the real Postgres and use sockets. That contradicts AD-15 ("never touch the network or the real database").
- The spine does not say whether the e2e backend runs with an empty key, as NFR-3 requires.

The backend test dependencies (pytest, pytest-socket) also have to be in the image, or `docker compose run` has nothing to run.
*Fix:* Split AD-15 into two tiers.
- **Unit and integration** (pytest on SQLite plus Vitest). These are the merge gate, and they run in the backend and frontend containers (dev dependency group installed in the image).
- **e2e and a11y** (Playwright plus axe). These run on the host, or in the `mcr.microsoft.com/playwright` image, against a separate Compose project (`-p studybuddy-test`) with its own throwaway DB volume and `OPENROUTER_API_KEY=` forced empty.

State which tier `npm test` runs. Also consider M-14 (lighter a11y checks).

### Medium

**M-1. AD-5 contradicts EXPERIENCE.md for a set that is still making.**
AD-5.4 says set routes show only `ready` sets, so a `making` set gives 404. EXPERIENCE.md (line 251) says that opening a set, round or quiz that is still being made redirects to `/lager/{id}`. The frontend cannot tell "still making" from "not found".
*Fix:* "Set routes return `409 {"error":{"code":"set_not_ready"}}` for an owned set in `making`. The frontend redirects to `/lager/{id}` on that code. Lists still show only `ready` sets."

**M-2. Field-level validation errors cannot be expressed.**
AD-14 allows only `{"error":{"code"}}`, and every validation error becomes `invalid_input`. FR-1 needs a message next to the field, and NFR-9 needs every error tied to its field. Stories will either duplicate the username and password rules in the frontend, which then drift, or invent their own error shapes.
*Fix:* Extend the shape to `{"error":{"code":"…","field":"username"|null}}`. Give the codes per rule (`username_taken`, `username_invalid`, `password_too_short`, `name_too_long`, …). The frontend may pre-validate, but it maps server codes as the source of truth.

**M-3. The storage of the idempotency key is undecided.**
AD-5.2 requires a repeated `Idempotency-Key` to return the same set, but it does not say where the key is stored, how it is scoped, or who makes it.
*Fix:* "`study_sets.idempotency_key` (UUID, nullable) has a unique constraint on `(owner_id, idempotency_key)`. The frontend makes one key when the add-notes form mounts, and makes a new one after a 4xx." Or simplify (see M-14).

**M-4. AD-7's seed formula is ambiguous.**
`sha256(...)` gives bytes or a hex string, so `seed + item_index` is a type error or means different things in different stories. "Normalised notes text" does not say which normalisation (the quote matching in addendum §1.2, or the line endings in §1.3), nor how pages are joined. `item_index` before or after dedup and the cap is also open. The golden files depend on every one of these choices.
*Fix:* "`seed_int = int(sha256(page_texts_joined_by('\f'), after NFC and \n line endings).hexdigest(), 16)`. Options for the item at final index i (after dedup and the cap) are shuffled with `random.Random(seed_int + i)`. The seed is stored as hex."

**M-5. `few_items_reason` is not a closed list, and it is AI-only.**
AD-9 sets `few_items_reason` only for AI sets with 1–9 items. FR-13 also requires a reason for short notes in test mode and for the sample set (UJ-3's edge case). Its values are not listed, so `labels.ts` cannot map them.
*Fix:* Make it a closed enum (`short_notes`, `few_passed_checker`) that applies in every mode. Map it in `labels.ts` next to `cause`.

**M-6. The mapping from failure to cause is not fixed.**
AD-8 lists the failure classes and AD-9 lists the causes, but nothing maps one to the other: 429 or 5xx after the retry, no ZDR provider (404 or 400), error-in-200, `finish_reason: length`. Two stories (the adapter and the label) will guess differently. Startup recovery also always sets `timeout`, even when no key is set, which gives a misleading label.
*Fix:* Add a table to AD-9:

| Failure | Cause |
| --- | --- |
| no key | `no_key` |
| 401, 402, 403, 404, no matching provider, or 429/5xx after the retry | `ai_refused` |
| deadline passed | `timeout` |
| 0 items after the checker, unparseable output, `length`, a refusal, or an error-in-200 | `no_usable_items` |

Startup recovery sets `no_key` when the key is empty, and `timeout` otherwise.

**M-7. The dependency graph breaks its own "no cycles" rule (core ↔ identity).**
`core` holds the `current_user` dependency, which must read `sessions` (owned by identity). Identity uses `core` (db, errors). That is a cycle, and a slice is being reached through `core`.
*Fix:* Move `current_user` to `identity/deps.py` and allow every slice → `identity.deps`. Keep `core` free of slice imports. Update the Paradigm table and the tree.

**M-8. Two sample-notes folders, and the seed's source is outside the backend's build context.**
The tree has both a root `sample-notes/` ("NFR-4 files shown to the examiner") and `backend/tests/fixtures/sample_notes/`. The seed runs in the backend container and needs a sample file, but a root folder is not in the `backend/` build context. Two copies will drift.
*Fix:* Keep one folder. Either `backend/sample_notes/`, linked from the README, or root `sample-notes/` mounted or copied with the build context set to the repo root. Golden files sit next to each sample file or in `backend/tests/golden/`, keyed by file name.

**M-9. SQLite versus Postgres parity is only half covered.**
AD-15 bans Postgres-only types but misses:
- SQLite does not enforce foreign keys unless `PRAGMA foreign_keys=ON`, so the FR-29 `ON DELETE SET NULL` test passes or fails for the wrong reason.
- `DateTime(timezone=True)` loses the time zone on SQLite.
- An in-memory SQLite database needs `StaticPool` when sessions are shared across threads (BackgroundTasks).
- `create_all` in the tests means the Alembic migrations are never exercised before the examiner's first start.

*Fix:* Add to AD-15:
- "Test engine: `sqlite://`, `StaticPool`, FK pragma on connect."
- "Timestamps are stored as UTC-naive and converted at the edge" (or use a custom `UTCDateTime` type).
- "One test runs `alembic upgrade head` on SQLite and `alembic check`, so migrations and models cannot drift."

**M-10. The background job's DB session and worker count are unspecified.**
A BackgroundTask that reuses the request-scoped session after the response is closed is a classic AI-generated bug. AD-5.5's startup recovery is only safe with exactly one backend process.
*Fix:* Add to AD-5: "The job opens its own session from `core.db.SessionLocal` and commits once. Uvicorn runs with one worker (no `--workers`)."

**M-11. bcrypt 5 rejects passwords over 72 bytes.**
From version 5.0, `bcrypt.hashpw` raises `ValueError` for input over 72 bytes. FR-1 has no maximum length, so a long password gives a 500 error, which breaks NFR-11.
*Fix:* Add to AD-11: "Passwords are 8–64 characters and at most 72 UTF-8 bytes, validated before hashing (error code `password_too_long`)." Update FR-1's bullet in the PRD.

**M-12. Next.js 16 conventions are not reflected.**
AD-11 says "Next.js middleware". In Next 16 the file convention is `proxy.ts` (`middleware.ts` is deprecated). When a proxy or middleware is present, Next buffers request bodies with a default limit of about 10 MB. A 10 MB PDF plus multipart overhead can then be cut off, and the user sees "damaged PDF" instead of "file too large".
*Fix:* AD-11: "Redirect logic lives in `src/proxy.ts`, with a matcher that excludes `/api/*`, `/_next/*` and `/fonts/*`." AD-4: "One e2e or integration test uploads a file just over 10 MB through port 3000 and expects `pdf_too_large`." Raise `proxyClientMaxBodySize` if the matcher cannot exclude `/api`.

**M-13. A missing `.env` file breaks Compose, and the README path depends on it.**
AD-13 promises that an empty or missing key starts test mode, and NFR-2 says the site starts without error. But `env_file: .env` makes `docker compose up` fail when the file does not exist.
*Fix:* Use `env_file: { path: .env, required: false }` (Compose ≥ 2.24), or have `npm run setup` copy `.env.example` when `.env` is missing. Write which one in AD-13.

**M-14. Some parts are heavier than easy-medium needs.**
These are not wrong, but each adds a moving part:
- Playwright + axe inside Docker (H-5).
- A committed `schema.d.ts` from OpenAPI with no drift check. Stale types are a silent divergence.
- A custom Idempotency-Key header protocol.

*Fix:*
- Add one backend test that exports `openapi.json` and compares it with a committed snapshot that `gen:api` reads from. Then generating needs no running backend, and drift fails the tests.
- For FR-15, consider the simpler rule "POST is refused with `set_already_making` while the owner has a set in `making` with the same seed". It needs no header and no extra column.
- Keep Playwright + axe as one smoke suite for UJ-1 to UJ-3, not a full matrix.

**M-15. Prerequisites and the tool chain are not fully pinned.**
- NFR-1 requires prerequisites with versions, but the Stack says Docker "current" and uv has no version.
- `python-multipart`, which FastAPI's `UploadFile` needs, is missing from the Stack.
- `postgres:18` floats while the table says 18.7.

*Fix:*
- Docker Desktop ≥ 4.x, with Compose ≥ 2.24 (for `required: false` and `service_healthy`).
- uv 0.13.x.
- python-multipart 0.0.34.
- Image tag `postgres:18.7`.
- Note that pypdf 7.4.0 exists and 7.3.1 is pinned on purpose, for determinism.

**M-16. Line endings can break the containers on Windows.**
A Windows examiner with `core.autocrlf=true` checks out a shell entrypoint with CRLF endings, and the backend container fails with `/bin/sh^M`.
*Fix:* Add `.gitattributes` with `* text=auto eol=lf` to the tree, or run the entrypoint as `CMD ["sh","-c","…"]` with no script file.

### Low

**L-1.** The state diagram has a `checked` state that is not a stored status (`status` is only `making`/`ready`). Label it "validation (not stored)" or remove it.

**L-2.** AD-8 says "The key is read only by this adapter", but AD-13 says the settings class reads all settings, and generator selection plus `/api/mode` (H-4) need to know whether a key exists. Reword it: "Only the adapter uses the key value. Other code reads only `settings.ai_mode: bool`. The key is a `SecretStr`."

**L-3.** AD-11 does not say "no `Secure` flag". An agent may add `Secure=True` by reflex, and then login over plain-HTTP LAN fails on the phone. State it: "No `Secure` flag: v1 is plain HTTP."

**L-4.** AD-6: "finds the quote in exactly one page". A sentence that repeats on two pages would be rejected. Say "the first page where it is found". Also say that the checker stores the **matched original text** as the displayed quote (FR-11 bullet 2).

**L-5.** AD-8 leaves out `max_tokens`, low reasoning and the `Retry-After` header (addendum §1.1). Add: "The retry is skipped if `Retry-After` exceeds the remaining budget. `max_tokens` and reasoning are constants next to the prompt version."

**L-6.** AD-2 says "the frontend shows only numbers returned by the API", but the quiz shows a live XP pod during the quiz (EXPERIENCE.md). Allow a provisional in-quiz tally, and make the end screen show only server numbers.

**L-7.** The capability map has no rows for NFR-4 (sample notes, golden files), NFR-5 (prompt version on the set, manual test log) or NFR-10 (speed: one test-mode generation on 30 pages, plus the dry run). FR-7's "Governed by AD-9, AD-13" is unrelated; FR-7 needs a rule "the backend derives the default name".

**L-8.** The tree leaves out `README.md`, `.gitignore`, `.gitattributes`, `frontend/src/proxy.ts`, the frontend test folders (`frontend/tests/`, `e2e/`), `backend/app/modules/<slice>/{routes,service,repo,models,schemas}.py` and `modules/study_sets/labels.ts`. Add them so the stories create files in the same places.

**L-9.** AD-1's "Binds: NFR-1, NFR-2, NFR-8, all" should be either "all" or the list. The memlog line "Only the generation module writes items" contradicts AD-3 (study_sets writes items). Add a memlog correction entry.

**L-10.** The storage of `options[3]` is not fixed, and JSONB and ARRAY are banned. Fix it as three columns `option_0..option_2` plus `correct_index`, or as `sa.JSON`.

**L-11.** Operations: the spine does not say how to see the fallback log (`docker compose logs -f backend`), how to reset the data, or what `npm run setup` does that `npm start` does not (the seed already runs on every start). Add one line each under Commands.

**L-12.** Port 3000 is fixed. Allow `FRONTEND_PORT` in `.env` with default 3000, in case it is already used on the examiner's machine.

## Counts

- Critical: 2
- High: 5
- Medium: 16
- Low: 12
