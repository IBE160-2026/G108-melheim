# Model check: `openai/gpt-6-luna` (Story 4.3)

One check of the model chosen in Story 4.1 (OQ-2, decided 2026-12-14), run with a real key on
2026-12-16 by Claude in the unattended build run. No other model was compared (the story forbids
it); the model changes only if the run shows it cannot meet FR-16, and it did not.

How it was run: `backend/scripts/check_model.py` (README, "AI mode (optional)"), prompt `v1`, the
real adapter and the shared checker, one call per complete sample note, no retry. The key was read
from `.env` into the environment and never printed, logged or saved. The script saves only the
items and quotes, no key, header or raw answer.

| File | Language | Items returned | Dropped by the checker (misquote etc.) | Kept | Language kept (rough marker count) | Cost | Response time |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `notat-nb.txt` | Bokmål | 15 | 0 | 15 | 14 of 15 | $0.00089 | 8.4 s |
| `notat-nn.txt` | Nynorsk | 15 | 0 | 15 | 13 of 15 | $0.00096 | 9.4 s |
| `notat-en.txt` | English | 15 | 0 | 15 | 15 of 15 | $0.00071 | 5.8 s |
| Total | | 45 | 0 | 45 | 42 of 45 | $0.00256 | |

- **Language.** The count looks for marker words, so a question with none counts as «not kept». The
  three misses are «Når renner smeltevann inn i magasinene?» (Bokmål), «Kor mange fiskarar var det i
  Noreg i 1950?» and «Kor mykje sjømat selde Noreg for i 2022?» (Nynorsk): all three look to be in the right
  language at a quick look by Claude (a first impression, not a review), so the language seems kept in all 45 items. No mix of Nynorsk and Bokmål was seen. A person still decides this (NFR-5 check 4) in the review; a language failure gives the verdict `incorrect`.
- **Misquotes.** 0 of 45 dropped: every quote stands word for word in the notes and is at most 40 words.
  That says the quotes are real, not that the answers are right (see below).
- **Cost and time.** About $0.0009 and 5.8 to 9.4 s for a note of about 1 000 words; FR-16 and NFR-10 are
  met with room (the limit is 90 s, the budget $5).
- **Answer not in the quote.** For 4 of 45 items the correct answer text does not occur in the quote
  (for example «Hva betyr elektrifisering?» answered «At fossile energikilder erstattes med elektrisitet»
  against a quote that says «erstattes med elektrisitet» in other words). These look like rephrasings,
  not errors, but a person decides in the review. The checker does not test that the answer is in the
  quote (decision below).

## Fixtures

`backend/tests/fixtures/openrouter/{nb,nn,en}.json` were recorded in Story 4.1 with the same model and
prompt (the first five paragraphs of each note, 12, 15 and 12 items). Story 4.3 adds the automated test
`test_fr16_every_recorded_fixture_names_the_model_in_env_example`: a model change in `.env.example`
without new fixtures fails the test command.

## Decisions (delegated to Claude, logged)

- **Answer-in-quote check: not added.** AI answers are often a rephrased fact (see above), a strict check
  would drop good items, and FR-11 only requires that the quote stands in the notes. The 45 review items
  carry a column «Answer in quote» as a hint, and the review decides. If the review shows wrong answers
  next to real quotes, add a check or change the prompt then.
- **Prompt v2 (instructions hidden in the notes): not made.** The story and the docs do not ask for it,
  and changing the prompt means a new version, new fixtures and a new review. Known limit: prompt `v1`
  has no line that tells the model to ignore instructions inside the notes. The damage is limited: the
  model only returns items, and every item still has to pass the checker. A prompt v2 is the step to
  take if the review misses 80 %, or if this is judged to matter.
- **The review itself is not done.** It is a human task (see `ai-items-review-sheet.md` and the row in
  the manual test log). Claude has not filled in any result.

## Spend

Real calls in the whole project that Claude knows of: 3 for the fixtures in Story 4.1 (about $0.0018) and
3 for this check ($0.00256), so about $0.0044 in total, well under $5. The AC asks that the total is read
from the OpenRouter account and logged: that is a row in the manual test log for Steffen.
