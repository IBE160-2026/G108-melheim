# Epic 1 Context: Accounts and a running site

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

A newcomer (examiner or group member) clones the repo, runs one command from the README and gets a working site with no AI key: they can sign up, log in and out, and land on an empty home page in the Pocket Arcade style, seeing only their own data. The epic also lays down the structural seed every later epic builds on: Docker Compose, the backend `core`, the frontend shell, the design tokens, the shared form components, the error-code contract and the single test command plus the Playwright + axe tier.

## Stories

- Story 1.1: Start the site with Docker Compose
- Story 1.2: Styled start page with accessibility checks
- Story 1.3: Sign up
- Story 1.4: Log in and log out
- Story 1.5: Home page with empty state, and own data only

## Requirements & Constraints

- **Runs from the README alone, no AI key.** Host needs only Docker Desktop (Compose v2.24+) and git. `docker compose up --build` starts the site in test mode. README must give: what the site does, prerequisites with versions, exact clone/start/test commands, `docker compose logs`, `docker compose down -v` to reset, how to find the LAN IP for phone testing, folder structure, links to `.docs/` and `.logs/`. Update README whenever setup changes.
- **Settings and secrets.** All settings in `.env` (gitignored, optional). `.env.example` lists every setting with a working local default; `OPENROUTER_API_KEY` empty with a comment showing the key format. Empty/missing key → test mode, no error. No secret uses `NEXT_PUBLIC_`.
- **Tests without key or network.** One documented command runs everything in containers, exits non-zero on any failure; tests never touch the network. Every test name includes the FR/NFR ID it covers (e.g. "FR-2: wrong password gives invalid_credentials"). All tests pass before merge.
- **Accounts.** Username: trimmed, `^[A-Za-z0-9ÆØÅæøå_-]{3,30}$`, unique ignoring case. Password: ≥ 8 chars and ≤ 72 UTF-8 bytes, confirm must match. No email anywhere. Sign-up logs the user in. Wrong username or password gives one identical message. Session lasts at most 30 days. After log-out no student data is visible, including via browser back.
- **Own data only.** Another student's record gives the same `404 not_found` as a missing one.
- **Security.** bcrypt hashes only; HttpOnly session cookie; user content rendered as plain text; messages never contain codes, traces, paths or keys.
- **Screens and accessibility.** Works 360 px → desktop with no sideways scroll, reflows at 320 CSS px, works at 200 % zoom; touch, mouse and keyboard. WCAG 2.1 AA basics: visible labels, errors tied to fields, contrast ≥ 4.5:1, visible focus ring, touch targets ≥ 44 × 44 px, `<html lang="nb">`.
- **Stability.** Empty forms, very long input, double clicks, reloads, back and unknown addresses give a message and a way home, never a crash page.
- **Language.** All UI text Norwegian Bokmål, short plain sentences, "du" form; «KI», never «AI», in UI text (except the product name).

## Technical Decisions

**Stack (pinned).** PostgreSQL `postgres:18.7`; Python 3.13 (`python:3.13-slim`) with uv; FastAPI 0.168 + python-multipart 0.0.34; Uvicorn 0.57; Pydantic 2.14 / pydantic-settings 2.16; SQLAlchemy 2.1 (sync) + psycopg 3.3; Alembic 1.20; httpx 0.29; bcrypt 5.1; tzdata 2026.6; pytest 9.2 + pytest-socket 0.8. Node 24 LTS (`node:24-alpine`); Next.js 16.5 (App Router) + React 19.3; TypeScript 5.9 (stay on 5.x); openapi-typescript 7.13; Vitest 5.1; Playwright 1.66 + @axe-core/playwright 4.14 (official Playwright image). No third-party starter template; custom scaffold.

**Compose.** Exactly three services: `db` (volume `pgdata` at `/var/lib/postgresql`, healthcheck `pg_isready`) → `backend` (:8000, healthcheck `GET /api/health`, after db healthy) → `frontend` (:3000, after backend healthy). Only port 3000 published; Next.js rewrites `/api/*` to `http://backend:8000/api/*`; all backend routes under `/api`; no CORS. Default compose = production-like (`next build` + `next start`, uvicorn without reload). Dev mode (mounts, reload, `next dev`, `allowedDevOrigins`, published db port) only in `compose.dev.yml`. `.env` via `env_file` with `required: false`, passed to backend only. Backend start: `alembic upgrade head` → `python -m app.seed` (idempotent; no-op in this epic) → uvicorn. `sample-notes/` mounted read-only at `/sample-notes`.

**Folder layout.**
```text
docker-compose.yml  compose.dev.yml  .env.example  sample-notes/
backend/   pyproject.toml uv.lock Dockerfile
  migrations/                     # Alembic
  app/main.py app/seed.py
  app/core/                       # settings.py db.py errors.py clock.py
  app/modules/<slice>/            # routes.py service.py models.py repo.py
  tests/fixtures/openrouter/ tests/golden/
frontend/  package.json Dockerfile next.config.ts
  public/fonts/                   # self-hosted WOFF2 (Story 1.2)
  src/proxy.ts src/app/ (Norwegian routes)
  src/modules/<slice>/ src/components/ui/
  src/lib/api/ (client.ts + generated schema.d.ts) src/lib/errors.ts
  src/styles/tokens.css           # Story 1.2
e2e/                              # Playwright + axe (Story 1.2)
```

**Slices and dependencies.** Modular monolith, vertical slices. Slices call each other only via `service.py`; `core` depends on no slice; no cycles. Shared code lives once in `backend/app/core/`, `frontend/src/components/ui/`, `src/lib/`, `src/styles/`; shared folders import no slice; a frontend slice imports only its own folder and shared folders (route files in `src/app/` may compose views from several slices). Epic 1 touches `identity` and shared core/UI. `GET /api/health` and `GET /api/mode` live in a small system router in `app/main.py`; `/api/mode` returns `{"ai_mode": false}` until Story 4.1.

**Data.** Tables added only by Alembic migrations in the story that needs them (no `create_all` outside tests): `users` (1.3: UUID v4 `id`, `username`, unique `username_key = username.casefold()`, `password_hash`, UTC `created_at`) and `sessions` (1.4: `id`, `user_id`, `token_hash`, `expires_at`), both owned by `identity`. UUID v4 for every public id; JSON `snake_case`; timestamps ISO 8601 UTC with `Z`. Models must stay Postgres/SQLite portable (UTC-aware `DateTime`; no JSONB, ARRAY, citext). Backend routes and services are plain `def` (sync).

**Auth.** Log-in creates a random 32-byte token in the `session` cookie (HttpOnly, SameSite=Lax, Path=/, Max-Age 30 days); DB stores only its SHA-256 hash and expiry (from `core.clock.now()`); log-out deletes the row. No JWTs, roles or auth secret. bcrypt used directly. Routes get the user only from identity's `current_user` dependency. Every owned-data repo function takes `owner_id` and filters on it. `src/proxy.ts` only redirects protected pages to `/logg-inn` when the cookie is absent (matcher excludes `/api`, `/_next`, `/fonts`).

**Error contract.** Every 4xx/5xx body is `{"error": {"code": ErrorCode, "field": str|null, "params": {str: number}|null}}`, set by one exception handler in `core`; no prose, paths or traces. `ErrorCode` is a `StrEnum` in `core/errors.py`, exposed in OpenAPI. FastAPI validation errors → `invalid_input` with `field`. Codes used in this epic: `invalid_input`, `username_taken`, `username_invalid`, `password_too_short`, `password_too_long`, `passwords_differ`, `invalid_credentials` (401, identical for wrong user/password), `not_found` (404). Frontend `src/lib/errors.ts` is a `Record<ErrorCode, string>` of the Bokmål texts over the type generated by openapi-typescript into the committed `src/lib/api/schema.d.ts` (exported by a script without a running server), so a missing text fails the type check.
- **Decided in Story 1.3:** sign-up codes `username_invalid`, `password_too_short`, `password_too_long`, `passwords_differ` (422) and `username_taken` (409), each with its `field`; checks stop at the first problem in form order (spine AD-14). The body field names are `username`, `password`, `confirm_password`. A lost connection uses `networkErrorText` in `src/lib/errors.ts`. Username and password are NFC-normalised in the service (`normalize_username`, `normalize_password`); **log-in in Story 1.4 must call `normalize_password` before `bcrypt.checkpw`**, or a password typed in another Unicode form will not match. `RegisterIn` has no length caps, so long input gets the rule codes. Only an `IntegrityError` on `username_key` becomes `username_taken`.
- **Decided in Story 1.4:** `invalid_credentials` (401, no field, also for a password over 72 bytes). Every `401 not_authenticated` clears the `session` cookie in `core` (`core/cookies.py`); `invalid_credentials` does not. `current_user` lives in `modules/identity/deps.py`. No 403/429 codes in v1 (rate limiting deferred). The guest pages' `GET /api/me` check uses `apiFetch(..., { redirectOn401: false })`; after log-in, sign-up, log-out and a 401 the browser does a full page load (`window.location`), because the Next.js client router can keep the pre-login redirect. Logged-in pages wrap their view in `LoggedInShell` (`src/modules/identity/`), which renders `PageFrame` with «Logg ut» in `headerActions` and the content only after `/api/me` answered 200. `/` is now the protected home (placeholder until 1.5); `src/proxy.ts` protects every page except `/logg-inn` and `/registrer`. E2E helpers `newUsername()` and `createAccount(request, …)` are in `e2e/tests/helpers.ts`; markup helpers for Vitest in `src/test/markup.ts`.
- **Decided in Story 1.1 (readiness M4):** `not_authenticated` (401, session-ended text) and `server_error` (500, crash-page text), recorded in spine AD-14.

**Frontend API use.** Pages are client components; all calls go through `src/lib/api/client.ts` to relative `/api`; no server-side fetching, no Server Actions, no hand-written API types, no data-fetching library. Any `401` except from `POST /api/auth/login` clears the cookie and sends the user to `/logg-inn?utlopt=1`.

**Testing.** Backend pytest on SQLite in memory (`StaticPool`, `PRAGMA foreign_keys=ON`), `pytest-socket` with `--disable-socket --allow-unix-socket`, empty key, time only from `core/clock.py` (`now()`, `monotonic()`, `oslo_today()`) swapped by a `fake_clock` fixture; a test asserts exactly one Alembic head. The one test command also runs Vitest, `tsc --noEmit`, and a check that a fresh OpenAPI export matches the committed `schema.d.ts` (exact compose mechanism chosen in Story 1.1). Second tier: Playwright + axe (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, 0 violations) in the official Playwright image against a separate compose project with an empty key, one README command. Story 1.5 adds a reusable two-student pytest fixture (A, B) for own-data tests. Manual tests go in `.docs/testing/manual-test-log.md`. No CI in v1; the container test command is the merge gate.
- **Decided in Story 1.2:** the e2e tier runs with `docker compose -f compose.e2e.yml up --build --exit-code-from e2e` (own project, internal network, no published ports); tokens in `src/styles/tokens.css` are named `--color-*`, `--type-<style>-size|weight|line`, `--space-*`, `--radius-*` plus layout sizes (`--touch-min`, `--button-height`, `--inner-content` = 640 px, …); global styles and `@font-face` in `src/styles/global.css`; shared `Logo` and game icons (`CoinIcon`, `FlameIcon`, `FlagIcon` in `Icons.tsx`) in `src/components/ui/`. Every UI story adds its screens to `e2e/tests/` with the axe check and screenshots at 360 px and 1280 px (more widths optional), and merges only when the e2e command passes too.
- **Decided in Story 1.3:** Vitest has no DOM; components are checked by rendering them with `react-dom/server` `renderToStaticMarkup` in `*.test.tsx` and reading the markup (no new test dependency). Shared e2e helpers (axe, sideways overflow, main fits width, screenshot dir) are in `e2e/tests/helpers.ts`. The e2e database lives for one run, so tests make unique usernames.
- **Decided in Story 1.1 (readiness M2):** ruff (backend) and ESLint + Prettier (frontend) run inside the one test command `docker compose -f compose.test.yml up --build --abort-on-container-failure`, recorded in spine AD-15.

**Naming and styling.** Python `snake_case` modules/functions, `PascalCase` models; tables plural `snake_case`; TS components `PascalCase.tsx` with sibling `PascalCase.module.css`; frontend routes in Norwegian (`/logg-inn`, `/registrer`, `/`); API paths English, plural nouns. Plain CSS: CSS Modules + one `tokens.css`; no Tailwind, no UI library; native elements first. Logging: Python `logging` to stdout; never log passwords, tokens or the key.

## UX & Interaction Patterns

- **Tokens (Story 1.2).** Dark theme only, no `prefers-color-scheme`. 19 colour tokens with exact values (`bg #101419`, `panel #1C232C`, `panel-raised #27303B`, `line #3D4957`, `slate #4F5B6A`, `ink #F6F1E7`, `muted #B3BDC9`, `faint #8B96A3`, `field-border #8B96A3`, `coin #FFC93C`, `flame #FF7A35`, `mint #3FD9C2`, `rose #FF7A90`, `focus #8FD3FF`, `edge #05070A`, `scrim #05070AC7`, `paper #F6F1E7`, `paper-ink #1E2329`, `paper-muted #4D5763`), plus type ramp, 4 px spacing scale, radius tokens; sizes in `rem`, heights as `min-height`, no `min-width` on `html`/`body`. Fonts Rubik 500–800 and Source Serif 4 400, self-hosted WOFF2, `font-display: swap`, no CDN. A Vitest test asserts the colour values.
- **Layout.** Phone 360–767 px one column, 20 px margin; tablet one centred column ≤ 640 px; desktop ≥ 1024 px content 1200 px, inner pages ≤ 640 px, 84 px top bar (logo + name linking home; username in `muted`; «Logg ut» utility with 2 px `line` outline). Buttons in page flow, never fixed. One `<header>`, one `<main>`, unique `<title>` «{skjermnavn} – AI Study Buddy» and an `<h1>` per screen.
- **Shared components (Story 1.3, in `src/components/ui/`).** Text field (label above, 56 px, `field-border` edge, hint/error via `aria-describedby`, `aria-invalid`, error = 3 px `rose` border + warning icon + `ink` text), password toggle (44 × 44 px, «Vis passord»/«Skjul passord»), primary button (min 56 px, hard offset shadow, busy label + `aria-disabled="true"`, never HTML `disabled`; ignores presses while busy), utility control, eye and warning icons. Press motion 4 × 5 px, 80 ms in / 120 ms out; none under `prefers-reduced-motion`. Global 3 px `focus` ring with 4 px gap via `:focus-visible`. Hard shadows only on pressables; no soft shadows.
- **Forms.** Validate on submit, not while typing; focus moves to the first errored field; keep username, clear passwords; `autocomplete` `username`/`new-password` (sign-up) and `username`/`current-password` (log-in). Log-in error is one message above the button tied to both fields.
- **Built in Story 1.3 (`src/components/ui/`):** `PageFrame` (logged-out frame: one header with logo + name link, one `<main>` in the 640 px column), `TextField` (label, error with `WarningIcon` right under the field, then the hint; `aria-describedby` = error, hint, then any caller-passed id, and a caller `aria-invalid` is kept, for the shared log-in error in 1.4; focus ring drawn on the field box), `PasswordField` (controlled `visible`, toggle «Vis passord»/«Skjul passord»), `PrimaryButton` (`busy` + `busyLabel`, `aria-disabled`, ring offset 9 px), `UtilityLink`, and `EyeIcon`/`EyeOffIcon`/`WarningIcon` in `Icons.tsx`. Sign-up hints are «3–30 tegn: bokstaver, tall, - og _» and «Minst 8 tegn.» (no field-name prefix). Field-less errors show with a `WarningIcon` in a `role="alert"` box above the button that is always rendered and never `display: none`. Forms use `method="post"` so a submit before hydration never puts passwords in the URL. The sign-up view is split into `SignUpView` (state) and `SignUpForm` (markup) with the rules in `signUpState.ts`; 1.4 can follow the same split for log-in.
- **Screens.** Log-in: logo, pitch, `aria-hidden` intro chips, «Ingen e-post…» note, no HUD; redirects to `/` if already logged in. Sign-up: hints and per-field errors, «Lag konto» (busy «Lager konto …»). Home empty state: heading «Første steg: notatene dine», body and three steps; no button or numbers yet. Not-found and crash pages: client components, focus to `<h1>`, «Til hjem» / «Til innlogging» / «Prøv igjen», never a code or trace. All exact copy is in the story ACs and EXPERIENCE.md (copy read-through by the user is still open, readiness M6).

## Cross-Story Dependencies

- 1.1 → all: scaffold, `core` (settings, db, errors, clock), error contract, generated schema, the one test command, README.
- 1.2 → 1.3–1.5 and later UI stories: `tokens.css`, fonts, `e2e/` with axe smoke test that every UI story extends.
- 1.3 → 1.4: `users` table and shared field/button components; 1.4 adds auto-login after sign-up, `sessions`, `current_user`, app header with «Logg ut».
- 1.4 → 1.5: header gains desktop top bar and username; page shell; two-student fixture reused by every owned route in Epics 2–3.
- Later epics fill this shell: «Legg til notater» button (Story 2.1), HUD (Story 3.4), desktop two-column home (Story 3.5), real `/api/mode` (Story 4.1).
