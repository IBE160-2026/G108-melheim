---
title: "Addendum: AI Study Buddy PRD"
created: 2026-12-06
updated: 2026-12-11
---

# Addendum: AI Study Buddy PRD

This file holds detail for the architecture step and the reasons behind the choices in the PRD. It adds no requirements: [prd.md](prd.md) decides. Competitor research and the evidence base stay in the [brief's addendum](../../briefs/brief-ai-study-buddy-2026-09-27/addendum.md).

## 1. Input for the architecture step

### 1.1 AI requests through OpenRouter

These points come from the [research](../../research/technical-ai-question-generation-and-quality-2026-11-30/research.md), sections 2 and 3, checked on 2026-11-30, and from the choice of default model (section 2.12). Check them again when the model is chosen (OQ-2).

- Send requests from the server only.
- Ask for structured output: `response_format` with `json_schema` and `strict: true`, plus `provider.require_parameters: true`, so that a provider cannot silently ignore the format. Support differs between provider endpoints, so check the chosen model.
- Ask for privacy on every request: `provider.zdr: true` (zero data retention) and `provider.data_collection: "deny"`.
- These four settings come from research P3 and are kept in full. The site never loosens them by itself. If the model cannot meet them, the request fails and the site falls back to test mode (NFR-6, FR-18).
- The default model in `.env.example` is a low-cost paid model with a zero-retention endpoint that supports structured output (FR-16). The exact model is chosen under OQ-2.
- A key without credit gets an error from OpenRouter (402, insufficient credits). This triggers the fallback to test mode (FR-18).
- The developer needs a small amount of credit for development and for the manual review of AI items (NFR-5, SM-3).
- The README needs a short section on how to add credit. It also recommends a credit limit on the key (FR-16, NFR-2).
- Handle these failures:
  - an `error` object inside a `200 OK`
  - empty content with `finish_reason: "length"`, when reasoning uses up the output limit
  - refusals returned as normal text
  - codes 402, 408, 429, 502 and 503, and `Retry-After`
- Keep reasoning low or off, and allow generous output: about 5,000 tokens for 15 items.
- Ask the AI for about 15 items. Each has a question, a correct answer, two wrong options and a quote of at most 40 words. Do not ask for page numbers, because the program finds them (FR-11).
- Free models are not used, because none has a zero-retention endpoint (section 2.12).
- Model IDs disappear often: about 40% in six months. That is why the model is a setting (FR-16).
- Shortlist to test (research P2): `deepseek/deepseek-v4.1-flash`, `google/gemma-4-31b-it` and `openai/gpt-6-luna` (OQ-2). All three had zero-retention endpoints with structured output on 2026-11-30.
- Suggested setting names: `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and the optional `OPENROUTER_BACKUP_MODEL`. The architecture step can change them.

### 1.2 Finding quotes

From the research, section 5.

- Normalise both the quote and the page text before comparing: Unicode form, case, spaces, quotation marks, dashes and ligatures.
- For PDF text, also join words split across lines, with a fallback that ignores spaces.
- Removing hyphens can wrongly join real hyphenated words, so keep the original text for display.
- Start without fuzzy matching. No source supports a threshold.
- A quote that is found does not prove that the answer follows from it. The manual review (NFR-5) covers that.

### 1.3 Test-mode rules

These rules come from the [brainstorm](../../../brainstorming/brainstorm-test-mode-question-generation-2026-12-03/brainstorm-intent.md), Must and Should. Only Must 1 is changed, see section 2.1.

- **Splitting:** split the text by page first, then into sentences. Splitting must cope with abbreviations (f.eks., bl.a., e.g.), decimals, dates and words split across lines.
- **Headers and footers:** remove lines that repeat on most pages.
- **Weak sentences:** skip sentences that open with "Dette", "This" or similar, URLs, reference lines, and sentences with fewer than about 8 or more than about 30 words. Relax these rules if too few sentences remain.
- **Answer word:**
  - not a stopword (one merged list for Bokmål, Nynorsk and English)
  - long enough, and never the first word
  - used only once per study set
  - every occurrence in the sentence is blanked, and the blank has a fixed width
- **Wrong options:**
  - taken from the same notes
  - of the same type (number, capitalised word or other word) and similar length
  - not present in the sentence, and in the same letter case
  - preferably with the same ending (-en, -et, -ene, -er, -ing)
- **Spread:** take items from across the pages.
- **Same output for the same input:** normalise text and line endings, seed the shuffle from a hash of the text, sort by code point, and pin the version of the PDF library.
- **Not in test mode:** NLP libraries or stemming, language detection, sentences across pages, true/false or typed answers, and handling of two-column layouts.
- **Known limits:**
  - a wrong option can also be correct, for example a synonym
  - the items test whether the student remembers the wording more than whether they understand it
  - two-column PDFs can give scrambled sentences

## 2. Choices in the PRD and the alternatives not chosen

| # | Topic | Chosen | Not chosen | Why |
|---|---|---|---|---|
| 2.1 | AI fails | Fall back to test mode, with a label that names the reason (FR-18) | Show an error and stop (brainstorm Must 1) | Steffen decided this on 2026-12-06: the site must run when the examiner tests, even if the AI model is down or the key has no credit. The label keeps the fallback from being silent. |
| 2.2 | Options per quiz question | 3 | 4 | Research P5: three are enough. Test mode finds two good wrong options more easily in short notes. Four only lowers the chance of a lucky guess (33% to 25%), and no one competes for XP. |
| 2.3 | Flashcards and quiz | The same items | Different sentences | Halves the text needed for 10 items, and keeps one item type. The quiz tests what the flashcards practised. |
| 2.4 | Bad items | Delete the whole study set | Delete or report single items (research P8) | The brief excludes editing, and the quote lets the student judge. Deleting single items would affect the quiz and the completion rules. |
| 2.5 | Account name | Username | Email | v1 has no email features, and a username is less personal data. |
| 2.6 | Stored notes | Text by page | The original PDF | Text is enough for quotes and page numbers, and there is less data to protect. |
| 2.7 | Text notes | Paste | Upload a .txt file | Pasting works on a phone, and Word and Google Docs can export to PDF. |
| 2.8 | When XP is added | When the quiz is completed | After each answer | No half-finished quiz has to be saved, which matches "a quiz left early saves nothing". |
| 2.9 | Option order | Fixed when the study set is made | New order for each quiz | The same input gives the same output, which can be tested, and it is simpler. |
| 2.10 | Interface language | Bokmål | English | The target users are Norwegian students. |
| 2.11 | Content for the test user | One sample study set, made by test mode at setup | Hand-written cards, or nothing | The examiner can practise at once. The brief's addendum rejected ready-made content only as test-mode output for the student's own PDF. |
| 2.12 | Default AI model | A low-cost paid model with a zero-retention endpoint (FR-16) | A free model, or a free model plus a switch to a paid model | See the three options below. |

**2.12 Default AI model.** Three options were considered:

- **A. A free model as default.** A free key would let the examiner see AI mode. But no free model has a zero-retention endpoint, only 4 of 10 support structured output, free models allow 50 requests a day, and the list of free models changes often.
- **B. A low-cost paid model with a zero-retention endpoint (chosen).** The research P3 privacy settings are kept in full, and structured output is more reliable. A study set costs well under USD 0.05. The downside: a reader without credit sees only test mode, so the README shows screenshots of a study set made in AI mode.
- **C. A free model as default, plus a documented switch to a paid model for real notes.** More to build and test, and the site would need two privacy notices.

## 3. Differences from the brief

The brief stays as it is. The PRD is the newer document and refines it here:

- The brief says the site runs in test mode without a key. The PRD also uses test mode when the AI fails (FR-18).
- The brief gives 10 XP for each correct answer. The PRD adds the XP when the quiz is completed, and an unfinished quiz gives none (FR-25).
- The brief says notes can be uploaded "as text". In the PRD, text is pasted (FR-6).

## 4. How the inputs were used

| Input | Where it went |
|---|---|
| Research P1 (model as a setting) | FR-16 |
| Research P2 (test models on own notes) | OQ-2, section 1.1 |
| Research P3 (request settings) | FR-16, NFR-6, sections 1.1 and 2.12 |
| Research P4 (check every answer, retry once) | FR-17, FR-18 |
| Research P5 (three options, shuffled by the program) | FR-10 |
| Research P6 (program checks the quote and sets the page) | FR-11 |
| Research P7 (upload limit, credit limit, reasoning) | FR-5, NFR-2, section 1.1 |
| Research P8 (label AI content, consider deletion) | FR-14, PRD section 6.2 |
| Research P9 (language of the output) | FR-12 |
| Research P10 (privacy notice, extracted text only, deletion) | FR-8, FR-29, NFR-6 |
| Research P11 (fixed test notes, manual review) | NFR-3, NFR-4, NFR-5 |
| Brainstorm Must 1 (no silent switch) | FR-18, changed, see 2.1 |
| Brainstorm Must 2 (format of flashcards and quiz questions) | FR-10, FR-19 |
| Brainstorm Must 3 to 6 (test-mode rules) | Section 1.3 |
| Brainstorm Must 7 (clear error messages) | FR-9, FR-13 |
| Brainstorm Must 8 (sample notes with expected output) | NFR-4 |
| Brainstorm Should (sample document for the test user) | FR-3 |
| Brainstorm Should (other points) | FR-13, section 1.3 |
| Brief addendum: short notes and limits | FR-5, FR-6, FR-13 |
| Brief addendum: what a reference looks like | FR-11 |
| Brief addendum: how test mode makes items | FR-19, section 1.3 |
| Brief addendum: one interface language | NFR-12 |
| Steffen's note, 2026-12-06: `.env` and `.env.example` | NFR-2 |
| Steffen's note: README explains a free OpenRouter key | FR-16, changed: the README now explains a key with credit, following the OQ-1 decision (see 2.12) |
| Steffen's note: fallback when the AI fails | FR-18 |
| Steffen's note: tests use a fake AI, never OpenRouter | NFR-3, FR-17 |
