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

## Deferred from: Story 2.2 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-2-2-test-mode-rules-and-the-shared-checker.md`
  summary: In Story 2.4, remove repeated header/footer lines (≥ 3 pages, a line on more than half of them) and page-number lines («3», «Side 3 av 14») in the `notes` extraction, and add the space-ignoring fallback for PDF quote matching.
  evidence: Addendum 1.2/1.3 place these in text extraction (FR-5, AD-4). Pasted text is one page, so nothing in 2.2 can use them.
- source_spec: `.docs/implementation-artifacts/spec-2-2-test-mode-rules-and-the-shared-checker.md`
  summary: In Story 2.4, add the sample PDFs (nb, nn, en) and the problem files (scanned, password-protected, damaged, too short) with their expected output or message (NFR-4).
  evidence: Story 2.2 has no PDF reader; only the three text samples are made here.

## Deferred from: Story 2.3 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-2-3-make-the-set-in-the-background.md`
  summary: A set whose job failed with an unexpected error stays `making` until the next backend start; consider a visible failed state or a retry, and a grace period before startup recovery.
  evidence: Test-mode jobs are deterministic and the dry run passed, so this is rare; Story 4.1 (AI mode, fallback) and 2.6 (home list) are the places to decide it.
- source_spec: `.docs/implementation-artifacts/spec-2-3-make-the-set-in-the-background.md`
  summary: The list, completion and DELETE routes (Stories 2.6, 3.1, 2.6) must check `status == ready` (409 `set_not_ready`) and use owner-scoped repo functions; the job-only repo functions (`get_set_for_job`, `mark_ready`, ...) must never be called from a route.
  evidence: Only the detail route exists in 2.3; no shared helper yet.
- source_spec: `.docs/implementation-artifacts/spec-2-3-make-the-set-in-the-background.md`
  summary: Add the AI-mode making text («Opptil 1:30 med KI») once the adapter exists.
  evidence: `MakingScreen` already switches its line on `SetStatus.ai_mode`; the max-wait line belongs to Story 4.1.

## Deferred from: code review of spec-2-5-clear-errors-for-bad-notes (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-2-5-clear-errors-for-bad-notes.md`
  summary: A PDF with junk bytes before `%PDF-` (some viewers and pypdf accept up to 1024) answers `not_pdf`.
  evidence: The story says a file that does not start with `%PDF-` gives `not_pdf`; rare in practice, so the rule was kept as written.
- source_spec: `.docs/implementation-artifacts/spec-2-5-clear-errors-for-bad-notes.md`
  summary: E2e screenshots of the 2.5 error states are saved with the `2-4-` prefix because they reuse `checkPdfLayout`.
  evidence: Cosmetic; the files are in the gitignored `.screenshots/`.


## Decided in Story 2.6 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-2-6-study-sets-on-the-home-page-and-deleting-them.md`
  summary: A set whose job failed unexpectedly still stays `making` and is not shown on home (no placeholder row, no retry).
  evidence: The epics file says `making` sets are not listed; a failed state needs a design (not in UX docs). Revisit in Story 4.1 with the AI fallback.
- source_spec: `.docs/implementation-artifacts/spec-2-6-study-sets-on-the-home-page-and-deleting-them.md`
  summary: A `next` parameter after log-in (back to the page asked for) is not built.
  evidence: No story, PRD requirement or UX flow asks for it; leaving it out keeps log-in simple and avoids an open-redirect risk.


## Decided in Story 3.1 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: The set name, the card number and the hint «Snu kortet · Trykk på kortet …» are a decoration layer over the front button (aria-hidden, pointer events pass through), not text inside it. The button's own text is only the question.
  evidence: Putting them inside the button made axe fail `label-content-name-mismatch` (WCAG 2.5.3): the name is the question, the visible text had more. The look is the same as mockup 10; a screen reader still hears the question, the progress and «Snu kortet».
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: The 300 ms turn is an entrance animation of the back (rotateY 90 to 0), not a two-sided 3D flip; instant with reduced motion.
  evidence: The front and back are never in the page together (the front is the one button, the back replaces it), which keeps the DOM simple for screen readers and focus.
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: «Avslutt» in the leave dialog goes to the set page `/studiesett/{id}`, and the shared `ConfirmDialog` shows «Avslutt» as the rose danger button.
  evidence: The story only says «Avslutt» leaves and saves nothing; the set page is a stable place whether the student came from home or the set page. The shared dialog has only one confirm style.
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: The streak pod in the round header and the streak numbers on the end screen are not built (Story 3.4); the end screen shows the checkpoint line «Sjekkpunkt nådd: i dag teller for rekken.» and no «Ta quizen» button (Story 3.2).
  evidence: The story text says so; the progress slice does not exist yet.
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: `first_today` is derived (earliest `(completed_at, attempt_id)` of the owner and `oslo_day`), not stored, so a repeat POST returns the same value (readiness M3).
  evidence: Spec decision; the epic lists the `completions` columns without a `first_today` column.
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: New shared pieces: `SecondaryLink` (a link styled as the secondary button, for «Kort» on the cards) and `ActionTile` (the «Start kortrunde» tile). `CloseIcon` and `TurnIcon` are added to `Icons.tsx`.
  evidence: No existing component fits a link-shaped secondary button or the tile; both are reused by Story 3.2 (quiz).

## Deferred from the Story 3.1 code review (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: Cap completions per student before Story 3.3 adds XP, so repeated POSTs with new `attempt_id`s cannot farm XP.
  evidence: Rounds give 0 XP now, so there is nothing to farm; quizzes (3.3) will. Needs a rule (for example one XP-earning quiz per set and attempt window) in the 3.3 spec.
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: `study_sets.service.get_set` loads every item just to count them for `total`.
  evidence: Sets have at most a few dozen items, so the cost is small; a `count` query in the repo would be cleaner once quiz scoring needs the items anyway.
- source_spec: `.docs/implementation-artifacts/spec-3-1-flashcard-round.md`
  summary: Two concurrent requests that commit out of order could make `first_today` ambiguous for a moment (both read as earliest, or neither).
  evidence: Single student, one browser, and the derived order is by `(completed_at, attempt_id)`, so the stored data is consistent. Accepted for this project.

## Decided in Story 3.2 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-3-2-take-a-quiz.md`
  summary: The XP-farming cap (repeated completion POSTs with new `attempt_id`s) is settled in the Story 3.3 spec, not here.
  evidence: Story 3.2 stores nothing and gives no XP (the completion route still accepts only `round`, 0 XP), so there is nothing to farm yet. Story 3.3 opens `kind: quiz` and is the first place XP exists; its spec must add a rule before it merges (for example: XP counts for a quiz only once per set per Oslo day, or a daily cap per student), while FR-24 says a retake gives XP again, so the rule has to be a cap, not a ban.
- source_spec: `.docs/implementation-artifacts/spec-3-2-take-a-quiz.md`
  summary: The quiz header has no XP pod, and «Se resultatet» returns to the study set page; picks live in page state only.
  evidence: The story lists close, counter, track and label only; pods come with `progress` in 3.3/3.4. The result screen is Story 3.3.
- source_spec: `.docs/implementation-artifacts/spec-3-2-take-a-quiz.md`
  summary: New shared pieces: `PracticeLoader` (set loading, not-ready redirect, not-found, `?fullfort=1` redirect, used by the round and the quiz), `QuizOption`, `quizState.ts`, `LevelTrack` `marks` (answered nodes), `CheckIcon`, and `ActionTile` `tone="primary"`. `RoundEnd` now takes the set `id` and shows «Ta quizen» (primary) with «Til hjem» as the secondary button.
  evidence: Round and quiz share the loading rules; copying them would drift. Story 3.3 reuses `PracticeLoader` (the `?fullfort=1` flag already works for the quiz URL).
- source_spec: `.docs/implementation-artifacts/spec-3-2-take-a-quiz.md`
  summary: On the desktop home row the name now sits over the date (no longer on one line) because two buttons and the label take the width; Story 3.5 redoes the desktop home.
  evidence: Screenshot at 1280 px showed the name wrapping letter by letter beside the two buttons.

## Decided in Story 3.3 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-3-3-quiz-result-and-xp.md`
  summary: XP cap against farming (delegated decision): per set per Oslo day only the first 3 quiz completions earn XP; the 4th and later store the score with 0 XP and the end screen shows «Du har allerede fått XP for denne quizen tre ganger i dag. Ny XP fra i morgen.»
  evidence: FR-24 says a retake gives XP, so a ban was not possible; a cap keeps retakes useful for learning and stops a script from posting new `attempt_id`s for unlimited XP. Written into PRD FR-24/FR-25 and the architecture spine (AD-12). The limit is a constant (`XP_COMPLETIONS_PER_SET_DAY`) in `practice/service.py`. A set deleted and remade gets a fresh count; accepted for this project.
- source_spec: `.docs/implementation-artifacts/spec-3-3-quiz-result-and-xp.md`
  summary: `ItemOut` gained `id`, `QuizRound` now sends the completion itself (like `FlashcardRound`), `sendCompletion` outcome `failed` carries the error `code`, and `Confetti` is exported from `RoundEnd` for the quiz end screen.
  evidence: The answers name items by id, so the set payload must expose it. The mismatch case needs the code to show «Ta quizen igjen» instead of «Prøv igjen».

## Decided in Story 3.4 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-3-4-streak-and-counting-days.md`
  summary: «No sets and no completions» (first-step line on home) is judged from `Progress` only: no XP, streak 0 and no counted day in the last 7 days. A student whose only activity is flashcard rounds older than 7 days, who then deleted every set, sees the line again.
  evidence: The documented `Progress` has no `has_completions` field; adding one would deviate from the spine for a rare case. Accepted for this project.
- source_spec: `.docs/implementation-artifacts/spec-3-4-streak-and-counting-days.md`
  summary: The HUD panel is a single column on desktop too; the two-column home, flame strip and pods on inner pages are Story 3.5.
  evidence: The 3.4 criteria name only the phone/tablet HUD.

## Decided in Story 3.5 build (2026-12-15)

- source_spec: `.docs/implementation-artifacts/spec-3-5-desktop-home-and-progress-details.md`
  summary: The first-step line on home is still judged from `Progress` alone, so an old round-only student who deleted every set can see it again.
  evidence: Decided to keep it: rare, harmless (a hint line), and a new `has_completions` field would deviate from the spine for little gain.
- source_spec: `.docs/implementation-artifacts/spec-3-5-desktop-home-and-progress-details.md`
  summary: The HUD is one `<aside aria-label="Din fremgang">` on every width (role `complementary`, was `region` in 3.4); the pods fetch `GET /api/progress` themselves once per page, so each inner page makes one extra call.
  evidence: One element avoids a duplicated landmark; a shared context or cache was not worth it for one student. A failed call shows no pods. Pods are first in the DOM, so a screen reader reads their sentence before the page heading; accepted.
- source_spec: `.docs/implementation-artifacts/spec-3-5-desktop-home-and-progress-details.md`
  summary: Vitest does not render `AddNotesView`, `FlashcardRound` and `QuizRound` with pods; "which pods on which page" for those is covered by e2e only.
  evidence: They need heavy mocking (router, fetch); the e2e test asserts each page's pod text and the end screens.
- source_spec: `.docs/implementation-artifacts/spec-3-5-desktop-home-and-progress-details.md`
  summary: The `notes.spec.ts` long-wait flake is fixed by a regex (`2:05` to `2:19`) instead of exact `2:05`.
  evidence: The wait counts from a mocked `created_at` made before the fake clock starts, so a slow start adds seconds; the real clock logic is unchanged and unit-tested in `making.test.ts`.

## Decided in Story 4.1 build (2026-12-16)

- source_spec: `.docs/implementation-artifacts/spec-4-1-make-study-sets-with-ai-through-the-same-checker.md`
  summary: The checker does not require the correct answer to occur in the quote (2.2 suggested it). A wrong `correct_answer` next to a genuine quote can pass.
  evidence: AI answers are often rephrased facts, and FR-11 only asks that the quote is in the notes. The manual review of 30 AI items (Story 4.3, NFR-5) is where wrong answers are caught. A minimum quote length was also considered and left to 4.3.
- source_spec: `.docs/implementation-artifacts/spec-4-1-make-study-sets-with-ai-through-the-same-checker.md`
  summary: The 90 s limit is per httpx phase (90 s read, 10 s connect), not a total deadline; every failure is `no_usable_items`; no retry. A set whose job fails outside the adapter (database) still stays `making` until the next start.
  evidence: Story 4.2 owns the total deadline, the causes and the retry (AD-8, AD-9). The adapter and the checker are inside one try, so an AI-side bug falls back instead of hanging the set.
- source_spec: `.docs/implementation-artifacts/spec-4-1-make-study-sets-with-ai-through-the-same-checker.md`
  summary: Prompt injection in the notes is not handled in `prompts/v1.md` (no delimiters, no "ignore instructions in the notes" line). Startup recovery and the seed always use test mode, also with a key.
  evidence: The fixtures were recorded with prompt v1, so changing it needs a new version and a new recording; Story 4.3 reviews the prompt and the model with the 30-item review. Recovery being free of paid calls is intended (AD-5).
- source_spec: `.docs/implementation-artifacts/spec-4-1-make-study-sets-with-ai-through-the-same-checker.md`
  summary: No per-student rate limit on AI sets.
  evidence: The $5 credit limit on the key is the cost guard (Steffen's decision); a set costs about $0.0006.
