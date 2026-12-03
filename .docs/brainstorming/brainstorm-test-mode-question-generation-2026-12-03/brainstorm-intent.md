---
title: 'Intent: test mode question generation'
source: '.memlog.md'
created: '2026-12-03'
---

# Test mode: input for the PRD

Chosen by the AI from its own brainstorming, because the work was delegated. These are proposals until the student accepts them. Nothing here has been prototyped or tested.

**Idea in one line:** test mode takes sentences from the student's notes, blanks one word and uses other words from the same notes as wrong options.

## Shape

- Test mode is one **generator** behind the same interface as the AI call. The rest of the website does not know which one made an item.
- One **shared checker** serves both: exactly one correct answer, the set number of options, no duplicate options, quote found in the source, page assigned by the program, answers shuffled.
- Text is split **by page first**. A sentence never crosses a page.
- Build test mode **before** AI mode.

## Must

1. Starts automatically when no API key is set, and shows a "Test mode: made without AI" label. If a key is set and the AI call fails, show an error; never switch to test mode silently.
2. Flashcard: sentence with a blank on the front; full sentence and page on the back. Quiz: the same format with multiple-choice options.
3. Answer words: not a stopword (one merged Bokmål, Nynorsk and English list), long enough, never the first word, each used once, every occurrence in the sentence blanked.
4. Wrong options: from the same document, same type (number, capitalised word, other word), similar length, not present in the sentence, same letter case.
5. Same text and option count give identical output: normalise text and line endings, seed the shuffle from a hash of the text, sort by code point, pin the PDF library version.
6. Sentence splitting copes with abbreviations (f.eks., bl.a., e.g.), decimals, dates and words split across lines. Headers and footers repeated on most pages are removed.
7. Clear messages for a PDF without selectable text, a damaged or password-protected file, and too little text (say how many items were made and why).
8. Sample PDF and text files in Bokmål, Nynorsk and English, written by the student, with saved expected output.

## Should

- Prefer wrong options with the same ending (-en, -et, -ene, -er, -ing).
- Spread items across pages.
- Skip weak sentences: opening with "Dette", "This" or similar, URLs, reference lines, outside about 8 to 30 words. Relax this if too few remain.
- Show the blank at a fixed width.
- Give the test user a sample document at setup, with items made by the same generator.

## Won't

NLP libraries or stemming, language detection in test mode, sentences across pages, true/false or typed answers, two-column layout handling, hand-written cards.

## Tests this makes possible

- Same input twice gives identical output.
- Every quote is found on the page it names.
- Golden-file comparison for each sample file.
- Awkward sentence splitting, one test per case.
- Short, empty, scanned and damaged files give the right message.
- The shared checker rejects broken items from a fake AI provider.

Golden files show that the rules are stable. They say nothing about AI question quality, which needs expected key points and manual review (research recommendation P11).

## To decide in the PRD

- Three or four options (test mode should handle both).
- How much text is promised to give at least 10 flashcards. A short PDF cannot meet the brief's criterion.
- Whether flashcards and quiz use different sentences.
- Whether to seed the sample document for the test user. The brief rules out ready-made cards as test mode output; cards generated from a sample file are different, but the PRD should say so.

## Limits to accept

- A wrong option can happen to be correct as well, for example a synonym.
- Cards test recall of wording more than understanding.
- Two-column PDFs may give scrambled sentences.

Related research: [AI question generation and quality](../../planning-artifacts/research/technical-ai-question-generation-and-quality-2026-11-30/research.md).
