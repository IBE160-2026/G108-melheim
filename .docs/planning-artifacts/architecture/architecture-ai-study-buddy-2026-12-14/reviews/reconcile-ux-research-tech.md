---
title: 'Reconcile: UX, research and technology.md against the architecture spine'
reviewed: ../ARCHITECTURE-SPINE.md (draft, 2026-12-14T16:14)
inputs:
  - ../../../ux-designs/ux-ai-study-buddy-2026-12-14/EXPERIENCE.md
  - ../../../ux-designs/ux-ai-study-buddy-2026-12-14/DESIGN.md
  - ../../../research/technical-ai-question-generation-and-quality-2026-11-30/research.md
  - ../../technology.md
  - ../.memlog.md (to tell deliberate drops from silent ones)
  - ../../../prds/prd-ai-study-buddy-2026-12-06/prd.md and addendum.md (only to check what UX rules became PRD rules)
created: 2026-12-14
method: read-only reconcile, no files changed except this report
---

# Reconcile: UX, research and technology.md → architecture spine

**Verdict.** The spine covers the backend core well (generation lifecycle, checker, OpenRouter contract, idempotent completions, sessions, errors as codes). What did not land is mostly the **frontend-side behaviour contract**: how the client recovers on reload, lost connection, session expiry and not-ready sets, and what the API must return so the UX can show its texts (mode, error parameters, end-screen values). Two items are likely bugs if built as written: a redirect loop between the cookie-only middleware and the logged-in redirect (F-2), and NFR-11's end-screen reload, which AD-12 alone cannot deliver (F-1). Two Next.js dev-mode risks (F-9, F-10) should be checked before the first story.

Severity: **High** = a Must (PRD or EXPERIENCE) fails or a likely bug if built from the spine as is. **Medium** = a story would have to invent a cross-cutting rule, and two stories could invent it differently. **Low** = polish, documentation or traceability.

## Summary

| ID | Severity | Area | Finding |
|---|---|---|---|
| F-1 | High | UX: end-screen reload | NFR-11 "reload on end screen opens the study set page" is not delivered by AD-12; `attempt_id` lives only in memory |
| F-2 | High | UX: session expiry + logged-in redirect | Cookie-only middleware plus "logged in → leave /logg-inn" loops on a stale cookie; 401 handling not defined |
| F-3 | High | UX: mode in the frontend | Frontend cannot know AI mode vs test mode (FR-8 privacy notice, making text), and AD-13 forbids exposing settings |
| F-4 | High | UX: error texts with numbers | AD-14 bodies carry only a code, but FR-9 texts need `{n}` (pages, words) |
| F-5 | Medium | UX: set still being made | AD-5 "set routes show only ready sets" gives 404, but EXPERIENCE wants redirect to `/lager/{id}` |
| F-6 | Medium | UX: lost connection vs crash | No rule in the fetch wrapper for network error vs 5xx vs proxy HTML; rounds would lose state |
| F-7 | Medium | UX: not-found and crash pages | No App Router mapping (`not-found.tsx`, `error.tsx`); malformed UUIDs give `invalid_input`, not 404 |
| F-8 | Medium | UX: end-screen and HUD data | Completion response contents not fixed; "+1" on replay is undefined |
| F-9 | Medium (verify) | Phones on LAN | `next dev` blocks cross-origin dev requests from other hosts unless `allowedDevOrigins` is set |
| F-10 | Medium (verify) | 10 MB upload through Next | Next middleware/proxy buffers request bodies with a 10 MB default limit |
| F-11 | Medium | Rendering model | "Client components calling /api" is only in the memlog, not the spine; affects titles, data fetching and errors |
| F-12 | Medium | Making screen timer | "Har ventet" and "after 2:00" restart at 0:00 on reload unless the server gives elapsed time |
| F-13 | Medium | Research P7 / addendum 1.1 | Reasoning low/off and output limit are not request constants in AD-8 |
| F-14 | Medium | Research P6 / addendum 1.2 | AD-6 does not say the stored quote is the original page text span |
| F-15 | Medium | technology.md: healthchecks | Compose start order and `/api/health` dropped silently; first `npm start` can fail on Alembic |
| F-16 | Medium | technology.md: concurrent idempotent insert | Race on `attempt_id` / `Idempotency-Key` not handled; the `ON CONFLICT` pattern was dropped silently |
| F-17 | Medium | technology.md: production build | `output: standalone` multi-stage build replaced by dev mode as an assumption, not a decision |
| F-18 | Low | Fonts | No rule against `next/font/google`; OFL licence files; weights |
| F-19 | Low | Motion | No rule that motion is CSS only (technology.md `motion` library silently dropped) |
| F-20 | Low | `lang` values | Language enum not closed (`nb`, `nn`, `en`); root `<html lang="nb">` not stated |
| F-21 | Low | Logout + back button | FR-2 "no page with student data after logout" vs browser back-forward cache |
| F-22 | Low | Route groups for HUD | Logged-in vs logged-out layout (HUD or not) fits App Router route groups from technology.md |
| F-23 | Low | Delete notice | How "«{navn}» er slettet." reaches home is undefined |
| F-24 | Low | Ports on the examiner machine | Publishing Postgres 5432 or backend 8000 to the host can clash |
| F-25 | Low | Next.js telemetry | `next dev` sends telemetry; conflicts with "no network" (NFR-1) and privacy posture |
| F-26 | Low | Research P1/P10/P11 details | Setting names, no user data in AI request, token usage in logs, fixture recording script |
| F-27 | Low | technology.md drops not logged | TanStack Query, zod, Tailwind, shadcn, lucide, sonner, next-themes, rate limiting, CSP not in the memlog drop list |
| F-28 | Low | Idempotency-Key storage | Not in the AD-3 table; per-owner uniqueness not stated |
| F-29 | Low | Dates on home rows | Set date must be formatted in Europe/Oslo, not the phone's zone |

## A. UX behaviours that need architecture support

### F-1 (High): End-screen reload cannot work from AD-12 alone

- **Source.** EXPERIENCE State Patterns: "Reload on the end screen → Results are already saved. The page shows the study set page instead of starting a round." PRD NFR-11 (Must) now says the same. IA table: end screens are on the **same route** as the round (`/studiesett/{id}/quiz`, `/kort`).
- **Gap.** AD-12 makes the completion POST idempotent, and the memlog says "Reload of an end screen re-posts the same attempt_id". But the `attempt_id` is created in memory when the round starts. After a reload it is gone, the route renders question 1 again, and NFR-11 fails. Nothing in the spine tells the reloaded page that the round was completed.
- **Suggested spine fix (add to AD-12 or a new frontend AD).** After the completion `POST` succeeds, the client replaces the URL with a marker, for example `history.replaceState` / `router.replace` to `/studiesett/{id}/quiz?fullfort={attempt_id}`, and then renders the end screen from the POST response. On load, a round route that sees `fullfort` redirects (`replace`) to `/studiesett/{id}`. The marker is harmless if shared or bookmarked, because it only redirects. Alternative: a separate end-screen route `/studiesett/{id}/quiz/resultat/{completion_id}` read with `GET`, which is closer to "server is the truth" but adds a route and an endpoint. Either way, state it in the spine and fix the memlog sentence about re-posting.

### F-2 (High): Session expiry and the logged-in redirect can loop

- **Source.** EXPERIENCE: "Any logged-in page, session ended → redirect to log in with «Du er logget ut. Logg inn for å fortsette.»" and "Log in / sign up visited while logged in → redirect to home."
- **Gap.** AD-11 says the Next middleware only checks that the cookie **exists**. If the "logged in → leave `/logg-inn`" rule is also done in middleware on cookie existence, a stale cookie (session row deleted, DB volume reset with `docker compose down -v`, expiry, logout in another tab) gives: home → API 401 → `/logg-inn` → middleware sees cookie → home → 401 → … The spine also does not say what the client does on 401, or how the log-in page gets the "Du er logget ut" message.
- **Suggested spine fix (add to AD-11).**
  1. The backend answers an invalid or expired session with `401 {"error":{"code":"not_authenticated"}}` **and** clears the cookie (`Set-Cookie: session=; Max-Age=0; Path=/`).
  2. The fetch wrapper turns any 401 into `router.replace('/logg-inn?utlogget=1')`; the log-in page shows the message when the flag is present.
  3. The "already logged in" redirect on `/logg-inn` and `/registrer` is done by the page calling `GET /api/me` (200 → `replace('/')`), never by cookie presence in middleware.
  4. Middleware: no cookie and a logged-in route → `/logg-inn`. Its matcher excludes `/api/*`, `/_next/*`, `/fonts/*` (see F-10).
  5. Session length: 30 days fixed from log-in meets the EXPERIENCE floor of 20 hours. Say "fixed, not sliding" so FR-2 "at most 30 days" holds.

### F-3 (High): The frontend has no way to know AI mode vs test mode

- **Source.** FR-8 (Must) privacy notice differs by mode and shows on add notes **before** any set exists. EXPERIENCE making screen: AI mode shows "Opptil 1:30 med KI", test mode does not. UJ-3 step 3 and 4 depend on it.
- **Gap.** AD-13 keeps all settings in the backend and bans `NEXT_PUBLIC_` secrets (correct), but no endpoint tells the client which mode is active. A story would either leak a build-time flag or guess.
- **Suggested spine fix.** Add a public, non-secret endpoint, for example `GET /api/generation/mode → {"ai_mode": true|false}` (true when `OPENROUTER_API_KEY` is non-empty), owned by `generation`. The making screen uses the mode of the **set** instead: `GET /api/study-sets/{id}/status` returns `{status, ai_mode, elapsed_seconds}` (see F-12), because the key can change between upload and making. Never return the key, the model or any part of it.

### F-4 (High): Error codes cannot fill in `{n}`

- **Source.** EXPERIENCE upload errors: «PDF-en har {n} sider. Grensen er 30 sider.», «Teksten har {n} ord. Grensen er 15 000 ord.» (FR-9 Must).
- **Gap.** AD-14 fixes every error body to `{"error": {"code": "..."}}` with nothing else, so the frontend cannot show the page or word count.
- **Suggested spine fix (AD-14).** Allow an optional `params` object of numbers only: `{"error": {"code": "pdf_too_many_pages", "params": {"pages": 42}}}`. Rule: params are numbers or fixed enum values, never user text, paths or traces. `src/lib/errors.ts` fills the placeholders. Also state that each upload code maps to one field (PDF picker or text area or name), so the frontend knows where to show it and where to move focus.

### F-5 (Medium): A set that is still being made: 404 or redirect?

- **Source.** EXPERIENCE: "Study set, round or quiz visited while the set is still being made → redirect to `/lager/{id}`."
- **Gap.** AD-5 step 4 says "Lists and set routes show only `ready` sets". Read literally, `GET /api/study-sets/{id}` for a `making` set returns 404 and the page shows not-found, not the redirect.
- **Suggested spine fix (AD-5 step 4).** "Lists show only `ready` sets. A set route for an own set that is still `making` returns `409 {"error":{"code":"set_not_ready"}}`; the frontend `replace`s to `/lager/{id}`. `/lager/{id}` for a `ready` set `replace`s to `/studiesett/{id}` (so the back button does not return to the making screen). Someone else's set is 404 in every state (AD-10)."

### F-6 (Medium): Lost connection vs crash fallback is not classified

- **Source.** EXPERIENCE: lost connection during a round → inline "Fikk ikke kontakt med nettstedet …" with "Prøv igjen", the card stays on screen; server error → crash fallback page.
- **Gap.** With AD-2 and AD-12, the only request inside a round is the final completion `POST` ("Fullfør runden" / "Se resultatet"). The spine does not say how the fetch wrapper tells these apart. Note also that when the backend container is down, the Next rewrite answers with a 5xx and an HTML body, not the AD-14 JSON shape.
- **Suggested spine fix (Conventions, "Client errors" row, or AD-14).** The fetch wrapper returns one of: `network` (fetch threw), `http` with a parsed code, or `unknown` (non-JSON body). Rule: on a round's completion POST, `network`, `unknown` and any 5xx show the inline "Prøv igjen" and keep the round in memory; "Prøv igjen" re-sends the **same** `attempt_id` (AD-12 makes this safe). On page loads, 5xx or `unknown` throws to the crash fallback (F-7); 401 goes to F-2; `not_found` goes to not-found.

### F-7 (Medium): Not-found and crash pages have no home in the spine

- **Source.** EXPERIENCE: Not found (with "Til hjem", or "Til innlogging" and no HUD when logged out), Crash fallback with "Prøv igjen" and "Til hjem", NFR-11 "addresses that do not exist".
- **Gaps.**
  - No mapping to App Router files: `app/not-found.tsx`, `app/error.tsx` (with `reset()` as "Prøv igjen"), `app/global-error.tsx`.
  - Client components: errors thrown in effects or handlers are not caught by error boundaries unless rethrown during render. A rule is needed so every page handles it the same way.
  - `/studiesett/abc` (not a UUID): FastAPI path validation gives `invalid_input` per the Conventions table, so the page would show the generic error, not not-found.
  - Logged-out not-found: if middleware sends every unknown path without a cookie to `/logg-inn`, the "Til innlogging" variant never shows. Decide which one wins.
- **Suggested spine fix.** Add a row: "Not-found and crash: `app/not-found.tsx` and `app/error.tsx` / `global-error.tsx`. A page that gets `not_found` calls `notFound()`; a page that gets 5xx or `unknown` throws during render. Path ids that are not valid UUIDs are answered `404 not_found` (declare path params as `str` and parse in the route, or add a handler), never `invalid_input`."

### F-8 (Medium): Completion response, "+1" and HUD values are not fixed

- **Source.** EXPERIENCE end screens: score, "+90 XP", new total, streak, checkpoint, "+1" **only when the streak went up with this round**. HUD on every logged-in page, display only, from the server. Flame strip on desktop home.
- **Gap.** AD-12 says the completion POST is idempotent and "a repeat returns the stored result", and that streak and strip are derived. It does not say what the response contains, and "+1" is not stored, so a replay later in the day or the next day could compute a different answer.
- **Suggested spine fix (AD-12).**
  - Completion response: `{score, total, xp_earned, xp_total, streak, streak_went_up, today_counted}`.
  - `streak_went_up` is derived deterministically: true if this completion is the first one on its `oslo_day` (no earlier completion row with the same `oslo_day` for that owner). This gives the same answer on replay.
  - One progress read used by every HUD: `GET /api/progress → {xp_total, streak, today_counted, last_7_days: [{day, counted}]}`, owned by `progress`. The strip is computed from `completions.oslo_day` (already in AD-12), so no extra table.
  - Desktop top bar shows the username: `GET /api/me → {username}` (also used in F-2).

### F-11 (Medium): The rendering model is a decision, but only the memlog has it

- **Source.** Memlog: "Frontend pages are client components calling /api via one fetch wrapper." EXPERIENCE: unique `<title>` per screen, `{navn} – AI Study Buddy` for a set.
- **Gap.** The spine never says client components, so a story may fetch in a server component. That needs a second backend URL (`http://backend:8000`), cookie forwarding and different error handling. Dynamic titles also differ: the Next `metadata` API is for server components.
- **Suggested spine fix (Design Paradigm or Conventions).** "Pages are client components (`'use client'`) that call `/api` through `lib/api`. Server components are only thin wrappers and static `metadata`. No server-side fetch to the backend. Dynamic titles use React 19's `<title>` element in the page." State that the fetch wrapper always uses relative `/api/...` URLs.

### F-12 (Medium): Making-screen timer and the 2:00 line after reload

- **Source.** EXPERIENCE: "Har ventet {m:ss}", "Long wait (after 2:00)", "Reloading `/lager/{id}` shows the same wait".
- **Gap.** If the client starts counting at page load, a reload resets the wait to 0:00 and the long-wait line comes too late. Using `created_at` from the server and the phone clock breaks if the phone clock differs from the PC.
- **Suggested spine fix (AD-5 step 4).** The status endpoint returns `elapsed_seconds` computed by the server from `created_at` and the injectable clock. The client counts up from that value.

### F-18 (Low): Fonts

- **Source.** DESIGN Typography: self-hosted Rubik 500/600/700/800 and Source Serif 4 400, `font-display: swap`, no Google Fonts (NFR-6).
- **Gap.** The spine says "self-hosted WOFF2 in `public/fonts/`", which is right, but does not ban `next/font/google`. That loader downloads from Google during `next dev` / build, which needs network (NFR-1 offline) and is easy for an AI agent to reach for.
- **Suggested spine fix (Styling row).** "Fonts: `next/font/local` (or plain `@font-face`) with the committed WOFF2 files and their OFL licence text. Only the weights listed in DESIGN.md. Never `next/font/google` or a CDN."

### F-19 (Low): Motion is CSS only

- **Source.** EXPERIENCE Motion: four moments, all off under `prefers-reduced-motion: reduce`; never page transitions.
- **Gap.** technology.md uses the `motion` library; the spine does not say it is dropped. An agent may add it for the flip or confetti.
- **Suggested spine fix (Styling row).** "Motion with CSS transitions and keyframes only, no animation library. Every animation sits inside `@media (prefers-reduced-motion: no-preference)`."

### F-20 (Low): `lang` values and the root language

- **Source.** EXPERIENCE Accessibility Floor: `<html lang="nb">`; item text carries `nb`, `nn` or `en` (FR-12, WCAG 3.1.2).
- **Gap.** AD-3 lists `language` on `study_sets` but no values. The Text row says "`lang` comes from the set's stored language" but not the root.
- **Suggested spine fix.** "`study_sets.language` is one of `nb`, `nn`, `en` (BCP 47 codes, used as is in `lang`; default `nb`). The root layout sets `<html lang="nb">`. The generator gets the same code."

### F-21 (Low): Logout and the back button

- **Source.** PRD FR-2: "After logging out, no page with student data opens without logging in again."
- **Gap.** The browser's back-forward cache can show a page with XP and set names after logout without any request.
- **Suggested spine fix (AD-11).** "API responses send `Cache-Control: no-store`. Logged-in pages re-check the session on `pageshow` when `event.persisted` is true." Add a Playwright check for logout + back.

### F-22 (Low): Logged-in and logged-out layouts

- **Source.** EXPERIENCE: HUD on every logged-in page, none on log in, sign up and logged-out not-found.
- **Suggested spine fix.** Use App Router route groups, as in technology.md (`(app)`, `(auth)`): `src/app/(innlogget)/layout.tsx` (header with HUD and desktop top bar) and `src/app/(utlogget)/layout.tsx`. Show it in the Structural Seed tree.

### F-23 (Low): "«{navn}» er slettet." on home

- **Gap.** The home notice needs the deleted name after a client-side navigation. Not stated.
- **Suggested spine fix.** "After delete, the client navigates to `/` and passes the name through `sessionStorage` (one-shot flash), not in the URL." Small, but stops two stories doing it two ways.

### F-29 (Low): Dates on home rows

- **Gap.** "15 kort · 9. des" uses `created_at` (UTC). A phone in another time zone, or a set made just after midnight, shows the wrong day.
- **Suggested spine fix (Dates row).** "The frontend formats timestamps with `Intl.DateTimeFormat('nb-NO', {timeZone: 'Europe/Oslo'})`."

### Already covered (no action)

Routes in Norwegian (memlog list matches the EXPERIENCE IA table), dialogs as native `<dialog>` (Styling row), sets hidden on home while making (AD-5), double-click and reload safety on "Lag studiesett" (AD-5 Idempotency-Key), no second set on reload (AD-5), round reload or back mid-round saves nothing (AD-12 "abandoned sends nothing"), another student's set is not-found (AD-10), plain-text rendering (Text row), generation label text in one place (AD-9), seeded fixed option order (AD-7), flame strip derived from completions (AD-12), tokens from DESIGN.md frontmatter (Styling row).

## B. Next.js and Compose risks found while checking UX behaviour

### F-9 (Medium, verify): Phones on the LAN and `next dev`

- **Source.** NFR-8 and EXPERIENCE Responsive: phones open the site from the same Wi-Fi. Spine Deferred: Compose runs Next in dev mode.
- **Risk.** Recent Next.js versions block dev-server resources (`/_next/*`, HMR) requested from another host unless that origin is in `allowedDevOrigins` in `next.config.ts`. A phone at `http://192.168.x.y:3000` may then get a page that never hydrates: no buttons work. The dev server must also listen on `0.0.0.0` inside the container. Check this against Next 16.5 in the first frontend story.
- **Suggested spine fix (AD-1).** Either "`next.config.ts` sets `allowedDevOrigins` for private LAN ranges and the frontend listens on `0.0.0.0`", or run a production build for `npm start` (F-17), which avoids the issue.

### F-10 (Medium, verify): 10 MB uploads through Next middleware

- **Source.** FR-5 / FR-9: files over 10 MB get «Filen er for stor. Grensen er 10 MB.» from the server (NFR-7).
- **Risk.** When Next middleware (`proxy.ts` in Next 16) runs on a request, Next buffers the body with a default limit of about 10 MB. A file near or over the limit can be cut off or fail in the proxy before the backend can answer with `file_too_large`.
- **Suggested spine fix (AD-1 / AD-11).** "The middleware matcher excludes `/api/*`, so uploads go through the rewrite only. The backend enforces 10 MB and answers `file_too_large`. The client may also check `file.size` first for a quick message; the server check stays the rule." Add a test with an 11 MB file through the frontend port.

### F-24 (Low): Ports on the examiner's machine

- **Risk.** If Compose publishes Postgres on 5432 or the backend on 8000, `docker compose up` fails on a machine that already runs a local Postgres or another dev server. The UJ-3 examiner may have both.
- **Suggested spine fix (AD-1).** "Only the frontend port is published (default 3000, set by `FRONTEND_PORT` in `.env`). `db` and `backend` are reachable only on the Compose network." (technology.md 6.12 had port variables for this reason.)

### F-25 (Low): Next.js telemetry

- **Risk.** `next dev` and `next build` send anonymous telemetry to Vercel by default. It conflicts with the "no network after install" rule (NFR-1) and the privacy posture.
- **Suggested spine fix (AD-1 or AD-13).** "The frontend container sets `NEXT_TELEMETRY_DISABLED=1`."

## C. Research recommendations with architectural consequence

| Rec. | Landed? | Where |
|---|---|---|
| P1 model + backup as settings | Partly | AD-8 (backup), Deferred (model). Setting names missing → F-26 |
| P2 model test | Yes (deferred) | Deferred OQ-2 |
| P3 strict schema, require_parameters, zdr, data_collection | Yes | AD-8 constants |
| P4 validate, handle errors, retry once | Yes | AD-8 |
| P5 three options, program shuffles | Yes | AD-6, AD-7 |
| P6 verbatim quote, program assigns page | Partly | AD-6; original text for display missing → F-14 |
| P7 upload limit, credit limit, generous output, reasoning low | Partly | Upload limit in AD-4; output limit and reasoning missing → F-13; credit limit is README |
| P8 AI label | Yes | AD-9 |
| P9 language of output | Yes | `generate(pages, lang)`; no automatic check by PRD decision |
| P10 text only, delete | Mostly | AD-4, FR-29 path; "nothing else in the request" not stated → F-26 |
| P11 fixed notes, golden files, prompt version | Yes | AD-8 prompt version, AD-15 fixtures, `tests/golden/` |

### F-13 (Medium): Reasoning and output limit are not part of the fixed request

- **Source.** Research cross-insight 4 and P7; addendum 1.1: "Keep reasoning low or off. Set the output limit to at least 2 to 3 times the expected output … about 4,200 tokens … some endpoints allow only 8,192."
- **Gap.** AD-8 fixes the privacy and schema parameters as code constants but says nothing about `reasoning` or `max_tokens`. Without them, `finish_reason: "length"` (which AD-8 counts as 0 items) becomes the common case for models with reasoning on by default, and every AI set falls back.
- **Suggested spine fix (AD-8).** Add: "Every request also sends `max_tokens` (a constant, about 10 000, below the endpoint cap of the chosen model) and `reasoning: {"effort": "low"}` or reasoning off, whichever the chosen model supports (decided in OQ-2). These are constants in code next to the privacy parameters." Note that with `require_parameters: true`, providers that do not support a sent parameter are excluded, so test the chosen model with exactly this request.

### F-14 (Medium): Which quote text is stored

- **Source.** Research section 5 and addendum 1.2: "Removing hyphens can wrongly join real hyphenated words, so keep the original text for display. That is the text the student sees (FR-11)."
- **Gap.** AD-6 says the checker finds the quote after normalisation and sets `page_no`, but not what is saved as the quote: the model's string, the normalised string, or the matching span of the page text.
- **Suggested spine fix (AD-6).** "The checker stores as `quote` the matching span cut from the original `note_pages.text` (mapped back from the normalised match), never the model's string or the normalised form. The student can then find the stored quote in the PDF as is."

### F-26 (Low): Smaller research details

- **P1 / addendum 1.1 setting names.** AD-13 should list the settings: `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, optional `OPENROUTER_BACKUP_MODEL` (the addendum suggests these names). One place, so `.env.example`, README and code agree.
- **P10 nothing else in the request.** AD-8: "The request body holds only the fixed prompt, the page texts and the language code. No username, user id, set name or OpenRouter `user` field."
- **Open question "what does a set cost?".** Logging row: also log the `usage` token counts from the response (no text). It feeds OQ-2 and the manual review record.
- **P11 / NFR-3 recording fixtures.** Name a script, for example `backend/scripts/record_openrouter.py`, that records responses for the sample notes into `tests/fixtures/openrouter/` and strips headers and the key. Otherwise each developer records them differently.
- **P4 `Retry-After`.** AD-8: "If a 429 has `Retry-After` beyond the remaining budget, fall back at once." Small, keeps the 90 s promise.

## D. technology.md patterns: deliberately dropped vs silently dropped

**Deliberately dropped (memlog lines 14, 15, 18–20), no action:** Redis, Supabase Storage, Caddy, Railway, Cloudflare, backups and watchdog, payments, email, capability tokens, feature flags, admin role, plugin system, async SQLAlchemy + asyncpg, HS256 JWT, pydantic-ai, Tailwind and shadcn/ui.

**Kept:** FastAPI + uv, SQLAlchemy 2, Alembic, pydantic-settings, single origin with relative `/api`, zero-config mock fallback (AD-13), seeding on start, vertical slices with the same `identity` naming, SQLite in-memory tests, Vitest + Playwright, no secrets with `NEXT_PUBLIC_`, pypdf, httpx, bcrypt.

### F-15 (Medium): Healthchecks and start order

- **technology.md.** Healthchecks (`/api/health`), and Compose with services that wait for each other.
- **Gap.** Silently dropped. The backend entrypoint runs `alembic upgrade head` first. On a cold first start, Postgres can take several seconds to accept connections, so Alembic fails and the examiner's first `npm start` errors out (NFR-1, SM-2).
- **Suggested spine fix (AD-1).** "`db` has a `pg_isready` healthcheck; `backend` has `depends_on: db: condition: service_healthy`. The backend exposes `GET /api/health`; `frontend` depends on backend health, so the first page load does not hit a backend that is still migrating."

### F-16 (Medium): Concurrent idempotent inserts

- **technology.md.** "Never `rollback()` on the shared request session … use `INSERT … ON CONFLICT DO NOTHING`."
- **Gap.** The memlog drops the async part (and with it the `MissingGreenlet` reason), but the underlying problem stays: two concurrent POSTs with the same `attempt_id` (double tap plus "Prøv igjen", F-6) or the same `Idempotency-Key`. One hits the unique constraint and, without a rule, returns 500, which the client shows as the crash page.
- **Suggested spine fix (AD-12 and AD-5).** "Idempotent creates insert inside a savepoint (`session.begin_nested()`); on `IntegrityError` for the idempotency column they read and return the existing row. This works on both Postgres and SQLite (AD-15)." Add one test that posts the same `attempt_id` twice.

### F-17 (Medium): Production build vs dev mode is an assumption, not a decision

- **technology.md.** Multi-stage Dockerfile `node → npm ci → next build → output: standalone`.
- **Gap.** The memlog records dev mode only as an `(assumption)` (line 30), and the spine lists it under Deferred. Dev mode on the examiner's machine means slow first compile of each route (NFR-10 "within 1 second" will fail on first visit), the LAN origin issue (F-9), telemetry (F-25) and source mounts on Docker Desktop for macOS that are slow.
- **Suggested spine fix.** Make it an explicit decision with the user: either (a) `npm start` = production build (`next build`, `output: "standalone"`, backend without `--reload`) and a separate `npm run dev` with source mounts for development, or (b) keep dev mode for both and record the trade-offs above. Option (a) is what technology.md does and is closer to how the examiner should see the site.

### F-27 (Low): Drops that are not logged

These technology.md choices are gone from the spine but are not in the memlog drop list. For criterion 1 (documented decisions), one memlog line is enough:

- **TanStack Query v5 and zod.** The memlog even lists their checked versions (line 10), but neither is used. Say why: plain fetch wrapper plus generated OpenAPI types is enough for a small client; polling on `/lager/{id}` is one `setInterval`.
- **lucide-react, sonner, next-themes, geist, `motion`.** Replaced by DESIGN.md: custom inline SVG icons, no toasts, dark only, Rubik and Source Serif 4, CSS motion (F-19).
- **Per-IP rate limiting on auth and AI routes.** Fine to defer for a local-only v1, but put it in the Deferred table with the reason. A one-line guard worth considering: at most one set in `making` per user at a time, so a stuck double submit cannot burn AI credit.
- **CSP and security headers in `next.config.ts`.** Defer with reason (dev mode needs `unsafe-eval`; local only). `DOMPurify` is not needed because all user content is plain text (Text row).

### F-28 (Low): Idempotency-Key storage

- **Gap.** AD-5 uses an `Idempotency-Key` header, but the AD-3 table does not list where it is stored.
- **Suggested spine fix.** Add `idempotency_key` to `study_sets` with a unique constraint on `(owner_id, idempotency_key)`. The add-notes page creates the key when the page loads and keeps it until a set is created.

## Suggested order for the spine edit

1. F-1, F-2, F-3, F-4 (Must behaviours that would otherwise fail or loop).
2. F-5, F-6, F-7, F-8, F-11, F-12 (one frontend behaviour contract, best written as one new AD "Client navigation and error recovery" plus additions to AD-5, AD-12 and AD-14).
3. F-13, F-14 (AI request and checker details from research and addendum).
4. F-15, F-16, F-17 (setup robustness; F-17 needs a user decision).
5. Verify F-9 and F-10 in the first frontend story.
6. Low items in one pass, plus one memlog line for F-27.
