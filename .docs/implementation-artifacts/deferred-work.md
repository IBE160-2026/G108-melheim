- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Map HTTP 403/413/429 to fitting error codes instead of `invalid_input`.
  evidence: `_code_for_http_status` sends every unmapped 4xx to `invalid_input`; first real source is auth (Story 1.3/1.4) and uploads (2.4).
- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Run images as a non-root user and slim the frontend runtime image.
  evidence: Neither Dockerfile sets `USER`; runtime stage ships dev deps. Local-only stack, so low priority.
- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Add a README screenshot once the start page is styled (Story 1.2).
  evidence: Examiner guide suggests a screenshot; the 1.1 page is deliberately unstyled.
- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Add an automated check against Postgres (not only SQLite) once feature tables exist.
  evidence: Postgres path is verified only by the manual `docker compose up`.

## Deferred from: code review of spec-1-3-sign-up (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-1-3-sign-up.md`
  summary: The `password_too_long` text «Bruk høyst 72 tegn. Æ, ø og å teller som to.» is only exact for a–z plus æ, ø, å; é counts two and an emoji four bytes.
  evidence: Approved EXPERIENCE.md copy; changing it belongs to Steffen's open copy read-through (readiness M6).

## Deferred from: code review of spec-1-4-log-in-and-log-out (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-1-4-log-in-and-log-out.md`
  summary: Add an automated test that fails if the back-forward-cache hiding in `LoggedInShell` (`pagehide`/`pageshow`) is removed.
  evidence: The e2e back test passes through the proxy or the 401 redirect either way; a real bfcache restore cannot be forced reliably in this setup. The manual test-log row is the only check.
- source_spec: `.docs/implementation-artifacts/spec-1-4-log-in-and-log-out.md`
  summary: Give the failed `/api/me` state on logged-in pages a way to retry (crash fallback with «Prøv igjen»).
  evidence: Today the page shows the crash text in an alert and an empty main; Story 1.5 builds the crash page.
- source_spec: `.docs/implementation-artifacts/spec-1-4-log-in-and-log-out.md`
  summary: Let `src/proxy.ts` pass future `public/` files and the logged-out not-found page, and consider a `next` parameter so deep links survive log-in.
  evidence: The matcher only skips `api/`, `_next/`, `fonts/`, `favicon.ico`; Story 1.5 adds not-found and later stories add deep links.

## Deferred from: Story 1.5 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-1-5-home-page-with-empty-state-and-own-data-only.md`
  summary: Add a `next` parameter so a deep link opened while logged out returns to that page after log-in.
  evidence: Only `/` is protected so far; the first deep links (study set pages) arrive in Epic 2. Story 1.5 handled the other half of the 1.4 entry (the proxy now lets unknown addresses through to the not-found page) and the retry on a failed `/api/me`.

## Deferred from: code review of spec-2-1-paste-text-and-get-a-study-set-in-test-mode (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-2-1-paste-text-and-get-a-study-set-in-test-mode.md`
  summary: Cap the request body size before the 15 000-word check, so a very large paste is refused cheaply.
  evidence: `check_pasted` normalises and splits the whole text first; harmless on a local site, worth a limit with the 2.4 upload limits.
- source_spec: `.docs/implementation-artifacts/spec-2-1-paste-text-and-get-a-study-set-in-test-mode.md`
  summary: A lost response after a successful save plus a second press makes a second set.
  evidence: No idempotency key until Story 2.3.
