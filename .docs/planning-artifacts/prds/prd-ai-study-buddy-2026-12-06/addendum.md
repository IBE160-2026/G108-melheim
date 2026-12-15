---
title: "Addendum: AI Study Buddy PRD"
created: 2026-12-06
updated: 2026-12-14
---

# Addendum: AI Study Buddy PRD

This file holds detail for the architecture step and the reasons behind the choices in the PRD. It adds no requirements, and if the two differ, [prd.md](prd.md) decides. Competitor research and the evidence base stay in the [brief's addendum](../../briefs/brief-ai-study-buddy-2026-09-27/addendum.md).

## 1. Input for the architecture step

The brief asks for one simple web stack, with no real-time technology and no payment solution. NFR-1 lists the prerequisites: Docker Desktop and git, with one command to start the site (changed 2026-12-14, see NFR-1).

### 1.1 AI requests through OpenRouter

These points come from sections 2 to 4 of the [research](../../research/technical-ai-question-generation-and-quality-2026-11-30/research.md) and the digests behind them, checked on 2026-11-30, and from the choice of default model (section 2.12). Check them again when the model is chosen (OQ-2).

- Send requests from the server only.
- Ask for structured output: `response_format` with `json_schema` and `strict: true`, plus `provider.require_parameters: true`, so that a provider cannot silently ignore the format. Support differs between provider endpoints, so check the chosen model.
- Ask for privacy on every request: `provider.zdr: true` (zero data retention) and `provider.data_collection: "deny"`.
- These four settings come from research P3 and are kept in full. The site never loosens them by itself. If the model cannot meet them, the request fails and the site falls back to test mode (NFR-6, FR-18).
- Handle these failures:
  - an `error` object inside a `200 OK`
  - empty content with `finish_reason: "length"`, when reasoning uses up the output limit
  - refusals returned as normal text
  - HTTP status codes 401, 402, 408, 429, 502 and 503, and the `Retry-After` header
- A key without credit gets an error from OpenRouter (402, insufficient credits), and a wrong key gets 401. Both trigger the fallback to test mode at once, without a second try (FR-18).
- Keep reasoning low or off. Set the output limit to at least 2 to 3 times the expected output: 15 items need about 4,200 tokens, at about 280 tokens per item with its quote and JSON. Check the chosen provider's output cap, because some endpoints allow only 8,192 tokens.
- Ask the AI for up to 15 items. Each has a question, a correct answer, two wrong options and a quote of at most 40 words. Do not ask for page numbers, because the program finds them (FR-11).
- Put these item-writing rules in the instructions to the AI (research section 4, FR-10):
  - one fact per item, with a precise question and a short answer, and no yes/no questions or whole lists
  - one correct answer, and wrong options that are plausible, of the same kind as the answer and of similar length
  - no "all of the above" or "none of the above"
  - no trick questions, no absolute words such as "always", and no negative questions
- Do not ask the AI to balance where the correct answer is placed. In one study this gave wrong answer keys for one model, and the program shuffles the options anyway (FR-10).
- Keep the instructions to the AI in one versioned file, so each review can name the version it used (NFR-5).
- The default model in `.env.example` is a low-cost paid model with a zero-retention endpoint that supports structured output (FR-16). The exact model is chosen under OQ-2.
- Free models are not used, because none has a zero-retention endpoint (section 2.12).
- Model IDs disappear often: about 40% in six months in one comparison, though some of these may be renames. That is why the model is a setting (FR-16).
- Shortlist to test (research P2): `deepseek/deepseek-v4.1-flash`, `google/gemma-4-31b-it` and `openai/gpt-6-luna` (OQ-2). All three had zero-retention endpoints with structured output on 2026-11-30. `openai/gpt-6-luna` had only one such endpoint, on Azure, so it has no backup provider.
- Suggested setting names: `OPENROUTER_API_KEY` (empty in `.env.example`, NFR-2), `OPENROUTER_MODEL` and the optional `OPENROUTER_BACKUP_MODEL`. The architecture step can change them.
- The developer needs a small amount of credit for development, for recording the real answers that the fake AI provider replays (NFR-3), and for the manual review of AI items (NFR-5, SM-3).
- The README needs a short section on how to add credit. It recommends a credit limit on the key (FR-16, NFR-2). It also says that OpenRouter adds a 5.5% fee, at least USD 0.80, when credit is bought, and that the account holder must be at least 18.

### 1.2 Finding quotes

These rules come from section 5 of the research. They decide when a quote counts as found (FR-11).

- Normalise both the quote and the page text before comparing: Unicode form, case, spaces and line breaks, quotation marks, dashes and ligatures.
- For PDF text, also join words split across lines, with a fallback that ignores spaces.
- Removing hyphens can wrongly join real hyphenated words, so keep the original text for display. That is the text the student sees (FR-11).
- Start without fuzzy matching. No source supports a threshold.
- A quote that is found does not prove that the answer follows from it. The manual review (NFR-5) covers that.

### 1.3 Test-mode rules

These rules come from the [brainstorm](../../../brainstorming/brainstorm-test-mode-question-generation-2026-12-03/brainstorm-intent.md), its Must and Should points. Only Must 1 is changed (see section 2.1). FR-19 states the core rules as requirements. The numbers below are starting values: the test-mode story fixes them against the sample notes and records the final values.

- **Build order:** build test mode before AI mode, so the checker, the screens and the tests work without AI cost. (brainstorm)
- **Splitting:** split the text by page first, then into sentences. Splitting must cope with abbreviations (f.eks., bl.a., e.g.), initials, decimals, dates and words split across lines.
- **Headers and footers:** this rule belongs to text extraction and applies in both modes (FR-5). Before splitting, remove lines that repeat on more than half of the pages, when the notes have at least 3 pages. Lines that are only a page number, such as "3" or "Side 3 av 14", change on every page, so a rule of their own removes them.
- **Weak sentences:** skip sentences that open with "Dette", "This" or similar; URLs; reference lines (lines with links, or mostly digits and punctuation); and sentences with fewer than about 8 or more than about 30 words. If fewer than 10 sentences remain, relax these rules, but never past 40 words, the quote limit in FR-11.
- **Answer word:**
  - not a stopword (one merged list for Bokmål, Nynorsk and English)
  - at least 4 characters long, except numbers, and never the first word
  - chosen in this order: numbers first, then capitalised words, then words that appear 2 to 6 times in the notes
  - used only once per study set
  - every occurrence in the sentence is blanked, and the blank has a fixed width, so its length does not give the answer away
- **Wrong options:**
  - taken from the same notes
  - of the same type (number, capitalised word or other word) and of similar length, within about 3 characters
  - not present in the sentence, and in the same letter case
  - preferably with the same ending (-en, -et, -ene, -er, -ing)
  - a sentence with fewer than two such words is skipped
- **Spread:** take items from across the pages, round-robin.
- **Same output for the same input:** normalise text and line endings, seed the option shuffle in the checker from a hash of the notes text (FR-10), sort by code point, and pin the version of the PDF library. Order candidates by score, then page, then position on the page, so ties never vary.
- **Not in test mode:** NLP libraries or stemming, language detection, sentences across pages, true/false or typed answers, and handling of two-column layouts.
- **Known limits:**
  - a wrong option can also be correct, for example a synonym
  - the items test whether the student remembers the wording more than whether they understand it
  - two-column PDFs can give scrambled sentences

#### Final values (fixed in Story 2.2, 2026-12-15)

The starting values above are kept; the code names each as a constant in `backend/app/modules/generation/test_mode.py`.

| Value | Final |
|---|---|
| Sentence length | 8 to 30 words; relaxed to 5 to 40 words (back-pointing openers allowed again) when fewer than 10 sentences remain |
| Skipped always | links and e-mail addresses; lines where letters are under 60 % of the characters |
| Back-pointing openers | dette, denne, disse, desse, this, these, those, such, slik, slike, derfor, therefore, thus |
| Answer word | numbers (not a number before a month name, not «1960s» or «CO2»); then capitalised words seen in the middle of a sentence; then words seen 2 to 6 times; **added: last, any other word of 4+ letters** so short notes still give items; never a stopword, never the first word, once per set |
| Wrong options | same kind (year / other number / capitalised word / lower-case word), length within 3 characters, same letter case, not in the sentence, same ending preferred (ene, ing, en, et, er) |
| Candidates | up to 45 from the generator, ranked by answer tier then position, round-robin over the pages; the checker keeps at most 15 |
| Blank | `_____` (five underscores), also when the answer is longer |
| Deferred to the PDF story (2.4) | header and footer removal, page-number lines, the space-ignoring fallback for PDF text, and the sample PDFs and problem files |

Items have the version label `test-mode-2` in the log (`test-mode-1` was Story 2.1).

## 2. Choices in the PRD and the alternatives not chosen

Who decided what, and when, is recorded in `.memlog.md` in this folder and in the session logs in `.logs/`.

| # | Topic | Chosen | Not chosen | Why |
|---|---|---|---|---|
| 2.1 | AI fails | Fall back to test mode, with a label that names the cause (FR-14, FR-18) | Show an error and stop (brainstorm Must 1) | The site must run when the examiner tests, even if the AI model is down or the key has no credit. The label keeps the fallback from being silent. |
| 2.2 | Options per quiz question | 3 | 4 | Research P5: three are enough. Test mode finds two good wrong options more easily in short notes. Four only lowers the chance of a lucky guess (33% to 25%), and no one competes for XP. |
| 2.3 | Flashcards and quiz | The same items | Different sentences | Halves the text needed for 10 items, and keeps one item type. The quiz tests what the flashcards practised. |
| 2.4 | Bad items | Delete the whole study set | Delete single items (research P8) or report them (lecturer's feedback) | The brief excludes editing, and the quote lets the student judge. Deleting single items would affect the quiz and the completion rules. |
| 2.5 | Account name | Username | Email | v1 has no email features, and a username is less personal data. |
| 2.6 | Stored notes | Text by page | The original PDF | Text is enough for quotes and page numbers, and there is less data to protect. |
| 2.7 | Text notes | Paste | Upload a .txt file | Pasting works on a phone, and Word and Google Docs can export to PDF. |
| 2.8 | When XP is added | When the quiz is completed | After each answer | No half-finished quiz has to be saved, which matches "a quiz left early saves nothing". |
| 2.9 | Option order | Fixed when the study set is made | New order for each quiz | The same input gives the same output, which can be tested, and it is simpler. The cost: a student who retakes a quiz may remember where the answer is. |
| 2.10 | Interface language | Bokmål | English | The target users are Norwegian students. |
| 2.11 | Content for the test user | One sample study set, made by test mode at setup | Hand-written cards, or nothing | The examiner can practise at once. The brief's addendum rejected ready-made content only as test-mode output for the student's own PDF. |
| 2.12 | Default AI model | A low-cost paid model with a zero-retention endpoint (FR-16) | A free model, or a free model plus a switch to a paid model | See the three options below. |
| 2.13 | Cost of AI mode | A credit limit on the OpenRouter key (NFR-2) | A daily AI limit per student (lecturer's feedback) | The credit limit caps the cost. A daily limit per student adds code and tests for little gain with a handful of users. Revisit if the site gets real users. |
| 2.14 | Language of AI items | Checked in the manual review (NFR-5) | An automatic language check on every item (research P9) | Language detection is unreliable on short texts and mixes up Bokmål, Nynorsk, Swedish and Danish. |
| 2.15 | When the AI review runs | Before submission and after a model change (NFR-5) | After every change to the model or the instructions (research P11) | The instructions change often while the site is built, and each review costs paid calls and hours of work. The review before submission covers the final instructions. |

**2.12 Default AI model.** Three options were considered:

- **A. A free model as default.** A free key would let the examiner see AI mode. But no free model has a zero-retention endpoint, only 4 of 10 support structured output, free models allow 50 requests a day, and the list of free models changes often.
- **B. A low-cost paid model with a zero-retention endpoint (chosen).** The research P3 privacy settings are kept in full, and structured output is more reliable. A study set costs well under USD 0.05. The downside: a reader without credit sees only test mode, so the README shows screenshots of a study set made in AI mode.
- **C. A free model as default, plus a documented switch to a paid model for real notes.** More to build and test, and the site would need two privacy notices.

## 3. Differences from the brief

The brief is not changed. The PRD is the newer document and refines the brief on these points:

- The brief says the site runs in test mode without a key. The PRD also uses test mode when the AI fails (FR-18).
- The brief gives 10 XP for each correct answer. The PRD adds the XP when the quiz is completed, and an unfinished quiz gives none (FR-25).
- The brief says notes can be uploaded "as text". In the PRD, text is pasted (FR-6).
- The brief's criterion "at least 10 flashcards" from a PDF is narrowed. It holds in test mode for notes with at least 800 words of running text (FR-13). Test mode needs full sentences, so bullet lists and short notes give fewer items. In AI mode the checker removes items it cannot check against the notes, so the site keeps 1 to 9 items and says why, instead of loosening the checks (FR-18, SM-C1).
- The brief says Norwegian notes give Norwegian items. This holds for Bokmål in both modes and for Nynorsk in test mode. In AI mode, Nynorsk is best effort (FR-12).

## 4. How the inputs were used

| Input | Where it went |
|---|---|
| Research P1 (model as a setting) | FR-16 |
| Research P2 (test models on own notes) | OQ-2, section 1.1 |
| Research P3 (request settings) | FR-16, NFR-6, sections 1.1 and 2.12 |
| Research P4 (check every answer, retry once) | FR-17, FR-18 |
| Research P5 (three options, shuffled by the program) | FR-10, FR-17 |
| Research P6 (program checks the quote and sets the page) | FR-11 |
| Research P7 (upload limit, credit limit, reasoning) | FR-5, NFR-2, section 1.1 |
| Research P8 (label AI content, consider deletion) | FR-14, PRD section 6.2 |
| Research P9 (language of the output) | FR-12, NFR-5; the automatic check is set aside, see section 2.14 |
| Research P10 (privacy notice, extracted text only, deletion) | FR-8, FR-29, NFR-6 |
| Research P11 (fixed test notes, manual review) | NFR-3, NFR-4, NFR-5; the review timing is changed, see section 2.15 |
| Research section 4 (item-writing rules) | FR-10, NFR-5, section 1.1 |
| Brainstorm Must 1 (no silent switch) | FR-18, changed, see section 2.1 |
| Brainstorm Must 2 (format of flashcards and quiz questions) | FR-10, FR-19 |
| Brainstorm Must 3 to 6 (test-mode rules) | FR-19, section 1.3 |
| Brainstorm Must 7 (clear error messages) | FR-9, FR-13 |
| Brainstorm Must 8 (sample notes with expected output) | NFR-4 |
| Brainstorm Should (sample document for the test user) | FR-3 |
| Brainstorm Should (other points) | FR-19, section 1.3 |
| Brainstorm shape, won't, tests, decisions and limits | PRD section 4.4, FR-17 and FR-20 (shape); NFR-3 (tests); FR-3, FR-10, FR-13, PRD section 4.3, and sections 2.2, 2.3 and 2.11 (decisions); section 1.3 (won't, limits, build order) |
| Brief: whole document | PRD section 1 (vision, game feel, the two differences), PRD section 2 (main users), SM-1 (success criteria), FR-24 to FR-27 (points and streak), PRD section 6 (scope), FR-16, FR-19, NFR-2 and NFR-4 (technical choices), FR-8 and NFR-6 (privacy risk) |
| Brief addendum: scope change (multiplayer cut) | PRD section 6.2 |
| Brief addendum: easy to medium, pick the simpler solution | PRD section 6, with one exception: Docker Compose with PostgreSQL (NFR-1, changed 2026-12-14) |
| Brief addendum: short notes and limits | FR-5, FR-6, FR-13 |
| Brief addendum: what a reference looks like | FR-11 |
| Brief addendum: how test mode makes items | FR-19, section 1.3 |
| Brief addendum: one interface language | NFR-12 |
| Brief addendum, rejected: ready-made test content | FR-3 and section 2.11: the sample study set is made by test mode at setup |
| Brief addendum, rejected: XP only for the first correct answer | FR-24 keeps XP for every correct answer |
| Brief addendum, rejected: references as a difference from other tools | Not used as a difference (PRD section 1). References stay a core feature (FR-11) |
| Lecturer's feedback on the brief (2026-10-06) | PRD section 6.2 (scope cut), SM-1 (testable criteria), FR-3, FR-19 and NFR-1 (test mode and test user), NFR-2 and NFR-4 (keys and test notes), PRD section 1 (game feel), section 2.4 (reporting errors), section 2.13 (daily AI limit set aside) |
| Setup note (see `.memlog.md`): `.env` and `.env.example` | NFR-2, changed: the key is empty in `.env.example`, and a comment shows the format |
| Setup note: README explains a free OpenRouter key | FR-16, changed: the README now explains a key with credit, following the OQ-1 decision (see section 2.12) |
| Setup note: fallback when the AI fails or the key is missing | FR-18; key missing: FR-19, NFR-2 |
| Setup note: tests use a fake AI provider, never OpenRouter | NFR-3, FR-17 |
