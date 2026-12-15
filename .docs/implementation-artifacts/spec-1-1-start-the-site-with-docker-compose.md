---
title: 'Story 1.1: Start the site with Docker Compose'
type: 'feature'
created: '2026-12-15'
status: 'done'
baseline_commit: '4dbe45dceafdb73f3d1b9795d1230929a19cd9f0'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-1-context.md'
  - '{project-root}/.docs/planning-artifacts/architecture/architecture-ai-study-buddy-2026-12-14/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The repo has only planning documents. A newcomer (examiner or group member) cannot start the site or run any tests, and later stories have no scaffold, error convention, linter or test command to build on.

**Approach:** Build the Structural Seed from the architecture spine (AD-1): a three-service Docker Compose setup (db → backend → frontend), a FastAPI backend with `core/` (settings, db, errors, clock) and a system router (`/api/health`, `/api/mode`), a Next.js 16 frontend with a plain start page, and one container-based test command that also runs the linters/formatters. Story 1.1 in `.docs/planning-artifacts/epics.md` is the binding acceptance list.

## Boundaries & Constraints

**Always:**
- Versions from the spine's Stack table (FastAPI 0.168, Next 16.5, React 19.3, TypeScript 5.9, Vitest 5.1, pytest 9.2, pytest-socket 0.8, SQLAlchemy 2.1 sync, psycopg 3.3, Alembic 1.20, pydantic-settings 2.16, openapi-typescript 7.13; images `postgres:18.7`, `python:3.13-slim`, `node:24-alpine`).
- Only port 3000 published; `/api/*` rewritten to `http://backend:8000/api/*`; no CORS; `.env` optional (`env_file` `required: false`), passed to backend only.
- Every 4xx/5xx body is `{"error": {"code", "field", "params"}}` from one handler in `core`; no prose, path or trace.
- Every test name includes the FR/NFR/AD ID it covers.
- Delegated decision M2 (readiness): ruff (lint + format) for the backend; ESLint (`eslint-config-next`) + Prettier for the frontend; all run as checks inside the one test command.
- Delegated decision M4 (readiness): codes `not_authenticated` (401, text = UX-DR53 «Du er logget ut. Logg inn for å fortsette.») and `server_error` (500, text = UX-DR52 crash text). Also `not_found` (unknown route, AD-10 name, UX-DR52 not-found text) and `invalid_input`.
- Delegated decision (test mechanism, AD-15): `compose.test.yml` as its own compose project with `backend-test` and `frontend-test` services, run by one `docker compose -f compose.test.yml up --build --abort-on-container-failure` command (exact flags verified during implementation).

**Never:**
- No feature tables, no slice modules, no styling/tokens/fonts/e2e (Story 1.2), no auth (1.3/1.4).
- Never read, print or commit the real `.env`; tests run with an empty key and no network.
- No `async def` in modules, no Server Actions, no hand-written API types, no Tailwind/UI library.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Health | `GET /api/health` | `200 {"status": "ok"}` | N/A |
| Mode, no key | no `.env` or `.env.example` copied | `200 {"ai_mode": false}` | no network call |
| Mode, key set | `OPENROUTER_API_KEY=sk-or-v1-x` | `200 {"ai_mode": false}` (until 4.1) | N/A |
| Validation error | bad request body/query | `422 {"error": {"code": "invalid_input", "field": "<name>", "params": null}}` | handler in core |
| Unknown route | `GET /api/nope` | `404` with code `not_found` | handler in core |
| Unhandled exception | route raises | `500` with code `server_error`, no trace in body | logged to stdout |

</frozen-after-approval>

## Code Map

- Repo is empty apart from docs: `README.md` (stub, rewrite), `.gitignore` (extend: screenshots folder), no code yet.
- `.docs/planning-artifacts/epics.md` lines 331–378 -- Story 1.1 ACs (binding).
- Spine "Structural Seed" -- folder layout to create.
- Process rule (CLAUDE.md): commit in small steps on the current branch, messages like `Story 1.1: add backend core`, each ending with a blank line and `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never read or commit `.env` (it holds a real key). Docker is available locally; actually run the compose stack and the test command.
- Screenshots of the start page at 360 px and 1280 px go in a gitignored `.screenshots/` folder at the repo root (one-off `mcr.microsoft.com/playwright` container is fine; the e2e tier itself is Story 1.2).

## Tasks & Acceptance

**Execution:**
- [x] `docker-compose.yml`, `compose.dev.yml`, `.env.example`, `sample-notes/README.md` -- three services with healthchecks and `depends_on: service_healthy`; dev override -- AD-1, AD-13.
- [x] `backend/` (`pyproject.toml`, `uv.lock`, `Dockerfile`, `alembic.ini`, `migrations/`, `app/main.py`, `app/seed.py`, `app/export_openapi.py`, `app/core/{settings,db,errors,clock}.py`, `app/modules/__init__.py`) -- seed app; system router; error handler; ErrorCode StrEnum -- AD-1, AD-13, AD-14.
- [x] `backend/tests/` (`conftest.py` with SQLite StaticPool + FK pragma, `fake_clock`, empty key; tests for health, mode, `.env.example` defaults, error shape/mapping, single Alembic head, OpenAPI file up to date) -- NFR-1/2/3, AD-14, AD-15.
- [x] `frontend/` (`package.json`, lockfile, `Dockerfile`, `next.config.ts` with rewrite, `tsconfig.json`, `eslint.config.mjs`, `.prettierrc`, `vitest.config.ts`, `src/app/{layout,page}.tsx`, `src/lib/api/{client.ts,openapi.json,schema.d.ts}`, `src/lib/errors.ts`, empty `src/components/ui/`, `src/modules/`) -- plain start page, generated types, error texts.
- [x] `frontend` tests -- Vitest: every ErrorCode has a non-empty text; `schema.d.ts` equals fresh openapi-typescript output of `openapi.json`; client parses error body.
- [x] `compose.test.yml` -- one test command running ruff, pytest, eslint, prettier --check, tsc --noEmit, vitest.
- [x] `README.md` -- all items in the README AC + NFR-1.

**Acceptance Criteria:**
- Given a clean clone with no `.env`, when `docker compose up --build` runs, then db, backend, frontend become healthy in order and `http://localhost:3000` shows `<html lang="nb">`, title «Start – AI Study Buddy», h1 «AI Study Buddy».
- Given the test command, when run with no key and no network, then it exits 0, and non-zero if any check fails.

## Implementation Notes

- **Test command verified:** `docker compose -f compose.test.yml up --build --abort-on-container-failure` exits 0 when green, and 1 when a backend test fails and when a frontend test fails (both checked with a temporary failing test). Both services run with `network_mode: none`. Backend tests read `.env.example` and the committed `openapi.json` through read-only mounts under `/repo`.
- **Schema check split in two:** a backend test compares the committed `frontend/src/lib/api/openapi.json` with a fresh `app.export_openapi` run, and a Vitest test compares `schema.d.ts` with a fresh openapi-typescript run on that file. Together they catch a stale `schema.d.ts`.
- **OpenAPI error responses:** the app sets `responses={"4XX", "5XX": ErrorResponse}` for every route, so `ErrorCode` and `ErrorResponse` are in the schema and FastAPI's own `HTTPValidationError` 422 schema is never generated.
- **Bug found while testing (AI-generated code):** the first `server_error` handler used `logger.exception(...)`. The handler runs outside the original `except` block, so the log said `NoneType: None` and the trace was lost. Caught by `test_ad14_unhandled_exception_gives_server_error_without_trace`; fixed by passing `exc_info=exc`.
- **Small choices:** 405 maps to `not_found` (the user sees no difference between a wrong method and a missing route); a network failure in `apiFetch` throws `ApiError` with status 0 and code `server_error`, so a page can show the lost-connection text. An empty Alembic baseline revision `0001` exists so the single-head test has a head. ESLint pinned to 9.39 because `eslint-plugin-react` (used by `eslint-config-next` 16.5) does not support ESLint 10 yet. `package.json` has `"type": "module"` to avoid Vite's CommonJS config warning.
- **Docs updated:** spine AD-14 (codes `not_authenticated`, `server_error`, `not_found`, `invalid_input`; M4) and AD-15 (test command and linters; M2), and the Deferred row removed; EXPERIENCE.md names the codes for the session-ended, not-found and crash texts; epic-1-context open items marked decided.
- **Manual checks done:** clean clone with no `.env`: `docker compose up --build` → db, backend, frontend healthy in order; `curl localhost:3000` shows `lang="nb"`, the title and the h1; `/api/health` → `{"status":"ok"}`, `/api/mode` → `{"ai_mode":false}`, `/api/nope` → 404 `not_found`; port 8000 not reachable from the host. Same result with `.env.example` copied to `.env`. Dev override (`compose.dev.yml`) starts and serves the page. Screenshots at 360 px and 1280 px in `.screenshots/` (gitignored).

## Spec Change Log

## Review Triage Log

Review pass 1 (bmad-code-review, 2026-12-15; layers: blind-hunter BH, edge-case-hunter EC, verification-gap VG, acceptance-auditor AA). All four layers reported after a rate-limit pause.

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | EC | db healthcheck `pg_isready` without `-h` passes during the init temp server (unix socket only) | medium | Postgres entrypoint starts a socket-only server during init; patch `-h 127.0.0.1` |
| 2 | VG | `/api/*` rewrite only verified by hand | medium | frontend healthcheck hit `/`; patch: healthcheck on `/api/health` |
| 3 | BH | dev db port published on all interfaces | medium | `compose.dev.yml` `"5432:5432"`; patch `127.0.0.1:` |
| 4 | BH | API key is a plain `str` in settings | medium | repr of settings would show it; patch `SecretStr` |
| 5 | BH+EC | invalid `LOG_LEVEL` crashes with obscure error | low | `basicConfig` ValueError at import; patch `Literal` type |
| 6 | EC | empty `DATABASE_URL=` in `.env` breaks start | low | pydantic takes empty string; patch `env_ignore_empty` |
| 7 | BH+EC | seed logging ignores `LOG_LEVEL`, writes stderr | low | `basicConfig(level=INFO)`; patch reuse main logging |
| 8 | BH+EC | HTTPException headers dropped (405 `Allow`) | low | handler builds new response; patch copy headers |
| 9 | VG | 401/5xx HTTPException mapping untested | medium | only AppError path tested; patch tests |
| 10 | AA | `/docs`, `/redoc`, `/openapi.json` outside `/api` | low | FastAPI defaults; patch move under `/api` |
| 11 | BH | `get_db` makes a sessionmaker per request | low | direct fix; patch cache |
| 12 | BH | migrations lack `render_as_batch` on SQLite | medium | later ALTER migrations would fail in tests; patch |
| 13 | BH+EC | unknown error code passes `isErrorDetail` → blank text | medium | only `typeof string` checked; patch check keys of `errorTexts` |
| 14 | BH+EC | `apiFetch` drops headers given as `Headers`/tuples | low | object spread of Headers is empty; patch `new Headers` |
| 15 | BH+EC+VG | 2xx non-JSON → raw SyntaxError; non-JSON 5xx path untested | low | `response.json()` unguarded; patch + test |
| 16 | EC | abort via `signal` turned into ApiError | low | catch-all; patch rethrow AbortError |
| 17 | BH+VG | network failure uses crash text; status 0 not asserted | medium | EXPERIENCE.md has a lost-connection text; patch `isNetworkError` + test |
| 18 | BH | `frontend/.dockerignore` lacks `.env*` | low | direct fix; patch |
| 19 | AA | AD-15 says "FR or NFR" while tests use AD ids | low | doc mismatch; patch spine wording |
| 20 | AA | AD-14 "one exception handler" vs four registered handlers | low | one function, one shape; patch spine wording |
| 21 | BH | README lacks `docker compose ps`, port-in-use, test cleanup, "tools only in Docker" | low | criterion 6; patch README |
| 22 | BH | manual tests have no home (`manual-test-log.md` missing) | medium | conventions require it; patch create log |
| 23 | BH+EC | spec `in-review` vs sprint-status `in-progress` | low | patch: sprint-status moved to `review` |
| 24 | BH | README says story done before merge | false | true at merge; reject |
| 25 | BH+EC | each crash trace logged twice (uvicorn re-raise) | low | log noise only, fix adds middleware; reject |
| 26 | BH | images run as root, runtime ships dev deps | low | local-only stack; defer |
| 27 | BH | no README screenshot | low | start page unstyled until 1.2; defer to 1.2 |
| 28 | BH | NFR-12 regex test weak | low | texts are fixed copy; reject |
| 29 | BH | backend URL hard-coded in `next.config.ts` | false | single-origin Compose design (AD-1); reject |
| 30 | EC | field named `body`/numeric dict key → wrong `field` | low | no such field exists; reject |
| 31 | EC | `AppError` with status < 400 | low | developer misuse only; reject |
| 32 | EC | `.env.example` test parser vs Compose quoting | low | file has no quotes/inline comments; reject |
| 33 | AA | `allowedDevOrigins` read in default config | low | no-op unless `compose.dev.yml` sets it; reject |
| 34 | AA | `.env.example` test does not start the app | low | manual check covers it; reject |
| 35 | AA | schema check split in two tests | false | together they meet the AC; reject |
| 36 | VG | 403/413/429 map to `invalid_input` | medium | no source yet; defer to 1.3 (auth) |
| 37 | VG | Postgres runtime path only verified manually | low | defer until feature tables |

## Verification

**Commands:**
- `docker compose -f compose.test.yml up --build --abort-on-container-failure` -- expected: exit 0, all checks green.
- `docker compose up --build -d` then `curl localhost:3000`, `curl localhost:3000/api/health`, `curl localhost:3000/api/mode` -- expected: start page, `{"status":"ok"}`, `{"ai_mode":false}`.
