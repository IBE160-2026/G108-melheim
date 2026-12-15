# Implementation readiness: AI Study Buddy

Date: 2026-12-15. Read-only check of `.docs/planning-artifacts/epics.md` (4 epics, 21 stories) against the PRD + addendum, ARCHITECTURE-SPINE.md (+ technology.md), DESIGN.md and EXPERIENCE.md. The three earlier epics reviews (coverage, dependencies, acceptance criteria) were read first; their fixes were checked against the files rather than repeated.

## Verdict: PASS

A developer can build all 21 stories in order without making product, architecture or UX decisions that no document records. Every FR, NFR, UX-DR and AD is traced to at least one story. There are no forward dependencies. The binding decisions the stories rely on (the API shapes, error codes, endpoint paths, table columns, causes, copy and layout widths) are written down. The few places where a decision is left open (the test-command mechanism, the polling interval and the test-mode constants) are deliberately handed to a named story.

What remains are small doc-sync gaps and a few minor unrecorded choices. None of them blocks implementation. Fix them in passing, ideally before the story that touches them.

## Findings (ordered by severity)

No blockers. No major findings.

### Minor

**M1 (fixed 2026-12-15 in Story 2.2: AD-6 and the epics inventory now say "inside a single page, the first page if several"). The spine still said "exactly one page", while the stories say "first page wins".**
- Where: ARCHITECTURE-SPINE.md, AD-6 "Checker" bullet (line ~135, "finds the quote in exactly one page"). The same wording is copied into the epics.md inventory (line 126). Compare Story 2.2, AC 3 (line 665: "if a quote matches on several pages, the first of those pages is used") and its test (line 680: "quote found on two pages → first page").
- Why it matters: "exactly one page" can be read as "the quote must be unique", which means the item is dropped. A developer who treats the spine as binding would build the opposite of the story and its test. The AC-14 fix landed in epics.md but not in the spine. Under CLAUDE.md, a deviation must update the document.
- Fix: bmad-architecture (or bmad-correct-course). Reword AD-6 to "found inside a single page; on several pages the first is used", and fix the inventory line in epics.md.

**M2. No linter or formatter is chosen anywhere.**
- Where: the spine's Consistency Conventions and Stack table, Story 1.1, and technology.md. None of them mention ruff, ESLint, Prettier or Biome.
- Why it matters: Story 1.1 builds the scaffold and the one test command, so the developer will either skip linting or pick a tool ad hoc. Examiner criterion 5 asks for a consistent style, "gjerne støttet av linter eller formatterer".
- Fix: bmad-architecture adds one convention row (for example ruff for the backend, ESLint + Prettier for the frontend, run by the one test command). Alternatively, bmad-create-epics-and-stories adds an AC to Story 1.1.

**M3. `first_today` on an idempotent repeat is not specified.**
- Where: Story 3.1, AC "Fullfør runden" (lines 955–957) and Story 3.3 (line 1058): "a repeat POST … returns the stored result". The `completions` table (line 936) has no `first_today` column. Spine AD-12 has the same gap.
- Why it matters: the lost-connection retry ("Prøv igjen") is the exact case where the first POST may already have succeeded. If `first_today` is recomputed naively on the repeat, it comes back `false` and the «+1» badge silently disappears. The developer has to choose between storing the flag and deriving it as "is this attempt the earliest completion of its `oslo_day`".
- Fix: bmad-create-epics-and-stories (Story 3.1). Add either a stored column or the derivation rule, plus a pytest for the repeat case.

**M4. The error codes for 401 (no session) and 500 (server error) are not named.**
- Where: Story 1.1, AC on error handling (lines 366–369), and Story 1.4 (line 505: "gives `401`"). Spine AD-14 says every 4xx/5xx body carries an `ErrorCode`, and `errors.ts` must have a text for every code.
- Why it matters: the developer must invent code names (for example `not_authenticated`, `server_error`) and decide what `errors.ts` holds for them, even though the UI never shows them as text (401 redirects, 500 shows the crash page).
- Fix: bmad-create-epics-and-stories (Story 1.1 or 1.4). Name both codes and say which existing EXPERIENCE text each maps to: UX-DR53 for 401, UX-DR52 for the crash page.

**M5. The epics inventory still uses the old 4xx wording.**
- Where: epics.md inventory lines 127 (AD-9: "a 400/404-style error") and 132 (AD-8). Compare spine AD-9 table (line ~183: "any other 4xx except 408 and 429") and Story 4.2 (line 1292), which agree with each other. Spine AD-8 (line ~168) also still says "400 or 404-style".
- Why it matters: this is low risk, because Story 4.2 is precise. But a developer reading AD-8 alone could leave 403/413 unmapped.
- Fix: bmad-architecture aligns the AD-8 wording with the AD-9 table. bmad-create-epics-and-stories aligns the inventory lines.

**M6. The Norwegian copy read-through is still open.**
- Where: EXPERIENCE.md, Voice and Tone header (line ~94) and Open Questions item 1 (line ~425). epics.md line 182 still says the copy is "[ASSUMPTION], pending one read-through by the user before stories are written".
- Why it matters: no decision has to be invented, because all copy exists word for word. But if the read-through changes copy after the stories are implemented, `errors.ts`, `labels.ts` and the Vitest text checks change with it. It is cheapest to do it before Story 1.3, which is the first story with user copy.
- Fix: the user does the read-through, then bmad-ux records it as done (or bmad-correct-course if copy changes after stories have started).

### Nits

**N1. The username rule is narrower than the PRD, and the PRD was not updated.**
- Where: Story 1.3 (line 430), regex `^[A-Za-z0-9ÆØÅæøå_-]{3,30}$`. PRD FR-1 says "letters".
- Why it matters: «René» or «Zoë» is refused. It is a recorded decision, but CLAUDE.md asks that the PRD be updated when the code narrows it.
- Fix: bmad-prd adds one clause to FR-1.

**N2. The health and mode router is not reflected in the spine.**
- Where: Story 1.1 puts `GET /api/health` and `GET /api/mode` in a system router in `app/main.py`. The spine's layer table gives `core` no routes, and D-12's "spine line" was not added.
- Fix: bmad-architecture adds one line.

**N3. Concurrency tests on SQLite `StaticPool` cannot run truly in parallel.**
- Where: Story 2.3 (line 728, "two concurrent requests with the same key") and Story 3.1 (line 957, "race on the unique key"), under AD-15 SQLite `StaticPool`.
- Why it matters: the developer must work out how to simulate the race, for example by pre-inserting the row and asserting the IntegrityError path returns the stored result.
- Fix: bmad-create-epics-and-stories adds one sentence to each test AC.

**N4. The epics inventory still says end-screen values come from `CompletionResult`.**
- Where: epics.md UX-DR47 (line 238) and UX-DR49 (line 240). The streak now comes from `GET /api/progress` (AD-12), and Stories 3.3 and 3.4 are correct.
- Why it matters: this is inventory text only.
- Fix: bmad-create-epics-and-stories.

## Heading format check (parser)

- All 4 epics use `## Epic N: Title` (lines 327, 576, 920, 1221). All 21 stories use `### Story N.M: Title`: 1.1–1.5, 2.1–2.7, 3.1–3.6 and 4.1–4.3. There are no `####` headings.
- Watch out: the summary section "## Epic List" (lines 303, 309, 315, 321) uses `### Epic N: Title`. A parser anchored on `^## Epic \d+:` is fine. An unanchored match on `## Epic` would also hit these four lines and count every epic twice.

## Checked and found fine

- **Traceability.** Every FR-1–FR-29, NFR-1–NFR-12, UX-DR1–UX-DR65 and AD-1–AD-15 appears in at least one story's **Requirements:** line (checked by script). The FR Coverage Map matches the epic FR lists. No story cites an ID that does not exist in the PRD or the UX docs. There are no orphan stories.
- **Earlier review fixes landed in the other docs.** Spine: AD-5 `sessionStorage` key and the concurrent-race rule, the AD-8/AD-9 4xx mapping, AD-11 `POST /api/auth/login` and the 401 exception, AD-12 with no progress in `CompletionResult` plus `first_today`, and `SetStatus.name`. EXPERIENCE.md: the four added texts (`password_too_long`, `invalid_input`, `set_not_ready`, `answers_mismatch`) with a change note, plus the `first_today` badge rule.
- **Story order and independence.** Tables are added in the first story that needs them (users 1.3, sessions 1.4, sets/pages/items 2.1, status/key 2.3, completions 3.1, model/prompt 4.1). Later additions (buttons, pods, HUD, dialog numbers) are explicitly deferred to named later stories, and each story works on its own. Epic 2 works without Epics 3–4, and Epic 3 works without Epic 4. `ai_mode` stays false until 4.1.
- **Slice graph.** No cycles, and practice does not call progress. Each story names the frontend module for every view, and the shared-folder rule is stated in the Epic List.
- **API contracts.** The endpoint paths and statuses the stories need are named (`/api/auth/register|login|logout`, `/api/me`, `/api/mode`, `/api/study-sets` 201→202, `/status`, `/completions` with body shapes, `DELETE` 204, `/api/progress`). The shapes match the spine's Shared API shapes.
- **Numbers agree across PRD, addendum, spine and stories.** 30 pages, 10 MB (10,485,760 bytes), 15,000 words, 80 characters, 40-word quotes, 1–15 items, 800 words → 10 items, 90 s, one retry with at least 10 s left, 30-day session, 72-byte bcrypt limit, XP = 10 × correct, the six streak cases, Europe/Oslo days, model `openai/gpt-6-luna`, ≤ 50 NOK / about USD 4, 30 reviewed items / 80 %.
- **Generation causes.** The six causes, the label copy, the fewer-items texts by cause, and the single home `components/ui/generation-label/labels.ts` are consistent across the spine, EXPERIENCE.md and Stories 2.1, 4.1 and 4.2.
- **Tech adaptation.** The spine states the drops from technology.md as explicit rules (sync SQLAlchemy, no JWT, no Tailwind/shadcn, no TanStack Query, no CI), and the architecture reconcile review logs them. A developer would not drift back to the preferred stack.
- **Open decisions are delegated to named stories with a logging duty.** OQ-2 is decided. OQ-4 goes to Story 2.4 (with a stop-and-ask rule), OQ-5 and the addendum §1.3 constants to Story 2.2, the polling interval to Story 2.3, and the test-command mechanism to Story 1.1. OQ-3 (legal) does not block building.
- **Tests.** Every story has an automated test AC that runs without a key or network, including 4.3 (the fixture-model test). The e2e + axe tier starts in 1.2.
