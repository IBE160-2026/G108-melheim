# Reconciliation: product brief → PRD

- **Input checked:** `.docs/planning-artifacts/briefs/brief-ai-study-buddy-2026-09-27/`: `brief.md` (status final, updated 2026-11-30), `addendum.md`, and `tilbakemelding-product-brief.md` (the lecturer's feedback on the first brief, 2026-10-06, in Norwegian).
- **Checked against:** `prd.md` and `addendum.md` in this folder (both updated 2026-12-11).
- **Date:** 2026-12-11. This was a read-only check, so `prd.md` and `addendum.md` were not changed.
- **Line numbers** (l.) refer to the files as they were on this date.
- **Not flagged (known, deliberate):** friends, duels and multiplayer are cut; the site falls back to test mode when the key is missing or the AI fails; the default model is paid with zero data retention; difficulty is capped at easy-medium. The cap comes up only because the PRD never states it (G3).

PRD §0 says the PRD "builds on these inputs and does not repeat them". So each gap below is one of two things: a change the PRD makes without recording it, or a brief idea that the next steps (UX, architecture, stories) need from the PRD but will not find there. Most fixes are one line.

## Summary

| # | Gap | Severity |
|---|---|---|
| G1 | The idea that studying should "feel more like a game", and that the users like games, is gone from the PRD | High |
| G2 | The success criterion "at least 10 flashcards from a PDF" is narrowed, and the change is not recorded | High |
| G3 | The input-mapping table covers only 4 points from the brief addendum, nothing from brief.md and not the lecturer's feedback. The easy-medium rule is never stated | Medium-high |
| G4 | The PRD does not say who the users are, or name the "Made for Norway first" difference | Medium |
| G5 | The lecturer's suggestion of a daily AI limit is neither adopted nor set aside | Medium |
| G6 | GDPR is not named, and leaving out account deletion is not checked against it | Low |
| G7 | The brief's "one simple web stack, no real-time, no payment" is not passed on to the architecture step | Low |
| G8 | Two slips in what the PRD says the brief says ("(brief)" for no email; "outside the brief") | Low |
| G9 | The Vision changes how the brief describes the problem ("Students know …") | Low |
| G10 | "Nynorsk is best effort" is not listed as a difference from the brief | Low |

## Gaps

### G1. "Feels more like a game" is missing (High)

- **Brief:** brief.md Executive Summary (l.14): "a website that makes studying feel more like a game". Who This Serves (l.46): students "like games, and would rather do anything than read notes". Vision (l.120). Feedback, part 2, criterion 4 (l.99): "Mobilbruk og spillfølelse gir et tydelig designgrunnlag" (mobile use and the feel of a game give a clear basis for the design).
- **PRD:** missing. The words game, fun and motivation do not appear anywhere. The Vision (l.32) keeps only "a visible reward". The only rule for voice is NFR-12 (l.467): "short and plain sentences". Layout and wording are left to the UX step (l.22, l.353) with no goal for how practice should feel. §6.3 (l.499) and SM-C3 (l.519) limit the XP rules, which is fine, but they say nothing about the feel either.
- **Why it matters:** this is the brief's main idea, and the lecturer named it as the basis for the design. If the PRD leaves it out, nothing tells the UX step or the stories to make the end screens, XP and streak feel rewarding. Examiner criterion 4 looks for design choices made for the target group.
- **Fix:** Add one sentence to §1 (or to the introduction of §4.8) saying that practice should feel like a short, rewarding game on the phone, with a fast start and clear XP and streak feedback on the end screens, within the limits of SM-C3, as a goal for the UX step.

### G2. "At least 10 flashcards from a PDF" is narrowed, and the change is not recorded (High)

- **Brief:** brief.md Success Criteria (l.54): "A student can upload a PDF with selectable text and get at least 10 flashcards, each with a page reference to the notes." This is the lecturer's own example (feedback l.24). The brief addendum (l.21) left only one case for the PRD to decide: notes that are too short.
- **PRD:** FR-13 (l.213) promises 10 items only for notes with "at least 800 words of running text (full sentences, not bullet lists)", and the test for it covers test mode only (l.215). FR-18 (l.265) keeps 1 to 9 AI items for notes of any length, which conflicts with FR-13 for long notes. SM-1 (l.505) still says that every criterion in the brief passes. Addendum §3 (l.95–101) does not list the change. No reason is given for leaving out bullet lists. The rule in addendum §1.3 that sentences have about 8 to 30 words (l.53) suggests it is a test-mode limit.
- **Why it matters:** lecture slides exported to PDF are mostly bullet lists. So the promise leaves out notes the target users will often have, and SM-1 would test a weaker criterion than the one in the brief.
- **Fix:** Add a bullet to addendum §3 saying that the brief's "at least 10 flashcards" now holds for PDFs with at least 800 words of running text, explaining why bullet lists are left out and that AI mode may keep 1 to 9 items (FR-18), and make FR-13 say which mode it guarantees.

### G3. The input-mapping table misses most of the brief (Medium-high)

The four brief rows in addendum §4 (l.125–128) are accurate (see the table further down). These are missing:

- **Brief addendum l.17:** "The target difficulty is easy to medium. When there is a choice, pick the simpler solution." There is no row for it. The PRD uses the rule in single choices (addendum 2.9 at l.84, §6.2 at l.486) but never states it as a rule: the words easy, medium and difficulty do not appear in prd.md or addendum.md. The architecture step and the stories need this rule.
- **Rejected alternatives in the brief addendum (l.28–30):**
  - ready-made test content: handled in addendum 2.11, but there is no row
  - XP only for the first correct answer: FR-24 keeps the brief's rule, but there is no row
  - source references as a third difference from other tools: not mentioned at all (see G4)
- **Scope change in the brief addendum (l.13):** it went to §6.2 (l.484), but there is no row.
- **brief.md:** there are no rows for it at all, although it is the main input. Its sections went to SM-1, FR-24 to FR-27, §6, FR-16, FR-19, NFR-2, NFR-4, NFR-6 and UJ-2. Two of its ideas went nowhere (G1, G4).
- **tilbakemelding-product-brief.md:** it is not in the list of inputs in §0 and not in the table. The PRD mentions it once, without a link, in §6.2 (l.484).
- **Fix:** Add rows for these items and for the feedback file, each pointing to its FR or section or saying "not used, because …", and state the easy-medium rule once in PRD §0.

### G4. The PRD does not say who the users are, or name "Made for Norway first" (Medium)

- **Brief:**
  - Who This Serves (l.46): "University and college students, starting in Norway. They use their phones all the time, like games, and would rather do anything than read notes."
  - What Makes This Different (l.42): "Made for Norway first … We support both Norwegian and English material from the start."
  - Executive Summary (l.16).
- **PRD:**
  - §2 (l.39–58) has jobs to be done, non-users and journeys, but no line that says who the main users are. The words university and college do not appear, and Norway is never named as the market.
  - §1 keeps the first difference ("The bet", l.32) but not the second. Norway first exists only as features (FR-12, NFR-12) and in addendum 2.10 (l.85).
  - The Vision now leads with references and "The AI writes, the program checks" (l.30–37). These are good features for trust. But the brief addendum (l.30) rejected references as a difference from other tools, because NotebookLM already gives citations, so they should not take the place of Norway first.
- **Fix:** Add one sentence at the top of §2 that names the main users the way the brief does, and one line in §1 that names "made for Norway first: notes in Bokmål, Nynorsk and English" as the second difference from other tools.

### G5. The lecturer's suggestion of a daily AI limit is not handled (Medium)

- **Brief side:** feedback, main change 3 (l.25): "En daglig grense for KI-generering kan likevel være et nyttig tiltak for å holde kostnadene nede" (a daily limit on AI generation can still help keep costs down). Brief Risks (l.113): "AI costs money."
- **PRD:** missing. The only limit on cost is a credit limit on the key (NFR-2 at l.384, addendum l.24). The default model is now paid (OQ-1), so in AI mode every upload from any account spends credit, and the PRD does not say why there is no limit per student.
- **Fix:** Add a line to §6.2 saying that a daily AI limit per student is left out of v1, because the site runs locally and the credit limit on the key caps the cost.

### G6. GDPR is not named (Low)

- **Brief:** Risks (l.114): "Student data must be handled according to GDPR, and uploaded material may be protected by copyright." The feedback (l.46) says the same.
- **PRD:**
  - NFR-6 (l.419–427) keeps stored data to a minimum, FR-29 deletes notes, and FR-8 covers copyright. But GDPR is not named anywhere.
  - §6.2 (l.486) leaves out deleting the account "to keep accounts simple", without saying how a student's username, XP and history are deleted if the student asks.
  - OQ-3 (l.525) leaves out an open question from the research: does GDPR's household exemption cover a course project? (research.md l.105, l.182)
- **Fix:** Add the household-exemption question to OQ-3, and one sentence to NFR-6 on how the rest of a student's account data is deleted on request in v1.

### G7. The brief's limits on the tech stack are not passed on to the architecture step (Low)

- **Brief:** Technical Choices (l.104): "One simple web stack, with no real-time technology or payment solution." Feedback, criterion 5 (l.100): "velg én enkel webstakk" (choose one simple web stack).
- **PRD:** missing from addendum §1, "Input for the architecture step". It follows from the scope in §6.2 but is never stated.
- **Fix:** Add one bullet to addendum §1 that repeats the brief's rule: one simple web stack, no real-time technology and no payment solution.

### G8. Two slips in what the PRD says the brief says (Low)

- **Brief:** the Not Included list (l.91–100) names "Password reset, email verification and login through other services" (l.97), plus Premium, AI summaries, apps, tools for teachers, Canvas and spaced repetition.
- **PRD:**
  - §4.1 (l.109) says "There is no email … (brief)". But the brief rules out only email *verification*, and using a username instead of an email is the PRD's own choice (addendum 2.5).
  - §6.2 (l.485, l.490) says that items the brief lists as Not Included are "outside the brief".
- **Fix:** In §4.1, cite addendum 2.5 instead of the brief for "no email", and in §6.2 write "excluded by the brief" instead of "outside the brief".

### G9. The Vision changes how the brief describes the problem (Low)

- **Brief:** The Problem (l.21): "Many just re-read their notes. Research shows that testing yourself … helps you remember much more, but making them yourself takes a lot of time."
- **PRD:** §1 (l.28): "Students know that testing themselves works better than re-reading." The brief does not claim that students know this, and the PRD drops the point that many students just re-read.
- **Fix:** Reword the sentence as "Research shows that testing yourself works better than re-reading, but many students just re-read, and making flashcards by hand takes time."

### G10. "Nynorsk is best effort" is not listed as a difference from the brief (Low)

- **Brief:** Success Criteria (l.56): "Norwegian notes give flashcards and quiz questions in Norwegian". Made for Norway first (l.42).
- **PRD:** FR-12 (l.207) makes Nynorsk best effort in AI mode and gives the reason. But addendum §3 does not list it, and SM-1 does not say whether Bokmål items made from Nynorsk notes meet the brief's criterion.
- **Fix:** Add a bullet to addendum §3 saying that the brief's criterion is met for Bokmål and English in both modes and for Nynorsk in test mode, while Nynorsk in AI mode is best effort (FR-12).

## Check of the input-mapping table (PRD addendum §4)

| Brief item | Row in addendum §4 | Accurate? | Notes |
|---|---|---|---|
| Addendum: short notes and limits (l.21) | FR-5, FR-6, FR-13 | Yes | FR-9 (no item can be made) also applies. |
| Addendum: what a reference looks like (l.22) | FR-11 | Yes | FR-6 (pasted text has quotes only) also applies. |
| Addendum: how test mode makes items (l.23) | FR-19, §1.3 | Yes | The rule that the same input gives the same output is in FR-19. |
| Addendum: one interface language (l.24) | NFR-12 | Yes | Addendum 2.10 explains the choice of Bokmål. |
| Addendum: easy to medium, pick the simpler solution (l.17) | None | Missing | Not stated anywhere in the PRD (G3). |
| Addendum, rejected: ready-made test content (l.28) | None | Missing | Handled in addendum 2.11. |
| Addendum, rejected: XP only for the first correct answer (l.29) | None | Missing | FR-24 keeps "correct answers give XP every time (brief)". |
| Addendum, rejected: references as a third difference (l.30) | None | Missing | Not mentioned (G4). |
| Addendum: scope change (l.13) | None | Missing | §6.2 (l.484). |
| Addendum: competitors and evidence | None | Left out on purpose | Addendum l.9 says they stay in the brief's addendum. |
| brief.md, all sections | None | Missing | See "Checked and consistent" below for where they went (G3). |
| Lecturer's feedback (whole file) | None | Missing | Not in the list of inputs in §0 either (G3). |

## Lecturer's feedback: how each point is handled

| Feedback point | Where | Status in the PRD |
|---|---|---|
| Strength: compete with the phone; testing yourself beats re-reading | l.18 | Kept: §1 Vision and "The bet" (l.28–32). |
| Strength: AI errors are bad for learning; show where the answer comes from | l.19 | Kept: FR-11, FR-14, NFR-5, SM-3. |
| Main change 1: one user, with friends and duels later | l.23, l.70–71 | Handled: §6.2 (l.484) removes them (a known change). |
| Main change 2: success criteria that can be tested | l.24 | Handled: SM-1. But criterion 1 is narrowed without being recorded (G2). |
| Main change 3: business model out of v1 | l.25 | Handled: §6.2 (l.485). |
| Main change 3: a daily AI limit to keep costs down | l.25 | **Not handled** (G5). |
| AI features: a way to report errors | l.42 | Left out, with a reason: §6.2 (l.488) and addendum 2.4. |
| Security and privacy: GDPR and copyright | l.46 | Partly: FR-8, NFR-6, OQ-3. GDPR is not named (G6). |
| The quality of AI questions needs test material the group knows well, and references | l.59 | Handled: NFR-4, NFR-5, FR-11. |
| Plan a test mode and ready-made test users | l.61 | Handled: FR-19 and FR-3. One test user is enough now that users share nothing. |
| Who This Serves: describe one concrete student, for example on the bus | l.85 | Handled: UJ-2 (and UJ-1). |
| Criterion 1: document the decision to reduce the scope | l.96 | Handled: §6.2 and the brief addendum (l.13). |
| Criterion 3: write the rules for points and streak; test notes with expected questions | l.98 | Handled: FR-24 to FR-27, NFR-4. |
| Criterion 4: mobile use and the feel of a game as the basis for the design; sketch practice on mobile | l.99 | Mobile is handled (NFR-8, SM-5), and sketches are left to the UX step (l.353). **The game feel is missing** (G1). |
| Criterion 5: one simple web stack, no real-time technology or payment | l.100 | Only implied by §6.2 (G7). |
| Criterion 6: test mode and test users for the examiner | l.101 | Handled: NFR-1, FR-3, UJ-3. |
| Criterion 7: test notes in their own folder, keys in `.env` outside Git | l.102 | Handled: NFR-4, NFR-2. |

## Checked and consistent (no action)

- **Problem** (brief l.20–24): the phone wins, students study in ways that work poorly, and little rewards keeping going. Covered by §1 (l.28–32) and the jobs to be done (l.43–45). See G9 for one change in wording.
- **Solution** (l.28–35): upload, then practise one flashcard or quiz question at a time, with the score, XP and streak at the end. Covered by FR-5, FR-6 and FR-21 to FR-24. The PRD adds feedback after each answer, which the brief does not rule out.
- **First difference, competing with the phone** (l.41): covered by "The bet" (l.32) and SM-C3 (l.519).
  - A quiz left before the end saves nothing (FR-23, and the edge case in UJ-2).
  - This change is listed in addendum §3 and 2.8, and a quiz has at most 15 questions, so the promise of short sessions still holds.
- **Bus example** (l.48): covered by UJ-2.
- **Success criteria 2 to 8** (l.55–61): covered by FR-6 (pasting instead of uploading, listed in §3), FR-12 (see G10), FR-24 and FR-27, FR-25 to FR-27, NFR-1 and FR-3, FR-19, FR-11 and SM-4, and NFR-8 and SM-5.
- **Rules for points and streak** (l.65–72): covered by FR-24 to FR-27 and the Glossary. The streak examples (l.342–349) match the brief's rules. Adding XP when the quiz is completed is listed in addendum §3.
- **Scope, included and not included** (l.80–100): covered by §6.1 and §6.2 (see G8 for the wording).
- **Technical choices** (l.105–107): OpenRouter, test mode without a key, `.env` kept out of Git, and test notes in their own folder. Covered by FR-16, FR-19, NFR-2 and NFR-4.
- **Risks** (l.111–114):
  - AI mistakes: FR-11, FR-14, NFR-5, SM-3.
  - AI cost: test mode, NFR-2 and addendum 2.12.
  - Privacy and copyright: FR-8, NFR-6 and OQ-3 (see G6).
  - "Big competitors could copy us" is a market risk for the pitch, not a requirement for v1.
- **Vision and business model** (l.116–125): long-term ideas, and the brief says they are "not part of this project". The PRD is right to leave them out.
- **Accounts** (l.82): using a username instead of an email is the PRD's own choice, and addendum 2.5 gives the reason.
- **The test user's sample study set** (FR-3) does not go against the brief addendum's rejection of ready-made test content. Addendum 2.11 explains why.
