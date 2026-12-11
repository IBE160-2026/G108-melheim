---
title: "Examiner-lens review: AI Study Buddy PRD"
created: 2026-12-11
reviewed: "prd.md and addendum.md (updated 2026-12-11, status: draft)"
---

# Examiner-lens review: AI Study Buddy PRD

This is an ad-hoc review that reads the PRD the way the examiner will read the repo: as the plan that the stories, code and tests will be traced to. It was checked against the [examiner guide, part 1](../../../course/sensorveiledning-del1.md) and the [assessment checklist](../../../assessment-checklist.md).

These were also read for context: the brief and its addendum, the [lecturer's feedback](../../briefs/brief-ai-study-buddy-2026-09-27/tilbakemelding-product-brief.md), the research report, the test-mode brainstorm, this folder's `.memlog.md`, the session logs, `README.md`, `.gitignore` and [`technology.md`](../../architecture/technology.md).

`prd.md` and `addendum.md` were not changed.

**Severity:**

- **Critical:** would sink a criterion or stop the examiner.
- **High:** likely to cost marks on a heavily weighted criterion, and cheap to fix now.
- **Medium:** a real gap with a limited effect.
- **Low:** polish.

## Verdict

The PRD is a strong, testable plan that already aims at the examiner guide. It needs targeted additions, not a rewrite. No finding is critical and five are high:

- The example key in `.env.example` would put the examiner's README run into AI mode.
- The examiner can see AI mode only through one screenshot.
- Nothing is marked as optional.
- No rule says how the requirement IDs carry into stories, tests and PRs.
- Nothing limits what setup may need, while an unrelated architecture file sits where the next step will look.

## Answers to the review questions

**Criterion 6: README and runnability.** This is mostly handled well. NFR-1, NFR-2, FR-3, UJ-3 and SM-2 make running without a key the main path, and FR-16 says plainly that AI mode needs credit. There are two gaps. The example key value would make the examiner's run use AI mode with a fake key (H1), and one screenshot is thin evidence for AI mode (H2). NFR-1 also sets no limit on what setup may require (H5). The fallback label wording is slightly wrong for a key with no credit (L2).

**Criterion 3: testing.** This is strong. Most FRs have checkable numbers or named test cases, for example FR-4, FR-9, FR-17, the FR-27 table and FR-29. NFR-3 keeps all tests free of key and network. The gaps:

- No rule links test names to requirement IDs, and manual results have no named place (H4).
- A few terms cannot be checked by a test (L1).
- The rule that tests never use the network has nothing that enforces it (L4).

**Criterion 1: process.** The base is good: stable IDs, a source on each requirement, rejected alternatives with reasons, the differences from the brief, and open questions tied to the story that answers them. What is missing is the rule that carries the IDs into stories, tests and PRs, and a change log (H4). The links between journeys and requirements have small mismatches (L3). The clearest example of Steffen overriding the AI (OQ-1) is not visible in the addendum (L6).

**Criterion 4: design and UX.** The PRD gives the UX step good hooks:

- **Messages:** a message for each error (FR-1, FR-2, FR-9, NFR-11).
- **Empty state:** an empty home page that explains the first step (FR-28).
- **Progress:** shown while a study set is made and during practice (FR-15, FR-21, FR-23).
- **Right or wrong:** shown in text, not by colour alone (FR-23, NFR-9).
- **Accessibility:** keyboard use, contrast, labels, 200 % zoom and touch targets (NFR-9).
- **Screen sizes:** from 360 px phones to desktop (NFR-8, SM-5).

What is missing is alt text and accessible names, and screen-reader announcements for feedback that appears on the page (M3).

**Criterion 2: scope.** The feature list matches the lecturer's "minimal v1" and the brief, and every cut in §6.2 has a reason. But the acceptance detail sits at the upper end of medium, and nothing is marked as optional (H3; see the [over-scope check](#over-scope-check-easy-medium)). FR-13 and FR-18 disagree about the promise of at least 10 items, and addendum §3 does not list that change from the brief (M1).

**Criterion 7: repository.** NFR-2 and FR-16 cover `.env`, `.env.example`, the history and the logs well, and `.gitignore` already matches them. The gaps: `technology.md` describes another product (H5), and the local database file and uploads are not covered yet (L5).

**Warning signs in section 5 of the guide.** See the [table near the end](#warning-signs-guide-section-5). The PRD makes most of them less likely. Unless fixed, it makes two more likely: "planning documents describe a different app" (H3, H5) and "AI documentation cannot be linked to real changes" (M2).

## How well the PRD sets up each criterion

| # | Criterion (weight) | Support in the PRD | Main findings |
|---|---|---|---|
| 1 | Process and AI control (30 %) | Good base. Needs a traceability rule and a change log. | H4, H3, L3, L6 |
| 2 | Functionality and scope (20 %) | The right features, but a high bar, and AI mode is hard for the examiner to see. | H2, H3, M1, M5 |
| 3 | Quality assurance and testing (15 %) | Strong. | H4, M2, M4, L1, L4, L7 |
| 4 | Design and user experience (10 %) | Good hooks, with gaps in accessibility. | M3, L2 |
| 5 | Code quality and architecture (10 %) | A clean split: two generators behind one interface, and one checker. The stack is left to the architecture step. | H5, M4 |
| 6 | README and runnability (10 %) | Strong intent, with one contradiction. | H1, H2, H5 |
| 7 | Tidy repository (5 %) | Good rules for `.env`. | H5, L5 |

## Findings

| ID | Severity | Criteria | Location | Finding |
|---|---|---|---|---|
| H1 | high | 6, 4, 7 | NFR-2, UJ-3, Glossary, FR-8, FR-19 | The example key in `.env.example` puts the examiner's run into AI mode |
| H2 | high | 2, 3, 6 | FR-16, NFR-3, NFR-5, addendum 2.12 | The examiner can see AI mode only through one screenshot |
| H3 | high | 2, 1 | §4, §5, §6.1 | Nothing is marked as optional |
| H4 | high | 1, 3 | §0, NFR-3, NFR-5, SM-2, SM-5 | No rule carries the IDs into stories, tests, PRs and manual test records, and there is no change log |
| H5 | high | 6, 7, 5 | NFR-1, §0, `technology.md` | No limit on what setup needs, and an unrelated architecture file is in the architecture folder |
| M1 | medium | 2, 3 | FR-13, FR-18, addendum §3 | "At least 10 items" conflicts with keeping 1 to 9 AI items |
| M2 | medium | 3, 1 | NFR-5, FR-12, SM-3, OQ-2 | The AI review rule is open-ended, and its record has no home |
| M3 | medium | 4 | NFR-9 | No alt text or accessible names, and feedback is not announced |
| M4 | medium | 3, 5 | NFR-7, FR-17 | Notes and AI text are not required to be shown as plain text |
| M5 | medium | 2, 4, 7 | §6.2, NFR-8, SM-5, SM-6, NFR-6 | Hosting and phone access are not settled, and SM-6 conflicts with the privacy rule |
| L1 | low | 3 | FR-18, NFR-10, FR-13, FR-5, FR-1, FR-2, NFR-8, FR-29 | Terms a test cannot check |
| L2 | low | 4, 2 | FR-14, FR-18, UJ-4, NFR-6 | The fallback label does not match the fallback causes |
| L3 | low | 1 | UJ-1, UJ-2, FR-11, FR-14, FR-28 | The links between journeys and requirements do not match both ways |
| L4 | low | 3, 5 | NFR-3 | Nothing enforces the rule that tests run without key or network |
| L5 | low | 7, 6 | NFR-2, NFR-4, FR-16, NFR-1 | Repo hygiene for new kinds of files |
| L6 | low | 1 | addendum §2 | The best evidence of human steering is hidden |
| L7 | low | 3, 2 | NFR-4 | NFR-4 asks for expected output that some files cannot have |

### H1: The example key in `.env.example` puts the examiner's run into AI mode

- **Severity:** high. **Criteria:** 6, also 4 and 7.
- **Location:** prd.md NFR-2 (example value `OPENROUTER_API_KEY=din-nøkkel-her`), UJ-3 ("copies `.env.example` to `.env`"), Glossary ("AI mode", "Test mode"), FR-8, FR-19.
- **Issue:** In UJ-3 the examiner copies `.env.example` unchanged, so the key becomes the placeholder `din-nøkkel-her`, which is not empty. The glossary and FR-19 use AI mode whenever a key "is set", and NFR-2 promises test mode only for an empty or missing key. The examiner would see three problems:
  - The privacy notice for AI mode ("the notes text is sent to OpenRouter …").
  - Every upload sends the notes text to OpenRouter with a fake key, then falls back.
  - Every new study set carries the fallback label "the AI service did not answer".

  The site still runs, but it contradicts the README's "runs without AI" and looks broken. The example value came from the note pasted on 2026-12-06 (`.memlog.md`).
- **Fix:** Ship `OPENROUTER_API_KEY=` empty in `.env.example`, with a comment such as `# tom = testmodus`, and define "a key is set" as not empty after trimming spaces. Add an acceptance check to NFR-2 and UJ-3: copying `.env.example` unchanged starts the site in test mode, with the test-mode privacy notice and label.

### H2: The examiner can see AI mode only through one screenshot

- **Severity:** high. **Criteria:** 2, also 3 and 6.
- **Location:** prd.md FR-16 (last two bullets), NFR-3 ("saved answers"), NFR-5. addendum 2.12, option B.
- **Issue:** Since the OQ-1 decision, an examiner without credit sees only test mode. Test mode blanks a word in sentences from the notes. The product's main promise, that AI turns notes into flashcards and quizzes, rests on one screenshot. The "saved answers" from the fake AI provider may be written by hand, so no test shows real model output getting through the checker. The guide lets the examiner judge from code, tests, screenshots and video, but only from what is in the repo.
- **Fix:** Require that at least one saved answer per language in the fake provider is a real OpenRouter response, recorded from the sample notes, so that a test shows real model output passing the checker. Have the README do three things:
  - Show both modes side by side: a flashcard back with quote and page, and the feedback after a quiz answer.
  - State the known limits of test mode from addendum 1.3.
  - Link the NFR-5 review record.

  A short screen recording is a good extra if the file is kept small.

### H3: Nothing is marked as optional

- **Severity:** high. **Criteria:** 2 and 1.
- **Location:** prd.md §4 and §5 (all FRs and NFRs), §6.1.
- **Issue:** All 29 FRs and 12 NFRs read as must-haves. That includes details such as a backup model, removing headers and footers, spreading items across pages, four browsers, and a 30-item review on every change. The examiner compares the documents with the code (step 7 of the guide) and expects anything left out to be described and explained. For an easy-medium project this is a high bar, and every requirement that is not built becomes a gap the examiner can see.
- **Fix:** Tag every FR and NFR as Must, Should or Could. A simple rule: Must covers the brief's success criteria and everything UJ-3 touches, and the [over-scope check](#over-scope-check-easy-medium) lists candidates for Should and Could. When a Should or Could is not built, mark it "not in v1" in the PRD with a one-line reason.

### H4: No rule carries the IDs into stories, tests, PRs and manual test records, and there is no change log

- **Severity:** high. **Criteria:** 1 and 3.
- **Location:** prd.md §0. NFR-3, NFR-5 ("recorded in the project documents"), SM-2, SM-5 ("a manual test log"). The frontmatter (only `updated:`).
- **Issue:** The IDs are stable and used well inside the PRD. But the PRD does not say:
  - how stories, test names, commits or PRs refer to the IDs
  - where manual results are stored: the SM-2 dry run, SM-5, the NFR-8 browser checks, the NFR-9 keyboard test and the NFR-5 review
  - how later changes to the PRD are recorded

  The examiner looks for a path from requirement to story to commit or PR to test. The examiner also looks for planning documents that are "used and updated, not generated once". Inside the PRD, the only sign of updates is the `updated:` date. The decision trail is in the hidden `.memlog.md` and in the session logs. The PRD is still `status: draft` on a branch that has not been pushed. If it is merged through a PR before stories cite it, the version they trace to will be on `main`.
- **Fix:** Add a short "Traceability" paragraph to §0 with four rules:
  - Each story lists the FR and NFR IDs it realizes.
  - Each automated test has the ID in its name, for example `FR-27: streak resets after a missed day`.
  - Manual checks go into one named test log, with ID, date and result.
  - A change log at the end of the PRD lists each later change, with the story or PR that caused it.

  A CI check on pull requests that runs the test command would make NFR-3's "all tests pass before merge" visible to the examiner.

### H5: No limit on what setup needs, and an unrelated architecture file is in the architecture folder

- **Severity:** high. **Criteria:** 6, 7 and 5, and the warning sign "planning documents describe a different app".
- **Location:** prd.md NFR-1 and §0 (inputs). [`.docs/planning-artifacts/architecture/technology.md`](../../architecture/technology.md).
- **Issue:** NFR-1 sets the goal (the site runs from the README on a clean machine) but does not limit what setup may need. The only file in the architecture folder describes another product with many services: FastAPI, Next.js, Caddy, Postgres, Redis, Supabase and Docker Compose. The architecture step works in `planning-artifacts` and can take an existing architecture document as input.

  If the stack drifts that way, the examiner's 15–20 minutes to get the site running becomes a real risk. An examiner who opens that file also sees a plan for a different app. This is already an open item in [`issues.md`](../../../../.logs/steffen-melheim/issues.md).
- **Fix:** Add to NFR-1 that setup needs only the listed runtime and its package manager, with a lockfile: no Docker, no separately installed database server, no system libraries and no CDN assets, so the site also works offline. Resolve the open item on `technology.md` before the architecture step, by moving it out of `planning-artifacts` or labelling it as unrelated, and say in PRD §0 that it is not an input.

### M1: "At least 10 items" conflicts with keeping 1 to 9 AI items

- **Severity:** medium. **Criteria:** 2 and 3.
- **Location:** prd.md FR-13 (first sentence), FR-18 (third bullet). addendum §3.
- **Issue:** FR-13 promises at least 10 items for notes with 800 or more words of running text, but FR-18 keeps 1 to 9 AI items without falling back. The promise is tested only in test mode, so a story for FR-13 cannot pass in AI mode. The brief's success criterion ("at least 10 flashcards" from a PDF) is narrowed twice, by the 800-word condition and by the AI-mode exception. Addendum §3 lists neither.
- **Fix:** Limit FR-13's promise to test mode, and make 10 items a target for AI mode that the NFR-5 review measures. List both narrowings in addendum §3.

### M2: The AI review rule is open-ended, and its record has no home

- **Severity:** medium. **Criteria:** 3 and 1, and the warning sign "AI documentation is general and cannot be linked to real changes".
- **Location:** prd.md NFR-5, FR-12 (last bullet), SM-3, OQ-2.
- **Issue:** NFR-5 requires a hand review of 30 items "when the AI model or the instructions to the AI change". The instructions change often while the site is being built. The rule will then either cost many paid reviews or be broken in a way the commit history shows. "Recorded in the project documents" does not say where. Nothing requires the instructions themselves to be in one versioned file, so a review cannot be tied to a commit.
- **Fix:** Keep the instructions to the AI in one versioned file. Require the 30-item review when the model changes and once on the submitted instructions and model. Store each review in one named file linked from the README, with the date, model, instructions version, items, pass or fail for each check, and what was changed. The OQ-2 model test can be the first entry.

### M3: No alt text or accessible names, and feedback is not announced

- **Severity:** medium. **Criteria:** 4.
- **Location:** prd.md NFR-9.
- **Issue:** The guide and the checklist name alt text, and NFR-9 does not. A game-like site will have icons for the streak, XP and turning a card, and these need names. Some feedback appears without a new page: right or wrong after an answer, "3 of 12", "making the study set", and upload errors. Nothing requires this feedback to be announced to screen readers.
- **Fix:** Add to NFR-9:
  - every image has alt text, and every button that shows only an icon has an accessible name
  - quiz feedback, progress, the in-progress message and error messages are announced to screen readers
  - the page language is set to Bokmål

  The automated checker and the keyboard test already in NFR-9 can cover these.

### M4: Notes and AI text are not required to be shown as plain text

- **Severity:** medium. **Criteria:** 3 (awareness of security) and 5.
- **Location:** prd.md NFR-7. FR-17 (list of broken answers).
- **Issue:** The site shows notes text and AI answers back to the student, and neither can be trusted. A pasted note or an AI answer could contain HTML or a script. NFR-7 does not require them to be shown as plain text, and showing the blanked word in test mode tempts the code to build HTML. Nothing says that the server checks the quiz answers itself, so a result sent from the browser might be accepted as it is.
- **Fix:** Add to NFR-7 that notes text and AI output are always shown as plain text, never as HTML, and add a `<script>` case to FR-17's list and to the tests for pasted text. Also require that the server works out the score and XP from the submitted answers.

### M5: Hosting and phone access are not settled, and SM-6 conflicts with the privacy rule

- **Severity:** medium. **Criteria:** 2, 4 and 7 (privacy).
- **Location:** prd.md §6.2, NFR-8 (Safari on iPhone), SM-5, SM-6, NFR-6, OQ-3.
- **Issue:** The PRD does not say whether the site will be hosted anywhere. NFR-8, SM-5 and SM-6 need a phone, and in SM-6 three fellow students do UJ-1, which means uploading notes, on their own phones. If they use AI mode with their real notes, that conflicts with NFR-6 and OQ-3, which allow only own or made-up notes until the legal points are answered. A public site with the paid key would also let anyone spend the credit.
- **Fix:** Add to §6.2 that public hosting is out of scope. Say how phones are checked: with the browser's device emulation, or by opening the local site from a phone on the same Wi-Fi, as the README explains. Make SM-6 use the sample notes or test mode.

### L1: Terms a test cannot check

- **Severity:** low. **Criteria:** 3.
- **Location:** prd.md FR-18, NFR-10, FR-13, FR-5, FR-1, FR-2, NFR-8, FR-29.
- **Issue:**
  - FR-18 tries again "if there is time left", but does not say how much time is enough. NFR-10 does not say whether the 90 seconds include making the study set in test mode after a fallback.
  - FR-13 says items are "spread over the pages", but gives no measure.
  - FR-5 says lines "repeated on most pages", but gives no threshold.
  - NFR-10 says "a normal laptop", but names no machine to measure on.
  - FR-1 says "letters". Are æ, ø and å allowed? The case-insensitive unique check depends on the answer.
  - FR-2 says no page with student data opens after logout. The browser's back button can still show a saved copy unless those pages are marked not to be cached.
  - NFR-8 names no check for the four browsers.
  - FR-29 tests only that the data is removed. Nothing tests that XP and the streak stay the same.
- **Fix:** Give each one a number or a named check. For example:
  - two tries of at most 40 seconds each, inside the 90 seconds
  - "more than half the pages" for headers and footers
  - items from at least half of the pages that have usable sentences
  - a recorded smoke test for each browser

  Add "XP and streak unchanged after delete" to the FR-29 test.

### L2: The fallback label does not match the fallback causes

- **Severity:** low. **Criteria:** 4 and 2.
- **Location:** prd.md FR-14 (third bullet), FR-18 (fourth bullet), UJ-4, NFR-6 (last bullet).
- **Issue:** FR-14 has one fallback text, "the AI service did not answer". FR-18 promises that the label says why, and lists causes where the service did answer: an error such as no credit (UJ-4), no item passing the checker, or a model that cannot meet the privacy settings. UJ-4 shows the mismatch: OpenRouter answers with an error, and the label says that it did not answer.
- **Fix:** Use one accurate general text, for example "the AI service could not be used", or one text per cause. Make FR-14, FR-18 and UJ-4 match.

### L3: The links between journeys and requirements do not match both ways

- **Severity:** low. **Criteria:** 1.
- **Location:** prd.md, the "Realized by" lines under UJ-1 and UJ-2, and the "Realizes" lines in FR-11, FR-14 and FR-28.
- **Issue:** FR-11 says it realizes UJ-1 and UJ-2, but neither journey lists FR-11. FR-28 says it realizes UJ-1, which does not list it. UJ-1 lists FR-14, which does not list UJ-1. Many FRs have no "Realizes" line at all. The coverage check in the epics step therefore cannot rely on both directions.
- **Fix:** Keep the links in one direction only, using the "Realized by" line under each journey, or fix the three mismatches.

### L4: Nothing enforces the rule that tests run without key or network

- **Severity:** low. **Criteria:** 3, also 5.
- **Location:** prd.md NFR-3.
- **Issue:** "Tests never call OpenRouter" is a rule, but nothing enforces it. With a paid key in the developer's `.env`, one wrong connection in the code makes a real, paid call over the network. It passes unnoticed on the developer's machine and fails for the examiner. The test of the 90-second limit will also wait 90 real seconds unless the clock is faked.
- **Fix:** Add that the test setup removes the API key and blocks the network, so any real call fails the test, and that time limits are tested with a fake clock. Consider running a linter in the same command (criterion 5).

### L5: Repo hygiene for new kinds of files

- **Severity:** low. **Criteria:** 7 and 6.
- **Location:** prd.md NFR-2, NFR-4, FR-16, NFR-1.
- **Issue:**
  - **Database and uploads:** `.gitignore` covers `.env` and logs, but not a local database file or a temporary upload folder, which most stacks create.
  - **Large files:** the README screenshots, a possible video and the scanned sample PDF can grow large.
  - **Recorded AI responses:** these must not include the request headers, which hold the key.
  - **Passwords:** NFR-2 says no password is in the repo, but FR-3 puts the test user's password in the README.
  - **Hidden folders:** the planning documents are in `.docs/` and `.logs/`, which Finder and Explorer hide by default.
- **Fix:** Add three things to NFR-2:
  - The local database, uploads and logs are never committed. Update `.gitignore` when the stack is chosen.
  - README media and sample files stay small.
  - "No password" means no real password.

  Make NFR-1's README links name `.docs/` and `.logs/` explicitly.

### L6: The best evidence of human steering is hidden

- **Severity:** low, but cheap and valuable. **Criteria:** 1.
- **Location:** addendum §2 (row 2.12 and the table). `.memlog.md`.
- **Issue:** Row 2.12 explains option B, but does not say that the AI recommended option A and Steffen chose B. At level A–B the guide asks for examples of the group judging, correcting and steering the AI critically, and this is one. That fact, and which assumptions were left to the AI, are recorded only in the hidden `.memlog.md`. The lecturer suggested a daily limit on AI generation, and the PRD does not record it as considered.
- **Fix:** Add a short "decided by" note to the rows in addendum §2, for example 2.12: "The AI recommended A. Steffen chose B because …". Add a row for the daily-limit suggestion, explaining why the credit limit on the key is enough for a site that runs locally.

### L7: NFR-4 asks for expected output that some files cannot have

- **Severity:** low. **Criteria:** 3 and 2.
- **Location:** prd.md NFR-4.
- **Issue:** "Each file comes with saved expected test-mode output and expected key points for the AI review." That includes the problem files (scanned, password-protected, too short), which give an error rather than items. It also asks for key points for every file, even those not used in the AI review.
- **Fix:** Say that problem files come with the expected error message instead, and that key points are needed only for the files used in the AI review.

## Over-scope check (easy-medium)

The features match the lecturer's minimal v1, which the lecturer called "a solid, medium project". The weight is in the acceptance detail. The items below are the clearest candidates for Should or Could (H3), or for a simpler version.

| Item | Where | Why it is heavy | Suggested tier or simpler version |
|---|---|---|---|
| A backup model, and a second try within a time budget | FR-16, FR-18, UJ-4 | An extra setting, more branches and timing tests. Trying again with a bad key (401) or no credit (402) cannot succeed, yet UJ-4 does it. | Could: drop the backup model. Try again once, with the same model, and only after a timeout, a 429 or a 5xx error. |
| A 30-item hand review on every change to the model or the instructions | NFR-5 | Open-ended. Each review costs paid calls and manual work. | Must only when the model changes and on the final instructions (M2). |
| Comparing three models, with logs of misquotes and tokens | OQ-2 | A small experiment of its own. | Test the shortlist in order, and stop at the first model that passes the NFR-5 checks. |
| Expected test-mode output and AI key points for every sample file | NFR-4 | At least nine files, each with two kinds of expected output. | Key points only for the files used in the AI review (L7). |
| Four browsers, including Safari on iPhone | NFR-8 | Each browser is a manual check to run and record. | Must: Chrome and Safari on iPhone, or WebKit emulation. Should: Firefox and Edge. |
| Removing headers and footers, and spreading items over pages | FR-5, FR-13, addendum 1.3 | Rules of thumb that need their own tests and thresholds. | Should. |
| Wrong options with the same word ending, and relaxing the filter for weak sentences | addendum 1.3 | Fine-tuning of test-mode quality. | Could. |
| A user check with three fellow students | SM-6 | Needs phone access and real users (M5). | Keep it optional, and use the sample notes. |

Keep as Must the brief's success criteria and everything UJ-3 touches:

- accounts and own data only (FR-1, FR-2, FR-4)
- adding notes, with clear errors and the privacy notice (FR-5, FR-6, FR-8, FR-9)
- items, references and the checker (FR-10, FR-11, FR-17)
- test mode, and basic AI mode with fallback and labels (FR-14, FR-16, FR-18, FR-19)
- flashcards, quiz, XP and streak (FR-21 to FR-28)
- NFR-1 to NFR-3, NFR-7, NFR-9 and NFR-11

## Warning signs (guide section 5)

| Warning sign | Effect of this PRD | Findings |
|---|---|---|
| Most of the code arrives in one or a few commits | Not affected by the PRD itself. The eight feature areas split naturally into small stories. | none |
| Planning documents describe a different app | More likely: `technology.md` is in the architecture folder, and the PRD promises more than may be built. | H3, H5 |
| The README is a template, or its commands fail | Less likely because of NFR-1 and SM-2. More likely because of the placeholder key and the missing limit on setup. | H1, H5 |
| API keys, passwords or `.env` files are committed | Less likely because of NFR-2 and FR-16. A paid key makes a leak more costly. | L5 |
| `node_modules`, build folders or large binary files | Mostly covered by `.gitignore`. Watch the local database, the scanned sample PDF and README media. | L5 |
| Tests fail or only test trivial things | Less likely: the PRD names meaningful tests, such as the checker, fallback, quotes, the streak at midnight and on summer-time change days, and own data. | L4 |
| Dead code or leftovers from rejected AI attempts | A small risk from model-test scripts and experiments with the instructions (OQ-2, NFR-5). | M2 |
| AI documentation is general and cannot be linked to changes | More likely, unless the instructions are versioned and the review record has a named home. | M2, H4 |

## What to keep

- **The examiner as a user:** UJ-3 is a journey for the examiner, and SM-2 is a dry run of it.
- **Testable streak rules:** the table in FR-27, including the midnight case, and the summer-time days in NFR-3.
- **"The AI writes, the program checks":** the shared checker, and quotes and page numbers set by the program (FR-10, FR-11, FR-17).
- **Visible fallback:** the fallback is never silent, every study set has a generation label, and the privacy notice matches the mode (FR-8, FR-14, FR-18).
- **Traceable reasons:** a source on each requirement, rejected alternatives with reasons, the differences from the brief, and the map of inputs (addendum §2 to §4).
- **Open questions with an owner:** each is tied to the story that answers it (OQ-2, OQ-4, OQ-5).
- **Explained cuts:** the out-of-scope list gives a reason for each cut, including the lecturer's feedback (§6.2).
- **Counter-metrics:** SM-C1 to SM-C3 guard against loosening the checker or pushing time on the site.
- **Not by colour alone:** right and wrong are shown in text (FR-23, NFR-9).
