# Digest: models, cost and structured output (question set A, areas 1 and 2), round 1

Accessed 2026-11-30. All prices are USD.

How to read the benchmark numbers: EuroEval "rank score" is lower = better. Per-dataset cells are two metrics, "primary / secondary" (higher = better). Rows marked "(zero-shot, val)" and rows marked "(val)" only are different setups; compare like with like (my reading: "(val)" without "zero-shot" is few-shot). The match between a EuroEval row name and an OpenRouter model ID is my inference from name and release date.

## 1. Findings

### Q1. Norwegian and English evidence for low-cost models

- claim: The EuroEval Norwegian generative leaderboard data is stamped "Last updated: 2026-11-27 17:39:37 CET". Its datasets are norec, norne_nb, norne_nn, scala_nb, scala_nn, norquad, no_sammendrag, nrk_quiz_qa, idioms_no, nor_common_sense_qa. Only norne_nn and scala_nn are Nynorsk by name. | source: https://euroeval.com/leaderboards/Monolingual/norwegian/ (data: https://euroeval.com/assets/norwegian_generative-DE_IJFCY.js , stamp: https://euroeval.com/assets/norwegian_generative-B_hvJOxv.js) | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: landscape
- claim: Metrics are MCC / macro-F1 for linguistic acceptability (scala) and sentiment, F1 / exact match for reading comprehension (norquad), ChrF3++ / ChrF4++ for summarization, MCC / accuracy for knowledge and common-sense, micro-F1 for NER. | source: https://euroeval.com/assets/index-BYcjZWQf.js | publisher: EuroEval | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pattern

Norwegian and English rank scores (single benchmark publisher, so every performance claim below is one source):

- claim: `zai-org/GLM-5.3-Flash` (release 2026-08-26): Norwegian 1.26 ± 0.03 (val), 1.53 ± 0.04 (zero-shot); English 1.13 ± 0.04 (val), 1.33 ± 0.03 (zero-shot). Hallucination rate NO 0.62, EN 1.85. | source: https://euroeval.com/leaderboards/Monolingual/norwegian/ and https://euroeval.com/assets/english_generative-DukYB1ro.js | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: `deepseek/deepseek-flash` (release 2026-09-10): Norwegian 1.29 ± 0.03 (#no-thinking, val), 1.43 ± 0.03 (#low, zero-shot); English 1.17 ± 0.02 (#no-thinking), 1.33 ± 0.03 (#low, zero-shot). Hallucination NO 0.57 / 0.82, EN 2.41 / 1.51. Probably OpenRouter `deepseek/deepseek-v4.1-flash` (inference). | source: same two EuroEval files | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium (model mapping low) | class: performance
- claim: `gemini/gemini-3.7-flash` (zero-shot): Norwegian 1.25 ± 0.03, English 1.27 ± 0.02. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: `google/gemma-4-31B-it` (val): Norwegian 1.38 ± 0.03, English 1.35 ± 0.03. `google/gemma-4-26B-A4B-it` (val): Norwegian 1.52 ± 0.05, English 1.45 ± 0.03. No hallucination figure for either. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: `gemini/gemini-3.1-flash-lite-preview` (zero-shot): Norwegian 1.47 ± 0.07, English 1.38 ± 0.04. This is the preview, not necessarily OpenRouter's `google/gemini-3.1-flash-lite`. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: `gemini/gemini-3.5-flash-lite` (zero-shot): Norwegian 1.63 ± 0.05, English 1.41 ± 0.03. Hallucination NO 0.77, EN 1.75. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: `gpt-6-luna` (zero-shot, release 2026-09-22): Norwegian 1.52 ± 0.08, English 1.54 ± 0.03. Hallucination NO 1.20, EN 4.81. `gpt-5.6-luna`: Norwegian 1.54 ± 0.07, English 1.50 ± 0.02, EN hallucination 4.43. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: Weaker in Norwegian: `Mistral-Small-4-119B-2603` 1.79 (val) / 2.11 (zero-shot), English 1.53 / 1.74; `gpt-oss-120b` (val) 1.84, English 1.53; `gpt-5.4-nano` 1.86 to 2.42 depending on effort, English 1.71 to 1.98; `claude-haiku-4-5` 1.96, English 1.58. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: For comparison, top of the Norwegian table: `gpt-6.1-sol` 1.20 ± 0.02, `gemini-3-pro-preview` 1.24 ± 0.03. The Norwegian-tuned open model `NbAiLab/borealis2-31b-preview` scores 1.43 (val) / 1.63 (zero-shot). | source: https://euroeval.com/leaderboards/Monolingual/norwegian/ | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance

Nynorsk and Bokmål detail:

- claim: Nynorsk acceptability (scala_nn, MCC): gemini-3.1-flash-lite-preview 73.39; gemma-4-31B-it 70.09; GLM-5.3-Flash 69.60 (val) / 62.50 (zero-shot); deepseek-flash#low 69.03; gemini-3.5-flash-lite 63.63; gpt-5.6-luna 63.32; gemma-4-26B 59.69; gpt-6-luna 56.05; Mistral-Small-4 56.01 / 43.70; claude-haiku-4-5 33.17. | source: https://euroeval.com/leaderboards/Monolingual/norwegian/ | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: Bokmål acceptability (scala_nb, MCC): GLM-5.3-Flash 72.64 / 68.73; gemini-3.1-flash-lite-preview 71.65; gemini-3.5-flash-lite 70.99; gpt-5.6-luna 68.49; gemma-4-31B-it 68.26; deepseek-flash#low 67.62; gemma-4-26B 63.05; gpt-6-luna 60.05; Mistral-Small-4 59.89 / 50.02. | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: Reading comprehension (norquad, F1) is close among candidates (70 to 77): deepseek-flash 77.40, GLM-5.3-Flash 76.45, gpt-6-luna 76.33, gemini-3.5-flash-lite 73.76, gemma-4-31B-it 73.47, Mistral-Small-4 70.10 (deepseek, GLM, gemma and Mistral values are "(val)" rows, the others zero-shot). Summarization (no_sammendrag, ChrF3++) is close too (about 28 to 32). | source: same | publisher: EuroEval | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: NorEval (arXiv v2, 05 Jun 2025) evaluates 19 open-source models (for example NorMistral-11B, Llama-3-8B, Mistral-Nemo-12B) and no commercial API models; none of today's candidates. It reports models "generally perform better on BM compared to NN". Only the first 100,000 of about 191,000 characters were read. | source: https://arxiv.org/html/2504.07749v2 | publisher: NorEval authors (arXiv) | pub: 2025-06 | accessed: 2026-11-30 | confidence: high (for what the paper covers) | class: landscape
- claim: The NorEval web dashboard returned no model list or scores to a plain fetch. | source: https://ltgoslo.github.io/llm-dashboard/noreval/ | publisher: LTG, University of Oslo | pub: unknown | accessed: 2026-11-30 | confidence: high | class: landscape

### Q2. Current prices (per million tokens, input / output)

- claim: Model-level list prices: `z-ai/glm-5.3-flash` 0.0356 / 0.0815; `deepseek/deepseek-v4.1-flash` 0.051 / 0.567; `deepseek/deepseek-v4.1-flash-1017` 0.15 / 0.60; `google/gemma-4-26b-a4b-it` 0.0765 / 0.255; `google/gemma-4-31b-it` 0.20 / 0.40; `openai/gpt-6-luna` 0.10 / 0.50; `openai/gpt-5.6-luna` 0.20 / 1.20; `mistralai/mistral-small-2603` 0.15 / 0.60; `google/gemini-3.1-flash-lite` 0.25 / 1.50; `google/gemini-3.5-flash-lite` 0.30 / 2.50; `google/gemini-3.7-flash` 0.75 / 3.75. Not benchmarked by EuroEval: `anthropic/claude-haiku-5.5` 0.10 / 0.50, `mistralai/mistral-large-4-0` 0.70 / 2.10. | source: https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: pricing
- claim: Price differs by provider for the same ID. Input / output ranges include: deepseek-v4.1-flash about 0.05/0.20 to 0.45/1.80; gemma-4-31b-it 0.10/0.34 to 0.75/1.00; gemini-3.5-flash-lite 0.15/1.25 (flex) to 0.54/4.50 (priority); gpt-6-luna 0.05/0.25 (flex) to 0.20/1.00 (fast), standard 0.10/0.50; mistral-small-2603 0.15/0.60 to 0.165/0.66 (3 endpoints, tags `zdr`, `eu`, `us`). | source: https://openrouter.ai/api/v1/models/{author}/{slug}/endpoints | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: pricing
- claim: Some prices are conditional: `deepseek-v4.1-flash-1017` doubles to 0.30 / 1.20 on weekdays 01:00-04:00 and 06:00-10:00 UTC; `claude-haiku-5.5` costs 0.50 / 2.50 from 100,000 prompt tokens; the GPT luna models have higher rates from 272,000 prompt tokens. | source: https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: pricing
- claim: OpenRouter charges "a 5.5% ($0.80 minimum) fee when you purchase credits" and no markup on inference prices. Unused credits are refundable only within 24 hours. | source: https://openrouter.ai/docs/faq.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pricing
- claim: Reasoning settings differ: reasoning is mandatory for `gemini-3.5-flash-lite` (default effort `minimal`), `gemini-3.7-flash` (default `medium`) and `glm-5.3-flash` (default `max`; options `max`, `high`, `low`); on by default but can be `none` for `gpt-6-luna` (default `medium`) and `deepseek-v4.1-flash` (default `high`); off by default for gemma-4 and `mistral-small-2603`. | source: https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: version
- claim: Reasoning tokens "are considered output tokens and charged accordingly". | source: https://openrouter.ai/docs/guides/best-practices/reasoning-tokens.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pricing

### Q3. Cost of about 15 flashcards + 10 multiple-choice questions

Assumptions (all mine, none verified):
- 500 words per page. 10 pages = 5,000 words; 30 pages = 15,000 words.
- Norwegian at 2.0 tokens per word (deliberately high; roughly 1.5 times an assumed English 1.35). English would be cheaper.
- Plus about 2,000 tokens of instructions and schema. Input: 10 pages = 12,000 tokens; 30 pages = 32,000.
- Visible output about 5,000 tokens (cards about 130 each, questions about 280 each, including source quotes and JSON).
- "Reasoning" case adds 10,000 reasoning tokens (output 15,000). Real reasoning use is unknown.
- One call per set; no retries, caching or credit fee.

| Model (list price) | 10 pages | 30 pages | 30 pages + reasoning |
|---|---|---|---|
| glm-5.3-flash | 0.0008 | 0.0015 | 0.0024 |
| gemma-4-26b-a4b-it | 0.0022 | 0.0037 | 0.0063 |
| deepseek-v4.1-flash | 0.0034 | 0.0045 | 0.0101 |
| gpt-6-luna (also claude-haiku-5.5) | 0.0037 | 0.0057 | 0.0107 |
| mistral-small-2603 | 0.0048 | 0.0078 | 0.0138 |
| gemma-4-31b-it | 0.0044 | 0.0084 | 0.0124 |
| gpt-5.6-luna | 0.0084 | 0.0124 | 0.0244 |
| gemini-3.1-flash-lite | 0.0105 | 0.0155 | 0.0305 |
| gemini-3.5-flash-lite | 0.0161 | 0.0221 | 0.0471 |
| gemini-3.7-flash | 0.0278 | 0.0428 | 0.0803 |

- claim: Under these assumptions a 30-page set costs under $0.05 on every listed low-cost model without extra reasoning, and under $0.09 in the reasoning case. $10 of credit covers about 1,750 sets of 30 pages on gpt-6-luna (about 930 with reasoning). | source: own calculation from https://openrouter.ai/api/v1/models | publisher: this digest | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: pricing
- claim: Across structured-output-capable providers, the same 30-page set (32,000 in / 5,000 out) ranges: gpt-6-luna $0.0029-0.0114; deepseek-v4.1-flash $0.0026-0.023; glm-5.3-flash $0.0015-0.011; gemma-4-31b-it $0.0049-0.029; gemini-3.5-flash-lite $0.011-0.040. | source: own calculation from OpenRouter endpoint data | publisher: this digest | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: pricing
- claim: Norwegian token overhead: a 2023 study includes Norwegian Bokmål and Nynorsk in a figure of tokenization premiums, but I could not extract the values. No number is claimed here. | source: https://arxiv.org/pdf/2305.15425 | publisher: Petrov et al. (arXiv) | pub: 2023-05 | accessed: 2026-11-30 | confidence: low | class: pattern

### Q4. Structured outputs and routing

- claim: On Chat Completions, send `response_format` with `type: "json_schema"` and a `json_schema` object (`name`, `strict`, `schema`); on the Responses API use `text.format`. The documented example uses `required` and `additionalProperties: false`. Streaming is supported. | source: https://openrouter.ai/docs/guides/features/structured-outputs.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: version
- claim: "Support is determined per endpoint, not just per model", and endpoint support "can also change over time". | source: same | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: version
- claim: Documented way to guarantee routing: `response_format` of type `json_schema` plus `provider: { require_parameters: true }` (default `false`). With `false`, providers may ignore unsupported parameters; response format is only a soft preference, and if no provider of the model supports it "the request is still routed to that model and the parameter is ignored". | source: https://openrouter.ai/docs/guides/routing/provider-selection.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: version
- claim: Even with `strict: true`, "Enforcement varies by provider": some guarantee conforming output, others translate the schema or treat it as a strong hint; strict modes may restrict JSON Schema features. Unsupported model or invalid schema returns an error. | source: https://openrouter.ai/docs/guides/features/structured-outputs.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: version
- claim: Endpoints listing `structured_outputs` today: gpt-6-luna 6/6; gemini-3.1-flash-lite, 3.5-flash-lite, 3.7-flash 6/6; mistral-small-2603 3/3; gpt-5.6-luna 5/5; glm-5.3-flash 40/41; gemma-4-31b-it 16/17; gemma-4-26b-a4b-it 13/15; deepseek-v4.1-flash 32/36; deepseek-v4.1-flash-1017 51/57 (the `DeepSeek` first-party endpoint of the 1017 version does not list it); gpt-oss-120b 17/22. | source: https://openrouter.ai/api/v1/models/{author}/{slug}/endpoints | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high (single publisher) | class: version
- claim: Providers also differ in output cap and quantization: e.g. gemma-4-31b-it caps are 8,192 (Friendli) or 16,384 on several providers versus 235,929 on others; open-weight endpoints include int4, fp4, fp8 and bf16 variants. | source: same endpoint data | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: version
- claim: 410 of 470 listed models declare `structured_outputs`. | source: https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: landscape

### Q5. Failures in practice and documented remedies

- claim: Documented status codes: 400 bad request, 401 credentials, 402 insufficient credits, 403 forbidden/guardrail/moderation, 408 timeout, 429 rate limit, 502 model down or invalid response, 503 no provider meets routing requirements. Typed `error_type` values include `context_length_exceeded`, `max_tokens_exceeded`, `rate_limit_exceeded`, `provider_overloaded` (503), `provider_unavailable` (502), `timeout` (504), `refusal` (403), `content_policy_violation` (403). | source: https://openrouter.ai/docs/api_reference/errors-and-debugging.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: version
- claim: A non-streaming request can return `200 OK` with only an `error` object and no `choices` if the provider fails after sending headers; docs say to check for `error` even on 200. Streaming failures arrive as an event with `finish_reason: "error"`. | source: same | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pattern
- claim: A refusal produced as model output is not an HTTP error: Chat Completions returns `message.refusal` with `finish_reason: "content_filter"`. | source: same | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pattern
- claim: A reasoning model can spend the whole `max_tokens` on reasoning: `200`, `finish_reason: "length"`, empty `content`. "Retrying does not help; raise max_tokens or cap reasoning" (`reasoning.effort` or `reasoning.max_tokens`). | source: https://openrouter.ai/docs/api_reference/errors-and-debugging.md and https://openrouter.ai/docs/guides/best-practices/reasoning-tokens.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pattern
- claim: Empty responses can also come from cold starts or scaling; the prompt may still be charged. Suggested remedy: simple retry or another provider/model. Warm-up "from a few seconds to a few minutes". | source: https://openrouter.ai/docs/api_reference/errors-and-debugging.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: medium | class: pattern
- claim: `Retry-After` may accompany 429, 503 and in-flight-budget 402 responses; use exponential backoff. A 402 without the header is not solved by waiting. 429 can come from OpenRouter or the upstream provider; fallback to other providers is automatic and fallback models can be listed. | source: https://openrouter.ai/docs/api_reference/limits.md and https://openrouter.ai/docs/api_reference/errors-and-debugging.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: pattern
- claim: Prepaid accounts with low balance or little history can get 402 from an "in-flight spending budget"; `weight_exceeds_budget` means lower `max_tokens` or prompt size, or add credits. | source: same | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: The Response Healing plugin (`plugins` array, non-streaming, with `json_schema` or `json_object`) repairs syntax faults (missing brackets, trailing commas, markdown fences, surrounding text). It cannot repair output truncated by the token limit and does not enforce the schema. | source: https://openrouter.ai/docs/guides/features/plugins/response-healing.md and https://openrouter.ai/blog/announcements/response-healing-reduce-json-defects-by-80percent/ | publisher: OpenRouter | pub: 2025-12 (blog, page updated 6/24/2026) | accessed: 2026-11-30 | confidence: high | class: pattern
- claim: Vendor-measured valid-JSON rate before and after healing over about a week: Gemini 2.5 Flash 98.97% to 99.65%; Gemini 2.5 Flash Lite 99.64% to 99.89%; DeepSeek Chat v3.1 82.54% to 97.39%; Qwen3 235B 88.02% to 99.98%; Mistral Small 3.2 24B 98.82% to 99.99%; GPT-4o Mini 99.98% to 100.00%. Old models, one source, older than 3 months. | source: https://openrouter.ai/blog/announcements/response-healing-reduce-json-defects-by-80percent/ | publisher: OpenRouter | pub: 2025-12 | accessed: 2026-11-30 | confidence: low (for today's models) | class: performance
- claim: One developer account: model wrapped JSON in markdown fences so `JSON.parse()` failed; keys were missing; posts over 5,000 characters hit an 8-second client timeout (raised to 15 s). Fixes: `response_format: json_object`, response healing, fail-closed parser with key checks, max 2 retries per model on 429/5xx, fallback model. Used JSON mode, not `json_schema`; year inferred. | source: https://dev.to/lovanaut55/openrouter-structured-output-broke-before-translation-quality-did-3-layers-of-defense-for-1cdb | publisher: individual developer (DEV) | pub: 2026-03 | accessed: 2026-11-30 | confidence: low | class: pattern

### Q6. Free models, rate limits, retirement

- claim: `:free` limits: under 10 credits purchased all-time: 20 requests/minute, 50/day; at least 10 credits: 20/minute, 1000/day. A negative balance can cause 402 even on free models. Free-variant limits and availability may differ from paid. | source: https://openrouter.ai/docs/api_reference/limits.md and https://openrouter.ai/docs/guides/routing/model-variants/free.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: OpenRouter says free models "have low rate limits (50 requests per day total) and are usually not suitable for production use". | source: https://openrouter.ai/docs/faq.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: A `:free` model in a `models` fallback array can fall back to a paid model, which is billed. | source: https://openrouter.ai/docs/guides/routing/model-variants/free.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: Today 10 `:free` IDs are listed and 4 declare `structured_outputs` (`baidu/ernie-5.5-flash-preview:free`, `liquid/lfm-3-1.7b:free`, `particle-ai/particle-1:free`, `nvidia/nemotron-3.5-super-vl:free`). `google/gemma-4-31b-it:free` and `gemma-4-26b-a4b-it:free` do not. | source: https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: version
- claim: Comparing an archived list from 2026-05-31 (350 IDs) with today's: 142 IDs (40.6%) are gone, including 123 of 328 non-free and 19 of 22 `:free` IDs. One comparison; some may be renames. | source: https://web.archive.org/web/20260531020150id_/https://openrouter.ai/api/v1/models vs https://openrouter.ai/api/v1/models | publisher: Internet Archive copy of OpenRouter data; own comparison | pub: 2026-05 / 2026-11 | accessed: 2026-11-30 | confidence: medium | class: landscape
- claim: 21 listed models carry an `expiration_date` (field meaning: "Deprecation date for the model endpoint"), among them `google/gemini-2.5-flash` and `-pro` (2026-12-01), `openai/gpt-5`, `-mini`, `-nano` (2026-12-11), `mistralai/mistral-medium-3-5` (2027-01-31). None of the candidates priced above has one. | source: https://openrouter.ai/api/v1/models and https://openrouter.ai/docs/guides/overview/models.md | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: version
- claim: OpenAI's own page confirms shutdown of `gpt-5`, `gpt-5-mini`, `gpt-5-nano` on Dec 11, 2026 (announced Jun 11, 2026); minimum notice is 6 months for generally available models, 3 months for specialised variants, as little as 2 weeks for previews. | source: https://developers.openai.com/api/docs/deprecations | publisher: OpenAI | pub: 2026-06 | accessed: 2026-11-30 | confidence: high | class: policy

## 2. Contradictions

- Structured outputs docs say the model "will respond with a JSON object that strictly follows your schema", while the same page says exact compliance "is not guaranteed on every endpoint". Treat as not guaranteed. (https://openrouter.ai/docs/guides/features/structured-outputs.md)
- Free daily ceiling: the table and FAQ say "at least 10" credits; a footnote on the limits page says the higher ceiling starts one credit below the threshold (the text contains an unfilled template placeholder).
- Healing blog: highlight bullets and table differ slightly (Devstral 99.7% vs 99.6% defect reduction; Qwen3 235B before 87.97% vs 88.02%).
- Price: the model-level price in `/api/v1/models` is not the cheapest endpoint (e.g. deepseek-v4.1-flash-1017 listed 0.15/0.60, endpoints from 0.04/0.25). Actual cost depends on routing.
- EuroEval order depends on setup: GLM-5.3-Flash is 1.26 (val) but 1.53 (zero-shot) in Norwegian, which moves it from near the top to about level with gpt-6-luna.
- Metrics disagree: gpt-6-luna is near the top of the cheap group on Norwegian reading comprehension but below gemma-4-31B-it (a "(val)" row) and the gemini flash-lite preview on Norwegian acceptability.

## 3. Leads

- Run 2-3 candidates on own Bokmål, Nynorsk and English test notes; log `usage` to replace the token assumptions.
- Check data policy of the cheap providers (set B); `data_collection: "deny"` / `zdr` may remove the cheapest endpoints. `mistral-small-2603` has an `eu`-tagged endpoint. OpenRouter EU in-region routing is described as Business/Enterprise only (provider-selection page).
- Re-check EuroEval for `claude-haiku-5.5`, `mistral-large-4-0`, `gemini-3.8-flash`, `qwen3.8-flash`.
- Read OpenRouter's model-fallbacks page before specifying a fallback list.
- NorBench and the NorEval dashboard data files.
- OpenAI structured outputs guide as a second source on refusal/incomplete handling (seen only as search excerpts, not cited).

## 4. Not found

- Any benchmark of flashcard or multiple-choice generation quality in Norwegian.
- NorEval results for current models; NorBench was not examined.
- EuroEval Norwegian rows for claude-haiku-5.5, mistral-large-4, gemini-3.8-flash, qwen3.8-flash, deepseek-v4.1-flash-1017.
- Definition of EuroEval's "Hallucination Rate" beyond the name; date stamp of the English data file.
- A Norwegian tokens-per-word figure.
- Independent, current, per-provider measurements of invalid or truncated JSON rates; latency for this task size; a recommended client timeout.
- A published OpenRouter notice period for model removal.

Budget note: area 1 used about 16 search/fetch tool calls and 6 sources; area 2 about 11 tool calls and 12 content sources (plus the docs index). One endpoint-data call fetched 12 URLs and served both areas, so counted per URL both areas are at or slightly over 20.

## 5. Practical implications for the PRD

All bullets are my judgment, based on the claims referred to.

- Make the model ID (and one fallback) configuration, not code, and show a clear error if the model is gone; check `expiration_date` before delivery. (Q6: 40.6% of IDs gone in six months; GPT-5 shutdown.)
- Require `json_schema` with `strict: true` and `provider.require_parameters: true`, and still validate on the server: item counts, option count, exactly one correct index, non-empty source reference. (Q4: per-endpoint support, enforcement varies.)
- Require handling of: `error` in a 200 body, `finish_reason` `length` / `content_filter` / `error`, `message.refusal`, 402, 429, 502/503, timeout. Bounded retries honoring `Retry-After`; never save partial sets silently. (Q5.)
- Require a generous `max_tokens` (suggest at least 2-3 times expected visible output) and reasoning off or low where the model allows it; check the chosen provider's output cap. Response healing is optional extra, not a replacement for validation. (Q4, Q5.)
- Do not depend on `:free` models for the product. (Q6: limits, few support structured outputs, high churn.)
- Cost is not the main constraint at this scale: set a per-key credit limit and an input cap (e.g. 30 pages), with a target such as under $0.05 per set. (Q3.)
- Choose the model by a short own test from a shortlist, not by price: gemma-4-31b-it, a Gemini flash-lite, deepseek-v4.1-flash and gpt-6-luna as the cheap reference. Include Nynorsk, where candidates differ most. (Q1, Q2.) GLM-5.3-Flash is cheapest and scores well, but has mandatory reasoning with default `max`.
- Require same-language output as an acceptance test (Bokmål, Nynorsk, English); the benchmarks found do not measure it. (Q1, Not found.)
