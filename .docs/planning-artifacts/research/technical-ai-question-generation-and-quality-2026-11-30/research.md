---
title: 'technical research: AI question generation and quality'
type: 'technical'
topic: 'AI question generation and quality'
decision: 'What the PRD should require for AI-made flashcards and quizzes: model, limits, error handling, privacy and quality checks'
source: 'native run'
status: complete
claims_verified: 5
claims_unverified: 9
claims_disputed: 1
preset: 'deep'
validation: 'normal'
created: '2026-11-30'
updated: '2026-11-30'
---

# technical research: AI question generation and quality

**Decision this research serves:** What the PRD should require for AI-made flashcards and quizzes: model, limits, error handling, privacy and quality checks.

## Executive summary

**The PRD should treat the AI as a useful but unreliable supplier: let the model write, and let the program check.** Require a model that can be swapped, a server-side check of every response, quotes that the program verifies and gives page numbers, privacy settings on every request, and a short test on your own notes.

What drives this:

1. **Cost is not the limit.** One set from 30 pages costs well under USD 0.05 on the low-cost models, based on assumed token counts. Several of them score well on general Norwegian tests (section 1).
2. **Output cannot be taken on trust.** Structured output is not guaranteed, models misquote, and the position of the correct answer is biased. Code can catch the first two partly or fully and fix the third by shuffling (sections 2, 4 and 5).
3. **Privacy can be requested, not promised.** Zero-retention routing narrows the choice but leaves several models. Legal points remain open, so test with your own or made-up notes (section 3).

**Biggest caveat:** nothing found measures how well any model writes flashcards or quiz questions from Norwegian notes. The model shortlist rests on a general benchmark, so your own test has to decide.

**Choices to make in the PRD:**

- Three options per question (supported by the evidence) or four (lower guessing odds)?
- Can students delete a bad card or question? The brief excludes editing.
- Is Nynorsk promised, or only tested?
- What is the upload limit (30 pages is a suggestion)?

## 1. Models and cost

**Several low-cost models score well in Norwegian, and cost is not a real constraint at this scale.** All benchmark figures come from one publisher, EuroEval [1][2], which measures general language tasks, not flashcard or quiz writing. Lower scores are better. Compare numbers within a column only, because the test setups differ.

| OpenRouter model | Norwegian / English, zero-shot | Norwegian / English, other setup | List price in / out, USD per million tokens | One set from 30 pages, USD |
|---|---|---|---|---|
| `z-ai/glm-5.3-flash` | 1.53 / 1.33 | 1.26 / 1.13 | 0.036 / 0.082 | 0.0015 |
| `deepseek/deepseek-v4.1-flash` (name match uncertain) | 1.43 / 1.33 | 1.29 / 1.17 | 0.051 / 0.567 | 0.0045 |
| `google/gemma-4-31b-it` | not listed | 1.38 / 1.35 | 0.20 / 0.40 | 0.0084 |
| `openai/gpt-6-luna` | 1.52 / 1.54 | not listed | 0.10 / 0.50 | 0.0057 |
| `google/gemini-3.1-flash-lite` (preview was tested) | 1.47 / 1.38 | not listed | 0.25 / 1.50 | 0.0155 |
| `google/gemini-3.5-flash-lite` | 1.63 / 1.41 | not listed | 0.30 / 2.50 | 0.0221 |
| `mistralai/mistral-small-2603` | 2.11 / 1.74 | 1.79 / 1.53 | 0.15 / 0.60 | 0.0078 |

Scores have medium confidence [1][2]; prices come from OpenRouter's live list [3]. The lead re-read the Norwegian scores and prices from the live data.

- **Cost assumptions** (not measured): about 15 flashcards and 10 questions, 500 words per page, 2 tokens per Norwegian word, 2,000 tokens of instructions and 5,000 output tokens. Reasoning tokens are billed as output [4]; with 10,000 extra, every model in the table stays under USD 0.05 per set. No Norwegian tokens-per-word figure was found.
- **Nynorsk is where candidates differ most.** On the Nynorsk acceptability test (higher is better), the Gemini 3.1 flash-lite preview scored 73.4, Gemma 4 31B 70.1, DeepSeek flash 69.0, GPT-6 luna 56.1 and Mistral Small 56.0 [1].
- The other Norwegian benchmark checked, NorEval, covers none of these models [5].
- OpenRouter adds a 5.5% fee (minimum USD 0.80) when credits are bought [6].

## 2. Structured output, failures and limits

**Structured output is available but not guaranteed, so the server must validate every response.**

- Send `response_format` of type `json_schema` with `strict: true`, and set `provider.require_parameters: true`. Without the latter, a provider may silently ignore the format [7][8].
- Support is decided per provider endpoint, can change over time, and enforcement differs between providers [7].
- Documented failures [9]: an `error` object inside a `200 OK` response; empty content with `finish_reason: "length"` when reasoning uses up `max_tokens`; refusals returned as content; and codes 402, 408, 429, 502 and 503. `Retry-After` may be given [9][10].
- The optional response-healing plugin repairs broken JSON syntax, but not truncated output or schema errors [11].
- **Free models are unsuitable:** 20 requests per minute and 50 per day (1,000 after buying 10 credits) [10][12], and only 4 of 10 list structured output [3].
- **Model names do not last:** 142 of 350 model IDs listed on 2026-05-31 were gone six months later (40.6%, one comparison, some may be renames) [13][3]. OpenAI confirms it is shutting down the GPT-5 family on 2026-12-11 [14].
- Not found: independent, current failure rates for invalid or truncated JSON.

## 3. Data policy, privacy and copyright

**The website can ask for no storage and no training on each request, but it cannot promise either. Keep it to your own or made-up notes until the open legal points are settled.** This is research, not legal advice.

### What happens to the notes

- OpenRouter says it does not store prompts or responses unless the account opts in [15]. Opting into prompt logging grants a perpetual licence over the content, including selling it in anonymised form [16]. Keep both opt-ins off (they are off by default) [15].
- Exceptions: a sample of prompts is categorised anonymously. The terms say the text is not stored afterwards unless you opted in, but they grant a licence to use it in anonymised form for usage statistics [15][16]. Flagged illegal content may be kept [17].
- OpenRouter's privacy policy gives no fixed retention period [20].
- Two request settings limit providers: `provider.zdr: true` (zero data retention) and `provider.data_collection: "deny"` [8][17]. Free and paid models also have separate training settings on the account [18].
- "Zero data retention" still allows in-memory caching, and includes endpoints that store data to detect abuse [17].

### Effect on model choice

Computed from the live lists on 2026-11-30 [3][19]. All figures come from OpenRouter.

| Model | Zero-retention endpoints with structured output | Of these, not marked as storing data to detect abuse |
|---|---|---|
| `z-ai/glm-5.3-flash` | 32 | 32 |
| `deepseek/deepseek-v4.1-flash` | 29 | 28 |
| `google/gemma-4-31b-it` | 12 | 12 |
| `mistralai/mistral-small-2603` (one endpoint tagged EU) | 3 | 3 |
| `openai/gpt-6-luna` (Azure only) | 1 | 1 |
| Gemini flash and flash-lite (3.1, 3.5, 3.7) | 3 each | 0 |

- None of the 10 free models or 94 batch variants has a zero-retention endpoint [3][19].
- The providers' own pages do not confirm their arrangement with OpenRouter. Azure describes abuse monitoring that can store flagged data [26], Google describes logging and 24-hour caching [27], and Mistral's direct default is 30-day retention and training unless opted out [28].

### Law and terms

- Sending personal data outside the EEA needs a legal basis [22]. The EU-US adequacy decision still applied as of July 2026, but Datatilsynet warns that it is at risk [23].
- OpenRouter hosts in the US [21]. EU routing is for Business and Enterprise plans [8].
- Not settled: whether OpenRouter's data processing agreement covers a private, non-commercial user [16][20][21]; whether OpenRouter is on the EU-US Data Privacy Framework list (not queried); and whether GDPR's household exemption covers a course project (no source retrieved).
- The OpenRouter account holder must be at least 18 [16].
- Copyright: whether a student may upload lecture slides or textbook excerpts was not settled by anything retrieved. The private-copying exception is narrow [24], and the University of Oslo warns of risk for paywalled articles [25].

## 4. Question and flashcard quality

**Expect some faulty items from any model. Let the program handle the mechanical rules and tell students that content can be wrong.**

### Multiple-choice questions

- One correct answer; plausible wrong options of the same kind and similar length; no trick questions or absolute words such as "always" [29][32].
- Avoid negatively phrased questions [29] and "all of the above" or "none of the above" [29][32].
- **Three options are enough.** A research synthesis recommends three [30]. A 2025 meta-analysis of 46 studies found no significant difference in reliability or discrimination between formats; three options were easier than five [31]. Its certainty was very low, and both studies concern human-written test items. Four options mainly lowers the chance of a lucky guess (25% against 33%).

### Flashcards

One fact per card, a precise question and a short answer; no yes/no questions or whole lists [33][34]. These are experienced practitioners' guides, not controlled studies.

### How AI-made items fail

- In one study of 100 questions from GPT-4.0, 6% needed replacing and 7% minor revision [38]. A study of ChatGPT-5 and DeepSeek-V3 still found ambiguous, multi-answer and factually wrong items [39], and a study of older models found wrong answer choices [40].
- **Answer position is biased.** In one preprint, the last option was correct in only 6.1% of 2,109 questions [35]; a second preprint also found systematic position bias [36]. Asking the model to balance positions helped some models but produced wrong answer keys in one [35].
- A second "review" call raised the share of valid questions from 75.1% to 94.4%, together with other prompt techniques (one study, Portuguese) [37]. Another study found GPT-4.0 weak at spotting wrong answers [38]. The benefit is unproven here.
- No study of AI-made questions in Norwegian was found. In a 2025 benchmark of open models, results were generally worse in Nynorsk than in Bokmål, and instruction-tuned models often answered in English, Swedish or Danish [5].

## 5. Source references and testing

**Never trust a quote or page number from the model. Ask for a short quote, let the program find it and assign the page.**

### Checking quotes

- Models misquote. Across 14 models quoting clinical guidelines, quotes matched the source after normalisation in 66% to 100% of cases [41]. On text extracted from PDF research papers, the range was 70% to 85% [42].
- In [41], `deepseek-v4-flash` reached 98.8% and `gemini-3.8-flash` 100%. Neither is exactly a candidate in section 1, so the chosen model has to be tested.
- Normalise both texts before comparing: Unicode form, case, spaces, quotation marks, dashes and ligatures [41][43]. For PDF text, also handle words split across lines, with a fallback that ignores spaces [42]. Removing hyphens can wrongly join real hyphenated words [44], so keep the original text for display.
- No source supports a particular fuzzy-matching threshold. Start without fuzzy matching.
- Having the program supply the reference is a sound design [45], but no study measured program-assigned page numbers.
- A real quote does not prove that the answer follows from it [41].

### Testing quality

- Use code checks for anything a rule can detect, and manual pass/fail review for judgment [46].
- Do not let an AI judge decide alone: judges are inconsistent across languages [47] and favour text that feels familiar to them [48].

## Cross-dimension insights

1. **One server-side check covers several risks.** The same step can validate the JSON, count items and options, shuffle answers, find each quote, assign the page and check the language.
2. **Verification removes items, so ask for more than needed.** The brief requires at least 10 flashcards. Requesting about 15 leaves room for rejected ones, and cost allows one retry (sections 1 and 5).
3. **The privacy filter shapes the shortlist.** Under zero data retention, `gpt-6-luna` has only one endpoint, so there is no backup provider, and the Gemini flash endpoints are all marked as storing data to detect abuse. DeepSeek, Gemma and GLM keep many endpoints (section 3).
4. **Reasoning can break generation.** It is on by default for several candidates, with GLM defaulting to the maximum level, and it can use up the whole output limit (sections 1 and 2).
5. **For test mode (judgment):** if test mode output passes the same checks as AI output, one set of tests covers both.

## Recommendations for the PRD

These are proposals based on the findings. The confidence note says how strong the support is.

| No. | Proposed requirement | Support |
|---|---|---|
| P1 | The model and one backup are settings, not code. Show a clear message if neither is available. | Medium: [3][14] |
| P2 | Choose the model with a short test on your own Bokmål, Nynorsk and English notes. Shortlist: `deepseek/deepseek-v4.1-flash`, `google/gemma-4-31b-it`, `openai/gpt-6-luna`. | Low to medium: general benchmark only [1] |
| P3 | Send requests from the server with strict `json_schema`, `require_parameters`, `zdr: true` and `data_collection: "deny"`. Never loosen these automatically. | Medium: vendor documentation [7][8][17] |
| P4 | Validate every response. Handle errors, cut-off output, refusals and rate limits. Retry once, and tell the user if there are too few valid items. | Medium: [7][9] |
| P5 | Each question has one correct answer and three options (four if you prefer). The program shuffles them. | Medium: [29]–[32][35][36] |
| P6 | Each item carries a short verbatim quote. The program verifies it and assigns the page. Items without a match are never shown. For typed notes, the reference is the quote. | Quote risk: high [41][42]. Design: medium [45] |
| P7 | Limit upload size (for example 30 pages), set a credit limit on the API key, allow generous output and keep reasoning low or off. | Medium: [4][9]; the page limit is judgment |
| P8 | Label content as AI-made and possibly wrong, and show the quote. Consider letting students delete a bad item (the brief excludes editing, so this is a scope decision). | Medium: [38][39][41] |
| P9 | Check that output is in the language of the notes. | Low to medium: [5] |
| P10 | Show a short privacy notice before upload, ban sensitive and third-party personal data, send extracted text only, and let users delete notes and generated material. State that the project is tested with own or made-up notes. | Medium: [20][22]; open legal points |
| P11 | Test with fixed notes and expected key points: automatic checks on every run, and manual pass/fail review of at least 30 items when the model or prompt changes. | Medium: [46][47] |

## Open questions

| Question | How to answer it |
|---|---|
| Which model writes the best questions from Norwegian notes, and how often does it misquote? | Run the shortlist on test notes with an API key |
| What does a set actually cost? | Log token usage in the same test |
| Does OpenRouter's data agreement cover a student, and is the company on the EU-US Data Privacy Framework list? | Ask OpenRouter in writing; search the official list by hand |
| May students upload lecture slides or textbook excerpts, and does the school have rules on AI services? | Ask the lecturer or the school |
| Does GDPR's household exemption cover a course project? | Read the official text or ask the school |
| How well does PDF text extraction work? | Not researched here (R3); test during architecture or the first upload story |

## How this research was done

Three research agents worked from `brief.md`; areas 3 to 5 had a second round. Their notes, with every claim and source, are in `digests/`. The lead re-read the Norwegian scores, prices and zero-retention counts from the live data, and checked the quote figures in the two studies [41][42]. No separate fresh-context citation check or red-team pass was run. Several pages were read through summarising tools, and the option-count and error-rate studies were read as abstracts only.

## Sources

All accessed 2026-11-30.

| No. | Supports | Publisher | Published | Confidence |
|---|---|---|---|---|
| [1] | Norwegian benchmark scores | [EuroEval](https://euroeval.com/leaderboards/Monolingual/norwegian/) | 2026-11 | medium |
| [2] | English benchmark scores | [EuroEval](https://euroeval.com/assets/english_generative-DukYB1ro.js) | unknown | medium |
| [3] | Prices, model features | [OpenRouter models list](https://openrouter.ai/api/v1/models) | 2026-11 | high |
| [4] | Reasoning tokens | [OpenRouter docs](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens.md) | unknown | high |
| [5] | Norwegian benchmark, Nynorsk, language switching | [NorEval (arXiv)](https://arxiv.org/html/2504.07749v2) | 2025-06 | medium |
| [6] | Credit fee | [OpenRouter FAQ](https://openrouter.ai/docs/faq.md) | unknown | high |
| [7] | Structured outputs | [OpenRouter docs](https://openrouter.ai/docs/guides/features/structured-outputs.md) | unknown | high |
| [8] | Provider routing, EU routing | [OpenRouter docs](https://openrouter.ai/docs/guides/routing/provider-selection.md) | unknown | high |
| [9] | Errors | [OpenRouter docs](https://openrouter.ai/docs/api_reference/errors-and-debugging.md) | unknown | high |
| [10] | Rate limits | [OpenRouter docs](https://openrouter.ai/docs/api_reference/limits.md) | unknown | high |
| [11] | Response healing | [OpenRouter docs](https://openrouter.ai/docs/guides/features/plugins/response-healing.md) | unknown | high |
| [12] | Free models | [OpenRouter docs](https://openrouter.ai/docs/guides/routing/model-variants/free.md) | unknown | high |
| [13] | Earlier model list | [Internet Archive copy](https://web.archive.org/web/20260531020150id_/https://openrouter.ai/api/v1/models) | 2026-05 | medium |
| [14] | Model shutdowns | [OpenAI](https://developers.openai.com/api/docs/deprecations) | 2026-06 | high |
| [15] | Data collection | [OpenRouter docs](https://openrouter.ai/docs/guides/privacy/data-collection.md) | unknown | high |
| [16] | Terms, age limit | [OpenRouter terms](https://openrouter.ai/terms) | 2026-08 | high |
| [17] | Zero data retention | [OpenRouter docs](https://openrouter.ai/docs/guides/features/zdr.md) | unknown | high |
| [18] | Provider logging settings | [OpenRouter docs](https://openrouter.ai/docs/guides/privacy/provider-logging.md) | unknown | high |
| [19] | Zero-retention endpoints | [OpenRouter list](https://openrouter.ai/api/v1/endpoints/zdr) | 2026-11 | medium |
| [20] | Privacy policy | [OpenRouter](https://openrouter.ai/privacy) | 2026-08 | high |
| [21] | Data processing agreement, hosting | [OpenRouter](https://openrouter.ai/data-processing-agreement) | 2026-08 | high |
| [22] | Transfers outside the EEA | [Datatilsynet](https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/overforing-av-personopplysninger-ut-av-eos/) | 2026-01 | high |
| [23] | Transfers to the USA | [Datatilsynet](https://www.datatilsynet.no/aktuelt/aktuelle-nyheter-2025/informasjon-om-overforinger-til-usa/) | 2026-07 | high |
| [24] | Copyright Act | [Lovdata](https://lovdata.no/dokument/NL/lov/2018-06-15-40) | 2025-01 | high |
| [25] | AI and copyright guidance | [University of Oslo](https://www.uio.no/tjenester/ki/juridiskeforinger.html) | 2026-01 | medium |
| [26] | Azure data handling | [Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy) | 2026-11 | high |
| [27] | Google data handling | [Google Cloud](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/vertex-ai-zero-data-retention) | unknown | medium |
| [28] | Mistral data handling | [Mistral AI](https://legal.mistral.ai/terms/privacy-policy) | 2026-09 | high |
| [29] | Item-writing rules | [NBME manual](https://aarad.org/assets/Alliances/AMSER/Educator_Resources/Student_Evaluation/2003-item-writing-guidelines-NBME-short-format.pdf) | unknown (older) | high |
| [30] | Number of options (abstract) | [Rodriguez, via ERIC](https://api.ies.ed.gov/eric/?search=title%3A%22Three+Options+Are+Optimal%22&format=json) | 2005 | medium |
| [31] | Number of options (abstract) | [BMC Medical Education](https://doi.org/10.1186/s12909-025-08026-5) | 2025-10 | medium |
| [32] | Item-writing rules (summary) | [University of New Mexico](https://cpl.health.unm.edu/AssetListing/Writing-Questions-for-Learning-and-Assessment-2573/Rules-for-Multiple-Choice-Items-Haladyna-et-al-2002-5943) | unknown | medium |
| [33] | Flashcard design | [Andy Matuschak](https://andymatuschak.org/prompts/) | 2020-12 | medium |
| [34] | Flashcard design | [SuperMemo](https://www.supermemo.com/en/blog/twenty-rules-of-formulating-knowledge) | 1999 | medium |
| [35] | Answer position bias | [Research Square preprint](https://www.researchsquare.com/article/rs-11739168/v1) | 2026-11 | medium |
| [36] | Answer position bias | [arXiv preprint](https://arxiv.org/abs/2605.01846) | 2026-05 | medium |
| [37] | Prompting and self-review | [COLING 2025](https://aclanthology.org/2025.coling-main.154.pdf) | 2025 | medium |
| [38] | Error rates, self-checking (abstract) | [European Journal of Dental Education](https://doi.org/10.1111/eje.70217) | 2026-06 | medium |
| [39] | Flaws in newer models (abstract) | [Research Square preprint](https://doi.org/10.21203/rs.3.rs-9434404/v1) | 2026-05 | medium |
| [40] | Flaws in generated questions (abstract) | [BMC Medical Education](https://doi.org/10.1186/s12909-026-08781-z) | 2026-02 | medium |
| [41] | Quote accuracy and support | [arXiv preprint](https://arxiv.org/pdf/2609.15964) | 2026-09 | medium |
| [42] | Quote accuracy on PDF text | [arXiv preprint, company authors](https://arxiv.org/html/2607.11074v1) | 2026-07 | medium |
| [43] | Unicode normalisation | [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize) | unknown | high |
| [44] | PDF text clean-up limits | [pypdf docs](https://pypdf.readthedocs.io/en/6.18.0/user/post-processing-in-text-extraction.html) | unknown | high |
| [45] | Program-supplied quotes | [Matt Yeung](https://mattyyeung.github.io/deterministic-quoting) | 2024-04 | medium |
| [46] | Evaluation practice | [Husain and Shankar](https://hamel.dev/blog/posts/evals-faq/) | 2026-09 | medium |
| [47] | AI judges across languages | [arXiv preprint](https://arxiv.org/abs/2505.12201) | 2025-05 | medium |
| [48] | AI judge self-preference | [arXiv](https://arxiv.org/abs/2410.21819) | 2024-10 | medium |

## When to re-check

| Finding | Re-check by |
|---|---|
| Prices [3], structured output behaviour [7], quote accuracy by model [41] | 2026-12-01 (check again when the model is chosen) |
| US transfer basis [23] | 2027-01-01 |
| Benchmark scores [1], OpenRouter terms and privacy policy [16][20] | 2027-02-01 |
| Zero-retention endpoints [19] | 2027-05-01 |
| Item-writing and flashcard rules [29] | 2027-10-01 |
