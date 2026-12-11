---
title: "Reconciliation: brainstorm B1 (test mode) against the PRD"
created: 2026-12-11
input: ../../../brainstorming/brainstorm-test-mode-question-generation-2026-12-03/brainstorm-intent.md
compared_with: prd.md and addendum.md (both updated 2026-12-11)
---

# Reconciliation: brainstorm B1 (test mode) against the PRD

A read-only check of where each point of the test-mode brainstorm ended up. prd.md and addendum.md were not changed.

- **Input:** [brainstorm-intent.md](../../../brainstorming/brainstorm-test-mode-question-generation-2026-12-03/brainstorm-intent.md) (B1, 2026-12-03).
- **Also read:** `brainstorm.html` in the same folder, only to see what vague words in the intent meant ("long enough", "similar length", "reference lines", where the shuffle lives). The PRD's `.memlog.md`, to see which brainstorm points Steffen decided on.

**Status words used below**

- **PRD**: a requirement in prd.md covers it.
- **Addendum**: only addendum.md has it. The addendum says it "adds no requirements", so these points have no requirement ID.
- **Changed**: the PRD does something else and explains why.
- **Decided**: a "To decide" question that the PRD answered.
- **Partial**: part landed, part is missing.
- **Missing**: in neither file.
- **Vague**: landed, but without the number or definition a test needs.

## Summary

55 points checked.

| Status | Count |
|---|---|
| PRD (alone or with the addendum) | 27 |
| Decided | 4 |
| Partial | 1 |
| Addendum only | 20 |
| Changed, with reason | 1 (Must 1, explained in addendum 2.1, so not flagged) |
| Missing | 2 (build test mode first; one test per awkward splitting case) |

7 of the points that landed are vague: 5 in the addendum, 2 in the PRD.

Nearly everything landed somewhere. The problems are in how it landed: the detailed test-mode rules have no requirement status, several have no numbers, and a few PRD lines contradict each other. See "Contradictions and tensions" and "What matters for test-mode stories and tests" below.

## 1. Shape

| # | Brainstorm point | Status | Where | Note |
|---|---|---|---|---|
| S1 | Test mode is one generator behind the same interface as the AI call; the rest of the site does not know which one made an item | PRD | §4.4 intro, FR-20 | Only the study set's generation label differs (FR-14). |
| S2 | One shared checker for both modes: one correct answer, set number of options, no duplicate options, quote found, page set by the program, answers shuffled | Partial | FR-17, FR-10, FR-11 | Everything except "shuffled". FR-10 and FR-17 only say that the program "sets the order". See C-3. |
| S3 | Split by page first; a sentence never crosses a page | PRD | FR-19, FR-5, FR-11; addendum 1.3 (Splitting) | |
| S4 | Build test mode before AI mode | Missing | | A build-order point for the epics. brainstorm.html gives the order: page text, then a sentence splitter with tests, then answer words, then wrong options and the checker, then screens. |

## 2. Must

| # | Brainstorm rule | Status | Where | Note |
|---|---|---|---|---|
| M1a | Test mode starts automatically when no API key is set | PRD | FR-19, NFR-2 | |
| M1b | A "Test mode: made without AI" label | PRD | FR-14 | The Norwegian wording is left to the UX step. |
| M1c | Key set and the AI call fails: show an error, never switch to test mode silently | Changed | FR-18; addendum 2.1, 1.3, §4 | Steffen's decision, 2026-12-06. "Not silent" is kept through the label and the server log. But see C-1. |
| M2a | Flashcard: sentence with a blank on the front; full sentence and page on the back | PRD | FR-19, FR-21, FR-11 | The back shows the answer word as well as the reference. |
| M2b | Quiz question: the same blanked sentence with options | PRD | FR-19, FR-23, FR-10, glossary | |
| M3a | Answer word is not a stopword; one merged Bokmål, Nynorsk and English list | Addendum | 1.3 (Answer word) | Where the list lives is not said. |
| M3b | Answer word is long enough | Addendum, vague | 1.3 | No minimum length. brainstorm.html has no number either. |
| M3c | Never the first word | Addendum | 1.3 | |
| M3d | Each answer word used once | Addendum | 1.3 ("once per study set") | Whether "Oslo" and "oslo" count as the same word is not said. |
| M3e | Every occurrence in the sentence is blanked | Addendum | 1.3 | FR-19 says "one key word blanked". See C-5. |
| M4a | Wrong options from the same document | PRD | FR-19, addendum 1.3 | |
| M4b | Same type: number, capitalised word, other word | PRD | FR-19 ("of the same kind"), addendum 1.3 | How to type a word that is capitalised only because it starts a sentence is not said. |
| M4c | Similar length | Addendum, vague | 1.3 | No number. brainstorm.html: "within a few characters". |
| M4d | Not present in the sentence | Addendum | 1.3 | |
| M4e | Same letter case | Addendum, vague | 1.3 | Pick only words with that case, or change the case? brainstorm.html: "the same first-letter case as the answer". |
| M5a | Same text (and option count) give identical output | PRD | FR-19, NFR-3 | The option count is fixed at 3 (FR-10), so only the text matters now. |
| M5b | Normalise text and line endings | Addendum | 1.3, 1.2 | |
| M5c | Seed the shuffle from a hash of the text | Addendum | 1.3 | Listed as a test-mode rule, while FR-17 gives the option order to the checker. See C-3. |
| M5d | Sort by code point | Addendum, vague | 1.3 | What is sorted is not said. brainstorm.html: compare strings by code point, not by locale, and order candidates by score, then page, then position. That tie-break order did not reach the intent or the PRD. |
| M5e | Pin the PDF library version | Addendum | 1.3; the library is chosen under OQ-4 | |
| M6a | Sentence splitting copes with abbreviations (f.eks., bl.a., e.g.), decimals, dates and words split across lines | Addendum | 1.3 (Splitting), 1.2 | No FR and no required test (T4). |
| M6b | Remove headers and footers repeated on most pages | PRD, vague | FR-5, addendum 1.3 | "Most pages" has no number. FR-5 adds page numbers, which change on every page. See C-7. |
| M7a | Clear message: PDF without selectable text | PRD | FR-9, NFR-3, UJ-1 | |
| M7b | Clear message: damaged or password-protected file | PRD | FR-9, NFR-3 | |
| M7c | Too little text: say how many items were made and why | PRD | FR-13, FR-9, UJ-3 | |
| M8 | Sample PDF and text files in Bokmål, Nynorsk and English, written by the student, with saved expected output | PRD | NFR-4, NFR-3, FR-13 | NFR-4's problem files are a scanned PDF, a password-protected PDF and short notes. There is no damaged PDF and no empty input, although FR-9 needs a test for each. |

## 3. Should

| # | Point | Status | Where | Note |
|---|---|---|---|---|
| Sh1 | Prefer wrong options with the same ending (-en, -et, -ene, -er, -ing) | Addendum | 1.3 (Wrong options) | Whether the longest ending wins (-ene before -en) is not said. |
| Sh2 | Spread items across pages | PRD, vague | FR-13, addendum 1.3 | Promoted to a requirement for both modes, with no measure. See C-2. brainstorm.html suggests round-robin across pages. Pasted text has no pages. |
| Sh3 | Skip weak sentences (opening with "Dette", "This" or similar; URLs; reference lines; outside about 8 to 30 words), relaxed if too few remain | Addendum, vague | 1.3 (Weak sentences) | "Or similar", "about", "too few" and the order of relaxing are open. brainstorm.html: reference lines are "lines with links or mostly digits and punctuation". See C-6. |
| Sh4 | Blank shown at a fixed width | Addendum | 1.3 (Answer word) | A display rule with no FR. The reason, that the blank's length must not give the answer away, is not written down. |
| Sh5 | Sample document for the test user, made by the same generator | PRD | FR-3, UJ-3, addendum 2.11 | Promoted to a requirement. |

## 4. Could

The intent has no Could list. The COULD line in brainstorm.html (first-letter hint, definition and heading cards, page-level word scoring, showing the sentence on its page, a log of skipped sentences) was dropped before the intent and is not in the PRD. That fits the easy-medium limit. A developer log of skipped sentences could still help when tuning Sh3.

## 5. Won't

| # | Point | Status | Where |
|---|---|---|---|
| W1 | No NLP libraries or stemming | Addendum | 1.3 (Not in test mode) |
| W2 | No language detection in test mode | Addendum | 1.3; fits FR-12 |
| W3 | No sentences across pages | PRD | FR-19, FR-11 |
| W4 | No true/false or typed answers | PRD + addendum | The item shape in FR-10 and the glossary; addendum 1.3 |
| W5 | No handling of two-column layouts | PRD + addendum | PRD 6.2; addendum 1.3 |
| W6 | No hand-written cards | PRD + addendum | FR-3 ("not written by hand"); addendum 2.11 |

## 6. Tests the brainstorm makes possible

| # | Test | Status | Where | Note |
|---|---|---|---|---|
| T1 | Same input twice gives identical output | PRD | NFR-3, FR-19 | |
| T2 | Every quote is found on the page it names | PRD | NFR-3, FR-11, SM-4 | |
| T3 | Golden-file comparison for each sample file | PRD | NFR-3, NFR-4 | |
| T4 | Awkward sentence splitting, one test per case | Missing | | Not in NFR-3's list or in any FR. The cases are named only in addendum 1.3. |
| T5 | Short, empty, scanned and damaged files give the right message | PRD | FR-9, FR-13, NFR-3 | NFR-4 has no damaged or empty sample (M8). |
| T6 | The shared checker rejects broken items from a fake AI provider | PRD | FR-17, NFR-3 | |
| T7 | Golden files say nothing about AI quality; that needs key points and a manual review | PRD | NFR-4, NFR-5, SM-3 | Nothing similar exists for the quality of test-mode items. See point 8 below. |

## 7. To decide in the PRD

| # | Question | Status | Where |
|---|---|---|---|
| D1 | Three or four options, with test mode handling both | Decided: 3 | FR-10, addendum 2.2. The option count is no longer a setting. That is not mentioned, but nothing needs four. |
| D2 | How much text is promised for at least 10 flashcards | Decided, to be checked | FR-13 (800 words of running text), OQ-5. See C-2. |
| D3 | Same or different sentences for flashcards and quiz | Decided: same items | §4.3, glossary (Item), addendum 2.3 |
| D4 | Seed a sample study set for the test user, and say how it differs from the brief's ban on ready-made cards | Decided: yes | FR-3, addendum 2.11 |

Steffen kept all four answers in coaching round 1 (PRD `.memlog.md`, 2026-12-11).

## 8. Limits to accept

| # | Limit | Status | Where | Note |
|---|---|---|---|---|
| L1 | A wrong option can also be correct, for example a synonym | Addendum | 1.3 (Known limits) | Not in prd.md. FR-10's "exactly one of them is the correct answer" can only be checked as structure. The test-mode label (FR-14) has no "can contain errors" note, unlike the AI label. |
| L2 | Cards test recall of wording more than understanding | Addendum | 1.3 (Known limits) | |
| L3 | Two-column PDFs can give scrambled sentences | PRD + addendum | PRD 6.2; addendum 1.3 | |

## 9. Was the brainstorm accepted?

The intent starts: "These are proposals until the student accepts them. Nothing here has been prototyped or tested."

The PRD's `.memlog.md` shows two student decisions about it. Steffen replaced Must 1 (2026-12-06), and in coaching round 1 he kept the answers to the "To decide" questions (section 7). The rules in addendum 1.3 (Must 2 to 8 in detail, and the Shoulds) were not among the assumptions he reviewed. Addendum 1.3 takes them over as they are ("Only Must 1 is changed"). So no document shows that the student accepted those rules. The only planned check of them on real text is the item count (OQ-5).

## Contradictions and tensions

**C-1. The fallback label cannot always say why.** FR-18 says the label tells the student why, and lists three triggers: an error from OpenRouter (including a rate limit or no credit), no usable answer within 90 seconds, and no item passing the checker. NFR-6 adds the case where the model cannot meet the privacy settings. FR-14 has one fallback text, "the AI service did not answer". That is wrong when the AI answered but every item failed the checker, and loose for a 402 or a privacy refusal. Also, FR-14's test-mode case is "because no API key is set", but the test user's sample set (FR-3) is made by test mode even when a key is set, and the glossary entry for test mode lists only "no key" and "fallback". Before writing the label tests, decide on one label per reason, or one general text with the reason only in the log. This is about the label, not about the Must 1 change itself, which is explained.

**C-2. FR-13's promise against FR-18.** FR-13 says that notes with at least 800 words of running text give at least 10 items, and names no mode. FR-18 keeps 1 to 9 AI items without falling back. So in AI mode the promise can fail by design. FR-13's own test is already test-mode only, so the promise could say so. FR-13's "spread over the pages" came from a test-mode Should but now covers AI mode too. There the program does not choose the facts, so a test with the fake AI provider would only test the fake.

**C-3. Who shuffles the options, and with what seed.** The brainstorm puts a seeded shuffle in the shared step: "answers shuffled" in the intent, and in brainstorm.html "the checker takes a random source, seeded in test mode" and "the right answer is always option A. Fix: seeded shuffle in the shared step". FR-17 gives the option order to the checker but does not say it shuffles. Addendum 1.3 puts the seed under the test-mode rules. Addendum §4 maps research P5 ("shuffled by the program") to FR-10, which does not say shuffled either. FR-10 would be met by always putting the correct answer first, and no PRD test would catch it. If the checker shuffles without a seed, the golden-file tests for FR-19 fail.

**C-4. Brainstorm Musts became guidance, two Shoulds became requirements.** Most detailed rules from Must 3 to 6 (answer word, wrong options, how to get the same output, sentence splitting) are only in addendum 1.3, and the addendum "adds no requirements". FR-19 gives a summary and says "the detailed rules are in the addendum". Meanwhile two Shoulds became FRs (the sample set in FR-3, spread in FR-13). So it is unclear whether the 1.3 rules bind, and they have no IDs. A rule like "never the first word" has nothing to point at in the chain requirement → story → commit → test that CLAUDE.md asks for.

**C-5. One key word blanked against every occurrence blanked.** FR-19 says "the sentence with one key word blanked". Addendum 1.3 says every occurrence of that word is blanked. The meaning is one word, all its occurrences. A test written from FR-19 alone could expect a single gap.

**C-6. Relaxing the weak-sentence rules against the 40-word quote.** Addendum 1.3 lets the range of about 8 to 30 words be relaxed when too few sentences remain. In test mode the quote is the whole sentence (FR-19), and FR-11 caps quotes at 40 words. A relaxed sentence over 40 words gives an item that the checker drops without a trace. SM-C1 forbids loosening the quote rule, so 40 words is the hard ceiling.

**C-7. Page numbers are not repeated lines.** FR-5 says that lines repeated on most pages, "such as headers, footers and page numbers", are not used for items. Page numbers ("3", "Side 3 av 14") differ on every page, so a repeated-line rule misses them unless digits are ignored when lines are compared. "Not used for items" must also mean removed before sentence splitting. Otherwise a header line without a full stop gets glued to the first sentence on the page.

## What matters for test-mode stories and tests

1. **Give the rules IDs.** Number the rules in addendum 1.3 (for example TM-1 to TM-n) and say in FR-19 that they are its acceptance rules, or move them into FR-19. Then every rule can be traced to a story and a test. (C-4)
2. **Put numbers on the vague rules** before the story is written, and check them against the sample notes (OQ-5):
   - the minimum answer-word length (M3b)
   - "similar length" for wrong options (M4c)
   - the list of weak openers, what a reference line is, and the word range (Sh3)
   - when relaxing starts (fewer than 10 sentences? fewer than 15?), in what order, and never past 40 words (C-6)
   - what "most pages" means, also for PDFs with one or two pages, and how page numbers are caught (C-7)
   - what "spread" means, for example round-robin across pages, and what it means for pasted text (Sh2)
3. **Add the missing choice rules.** The intent says which candidates are allowed, not how to choose between them:
   - which allowed word in a sentence becomes the answer (brainstorm.html: numbers and capitalised terms first, words that appear 2 to 6 times)
   - which sentences are kept when more than 15 qualify
   - the tie-break order (brainstorm.html: score, then page, then position)
   - what happens when fewer than two allowed wrong options exist. Every item needs two (FR-10), which rules out the "flashcard without a quiz question" idea in brainstorm.html. Try another word in the sentence, otherwise skip the sentence.
   - whether a bullet line without a full stop counts as a sentence. FR-13 leaves bullet lists out of the 800-word promise, but lecture notes are often bullets, so this changes item counts and golden files.
4. **Add the tests that NFR-3 does not ask for:**
   - one test per awkward splitting case: abbreviations, decimals, dates, words split across lines (T4)
   - removal of headers, footers and page numbers (FR-5, C-7)
   - the correct answer is not always in the same position (C-3)
   - every test-mode item passes the checker, so no item is dropped without a trace (C-6)
   - the label for each fallback reason and for the sample set (C-1)
5. **Sample notes (NFR-4).** Include the awkward splitting cases, repeated headers, footers and page numbers, a damaged PDF and an empty input. brainstorm.html also suggests a different topic on each page, so a wrong page number is obvious at once, and no two-column layouts.
6. **Store the blank as a fixed token** (for example `_____`). Golden files and FR-10's "no two items have the same question" depend on it. Give it a name that screen readers can read (NFR-9), and write down why its width is fixed (Sh4).
7. **Say which text is shown as the quote** when words split across lines were joined. Addendum 1.2 keeps the original for display, but the generator works on the normalised text.
8. **Read the test-mode output by hand before freezing the golden files.** Golden files lock in whatever the generator makes. With OQ-1 (B), an examiner without credit sees only test mode, and no success metric covers the quality of test-mode items. Writing down the bad items found, and the rules changed because of them, also records that the student accepted, changed or rejected the AI-proposed rules (section 9). Examiner criterion 1 looks for exactly that.
9. **Carry "build test mode first" (S4) into the epics**, with the order from brainstorm.html.

## Smaller points

- Addendum §4 (how the inputs were used) has rows for the brainstorm's Must and Should only. Shape, Won't, Tests, To decide and Limits have no row, although most of them landed (1.3, 2.2, 2.3, 2.11).
- PRD §0 says that requirements taken from the brainstorm name their source. FR-3 (sample set) and FR-20 (same experience in both modes) come from the brainstorm but have no "(brainstorm)" tag.
- How the site detects a PDF without selectable text, and what it does when only some pages are scanned, is not said. This matters for the FR-9 tests.
