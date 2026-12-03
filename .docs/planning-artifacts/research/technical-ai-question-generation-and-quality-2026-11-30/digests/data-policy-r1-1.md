# Digest: data policy and privacy (set B, area 3), round 1

Accessed 2026-11-30. Budget used: 20 of 20 search/fetch calls, 12 of 12 sources read. Not legal advice.

Verification notes:
- Terms, DPA and Lovdata wording was checked against the downloaded page text. Quotes from the other pages came through the WebFetch summariser.
- The last part of the provider-selection page (about 32,000 characters) was not read.
- Every OpenRouter claim comes from one publisher (OpenRouter). No independent second source was found for any compatibility claim or count.

## 1. Findings

### Q1. What OpenRouter stores, and when prompts can be used

- claim: [1.1] "OpenRouter does not store your prompts or responses, unless you opt in" to private input/output logging or to letting OpenRouter use the data. Request metadata (token counts, latency) is always stored. | source: https://openrouter.ai/docs/guides/privacy/data-collection.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [1.2] Both opt-ins are off by default. Logging is set in Observability settings. "Allow OpenRouter to use your prompt and completion data to improve the product" is set in Privacy settings and gives a 1% discount. | source: https://openrouter.ai/docs/guides/privacy/data-collection.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [1.3] Terms §6.2: opting into "prompt logging" grants a "worldwide, perpetual, irrevocable" licence, including to "license or sell your User Content in anonymized form". | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [1.4] Even without opt-in, OpenRouter samples a small number of prompts for categorisation, stored anonymously. Terms §6.5 grants a perpetual, irrevocable licence to use Inputs "in anonymized form, solely for tracking and sharing user metrics", and says "Unless explicitly opted in to prompt logging, we do not store your Inputs after categorizing them". | source: https://openrouter.ai/terms (and https://openrouter.ai/docs/guides/privacy/data-collection.md) | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [1.5] Terms §6.1: "Some Models may store or train on your Inputs for improving their own large language models"; "Where possible, OpenRouter has opted out of model training"; OpenRouter says it is not liable for errors in Model Terms. §5.1 makes the user "solely responsible for reviewing the Model Terms". | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [1.6] Exceptions to non-retention: content flagged as potential CSAM may be kept for human review and reporting. The ZDR page announced screening of all requests, including ZDR traffic, as a planned update dated 2026-10-27. | source: https://openrouter.ai/docs/guides/features/zdr.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: medium | class: policy
- claim: [1.7] Terms §6.3(b): some features, "such as batch or other large-volume request processing", require OpenRouter to temporarily store User Content. | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy

### Q2. Provider differences, settings, and effect on cheap and free models

- claim: [2.1] "Each AI provider on OpenRouter has its own data handling policies". Account settings control routing to providers that may train, with "separate settings for paid and free models"; opted-out accounts are not routed to training providers. | source: https://openrouter.ai/docs/guides/privacy/provider-logging.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.2] Request field `provider.data_collection` defaults to `"allow"`; `"deny"` means "use only providers which do not collect user data". | source: https://openrouter.ai/docs/guides/routing/provider-selection.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.3] `provider.zdr: true` routes only to ZDR endpoints. It combines with account and guardrail settings as "OR", so it can enforce ZDR but not turn it off. Account-level ZDR has separate toggles per model group. | source: https://openrouter.ai/docs/guides/features/zdr.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.4] "ZDR" still allows in-memory prompt caching, and "Safety Retention" endpoints (storage to detect abuse, not training) count as ZDR-eligible. Self-serve accounts allow them by default; a "ZDR only" setting excludes them. | source: https://openrouter.ai/docs/guides/features/zdr.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.5] ZDR does not cover plugins or tools you enable (for example web search); they may be run by third parties with their own policies. File parsing is not specifically mentioned. | source: https://openrouter.ai/docs/guides/features/zdr.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.6] `allow_fallbacks` defaults to `true`; `require_parameters` defaults to `false` (providers may then ignore unsupported parameters); `only` and `ignore` restrict providers by slug. | source: https://openrouter.ai/docs/guides/routing/provider-selection.md | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.7] Live snapshot, my count: of 320 paid text-output models (excluding `:batch`, `~` aliases and `openrouter/` routers), 237 (74%) have at least one ZDR endpoint; 221 (69%) have one without Safety Retention. | source: https://openrouter.ai/api/v1/endpoints/zdr + https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium (one publisher) | class: landscape
- claim: [2.8] My threshold "low cost" = listed price at most $0.50 input and $2.00 output per million tokens. Of 145 such paid models advertising `structured_outputs`, 109 (75%) have a ZDR endpoint that is also within the threshold and advertises `structured_outputs`; 107 without Safety Retention. So ZDR narrows the choice but leaves many options. | source: https://openrouter.ai/api/v1/endpoints/zdr + https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium (one publisher; says nothing about quality) | class: landscape
- claim: [2.9] None of the 10 `:free` text models in the snapshot had a ZDR endpoint, and none of the 94 `:batch` variants did. My inference: with ZDR enforced, these cannot be used. | source: https://openrouter.ai/api/v1/endpoints/zdr + https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: landscape
- claim: [2.10] Some cheap or free models state data use in their description: `liquid/lfm-3-1.7b:free`: "Prompts and outputs may be retained and used..." (truncated in the feed); `upstage/solar-pro-4-contributor`: "offered at a lower rate in exchange for allowing Upstage to use interaction data to improve its..." (truncated). | source: https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [2.11] Examples of ZDR endpoints with `structured_outputs`, USD per million input/output: `openai/gpt-5-nano` (azure) 0.05/0.40; `openai/gpt-6-luna` (azure) 0.10/0.50; `mistralai/mistral-small-2603` (`mistral/zdr`) 0.15/0.60, (`mistral/eu`) 0.165/0.66; `google/gemma-4-31b-it` several providers, for example coreweave 0.10/0.34. | source: https://openrouter.ai/api/v1/endpoints/zdr | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: pricing
- claim: [2.12] `google/gemini-3.1-flash-lite` and `google/gemini-3.5-flash-lite` have only Safety Retention ZDR endpoints (all 54 such endpoints in the list are Google's). `google/gemini-2.5-flash-lite` and `qwen/qwen3.5-flash-02-23` had no ZDR endpoint. | source: https://openrouter.ai/api/v1/endpoints/zdr | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: landscape
- claim: [2.13] ZDR can raise the price for some models: `meta-llama/llama-3.1-8b-instruct` is listed at 0.05/0.08, but its only ZDR endpoint with `structured_outputs` costs 0.22/0.22. Many others have ZDR endpoints at or below list price. | source: https://openrouter.ai/api/v1/endpoints/zdr + https://openrouter.ai/api/v1/models | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: pricing

### Q3. Processing location, EU processing, DPA

- claim: [3.1] DPA Schedule 2: "Google Cloud Platform hosting in US regions; data at rest is region-restricted." | source: https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [3.2] EU in-region routing (`https://eu.openrouter.ai`) is for Business and Enterprise plans; prompts and completions are then processed in the region. | source: https://openrouter.ai/docs/guides/routing/provider-selection.md (also https://openrouter.ai/docs/guides/privacy/provider-logging.md) | publisher: OpenRouter | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [3.3] DPA Exhibit A (EU-only processing) applies only where the customer has elected it through an Order Form or other written agreement. It covers API payloads only (processed in EU/EEA, EU model providers, no training without written instruction), not account or billing data. | source: https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [3.4] The DPA makes the customer controller and OpenRouter processor, and incorporates Standard Contractual Clauses Module 2 (Irish law) for EEA transfers. A text search of the page found no mention of the Data Privacy Framework. | source: https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [3.5] Terms §10.2 points to the DPA "If you are part of and represent an organization ... or use the Service for commercial, for-profit purposes", and says the DPA is incorporated into the Terms. A private, non-commercial user is not mentioned. | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high (wording); low (what it means for a student) | class: policy
- claim: [3.6] The DPA does not oblige OpenRouter to process "Sensitive Data" (includes health, financial, employment, political, religious data) unless agreed; no special categories are intended. | source: https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [3.7] Only 22 of 952 ZDR endpoints carried an EU-region tag; among cheap ones with `structured_outputs`, all tagged `/eu` were Mistral models. My judgment: an `/eu` provider tag does not make the whole path EU, since OpenRouter's standard hosting is in the US [3.1]. | source: https://openrouter.ai/api/v1/endpoints/zdr | publisher: OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: medium | class: landscape
- claim: [3.8] Terms §2: "You must be at least 18 years of age to use the Service." | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy

### Q4. Regulators: transfers outside the EEA

- claim: [4.1] "All overføring av personopplysninger ut av EØS krever et særskilt grunnlag for å være lovlig." Transfers to countries with an adequacy decision need no separate transfer basis; otherwise bases such as standard clauses, possibly with extra measures. | source: https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/overforing-av-personopplysninger-ut-av-eos/ | publisher: Datatilsynet | pub: 2026-01 | accessed: 2026-11-30 | confidence: high | class: regulatory
- claim: [4.2] Both controller and processor must comply with GDPR chapter V, and the controller must make sure the processor meets its duties and gets documented instructions. | source: https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/overforing-av-personopplysninger-ut-av-eos/ | publisher: Datatilsynet | pub: 2026-01 | accessed: 2026-11-30 | confidence: high | class: regulatory
- claim: [4.3] Per the EDPB criteria Datatilsynet cites, data collected directly from people in the EEA on their own initiative is not a transfer. My judgment: this does not cover a Norwegian website forwarding notes (with other people's data) to a US service. | source: https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/overforing-av-personopplysninger-ut-av-eos/ | publisher: Datatilsynet | pub: 2026-01 | accessed: 2026-11-30 | confidence: medium | class: regulatory
- claim: [4.4] "Adekvansbeslutningen for USA gjelder imidlertid fortsatt." It covers US businesses on the Data Privacy Framework list. | source: https://www.datatilsynet.no/aktuelt/aktuelle-nyheter-2025/informasjon-om-overforinger-til-usa/ | publisher: Datatilsynet | pub: 2026-07 (updated; first 2025-02) | accessed: 2026-11-30 | confidence: high as of 2026-07-01 | class: regulatory
- claim: [4.5] Datatilsynet flags risk: the US oversight board PCLOB lacks a quorum, and a US Supreme Court ruling of 2026-06-29 (Trump v Slaughter) raises questions about FTC independence. Advice: have a contingency plan; if adequacy is revoked there will most likely be no transition period. | source: https://www.datatilsynet.no/aktuelt/aktuelle-nyheter-2025/informasjon-om-overforinger-til-usa/ | publisher: Datatilsynet | pub: 2026-07 | accessed: 2026-11-30 | confidence: high | class: regulatory

### Q5. Copyright (åndsverkloven)

- claim: [5.1] § 3 gives the author the exclusive right to make "varig eller midlertidig eksemplar av åndsverket, uavhengig av på hvilken måte og i hvilken form dette skjer", and to make it available to the public. | source: https://lovdata.no/dokument/NL/lov/2018-06-15-40 | publisher: Lovdata | pub: 2025-01 (last amendment in metadata) | accessed: 2026-11-30 | confidence: high | class: regulatory
- claim: [5.2] § 26: "Når det ikke skjer i ervervsøyemed eller på grunnlag av et verk som er gjengitt i strid med denne loven, kan enkelte eksemplar av et offentliggjort verk fremstilles til privat bruk. Slike eksemplar må ikke brukes i annet øyemed." No right to make digital copies of databases or computer programs. | source: https://lovdata.no/dokument/NL/lov/2018-06-15-40 | publisher: Lovdata | pub: 2025-01 | accessed: 2026-11-30 | confidence: high | class: regulatory
- claim: [5.3] § 29 allows quotation from a published work "i samsvar med god skikk og i den utstrekning formålet betinger". | source: https://lovdata.no/dokument/NL/lov/2018-06-15-40 | publisher: Lovdata | pub: 2025-01 | accessed: 2026-11-30 | confidence: high | class: regulatory
- claim: [5.4] The retrieved act text contains no occurrence of "datautvinning" or "kunstig intelligens". | source: https://lovdata.no/dokument/NL/lov/2018-06-15-40 | publisher: Lovdata | pub: 2025-01 | accessed: 2026-11-30 | confidence: medium (text search of one retrieval) | class: regulatory
- claim: [5.5] University of Oslo guidance warns that giving an AI tool access to a paywalled article may breach copyright ("Du risikerer derfor å bryte opphavsrettsbestemmelsene om du ikke er forsiktig"), since others may get access or the content may be built into the tool. It does not mention lecture slides or textbooks. This is institutional guidance, not law. | source: https://www.uio.no/tjenester/ki/juridiskeforinger.html | publisher: University of Oslo | pub: 2026-01 | accessed: 2026-11-30 | confidence: medium | class: policy
- claim: [5.6] OpenRouter Terms §6.6: the user warrants having the "necessary licenses, rights, consents, and permissions" for Inputs and that they do not "invade the right of privacy"; the user is "solely responsible". | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy

My judgment on Q5: whether a student may upload lecture slides or textbook excerpts is unsettled in what was retrieved. § 26 is the nearest exception, but it is limited to published works, a few copies and private use. Whether slides shared only with a class are "offentliggjort", and whether sending a copy to an AI service stays "private use", was not established. § 43 (teaching) concerns performance and transmission in teaching and does not obviously cover this.

### Q6. Smallest sensible requirement set

No source gave a ready-made minimum set for student projects. The proposal is in section 5 and is my judgment.

## 2. Contradictions

- DPA scope: the DPA text covers the "individual or entity that accepts" the Agreement, while Terms §10.2 points only organisations and commercial users to it [3.5]. A search snippet of OpenRouter's help centre says the DPA is only for enterprise accounts (https://openrouter.zendesk.com/hc/en-us/articles/47828437697051, HTTP 403, not read; low confidence). The Terms are the binding, readable text; treat DPA coverage for a student as unconfirmed.
- Sale of data: the docs say OpenRouter "has never sold or licensed prompt data", while Terms §6.2 reserves that right for anonymised content from opted-in users. Practice versus right; keep the opt-in off.
- "Zero data retention" includes Safety Retention endpoints that may store prompts [2.4], and CSAM exceptions [1.6].
- Lovdata shows "Sist endret LOV-2024-12-13-76 fra 01.01.2025" in the metadata but "Sist endret 04.11.2026" under "Kort om loven". Possibly an editorial summary date (my guess); unresolved.

## 3. Leads

- Is OpenRouter, Inc. (and the chosen model provider) on the Data Privacy Framework list?
- OpenRouter privacy policy (not read): subprocessors, retention of account data, deletion.
- Provider-by-provider retention and training table (not returned by the fetch) for the chosen provider.
- With a key: test that the chosen model still routes with `zdr: true`, `data_collection: "deny"` and `json_schema` together.
- Status of any court challenge to the adequacy decision (Latombe appeal); not retrieved.
- EDPB opinion on AI models and Datatilsynet's AI guidance; GDPR household exemption.
- NOU 2026:14 appendix (search snippet only) mentions copyright, text and data mining and student exam answers.
- Åndsverkloven definition of "offentliggjort"; any pending amendment on text and data mining.
- Whether the course or institution has rules on external AI services.

## 4. Not found

- Regulator guidance (Datatilsynet or EDPB) specifically on sending user-uploaded text to an AI service. [4.1]-[4.5] are general transfer rules.
- Any source deciding whether uploading lecture slides or textbook excerpts to an AI service is lawful in Norway.
- How many models remain under `data_collection: "deny"` alone (the public ZDR list answers only for ZDR).
- Whether OpenRouter's PDF/file parsing is covered by ZDR.
- A way for a free or personal account to get EU processing.
- The help-centre article on DPA eligibility (403).

## 5. Practical implications for the PRD (all are my judgment, based on the claims cited)

1. Every AI request sends `provider: { zdr: true, data_collection: "deny", require_parameters: true }`, from the server. The account has training off for paid and free, both logging/product-improvement opt-ins off, and ZDR on. Re-test that routing still works. [1.2, 1.3, 2.1-2.3, 2.6]
2. Use a paid model with at least one (preferably two) ZDR endpoints supporting structured output; no `:free`, `:batch` or "contributor" models for user notes. Check the ZDR list when picking the model, decide whether Safety Retention is acceptable, and show a clear error if no endpoint matches (no silent relaxing). [2.4, 2.7-2.13]
3. Before first upload, a short privacy notice: notes go to OpenRouter (US hosting) and a model provider, possibly outside the EEA; what is stored, for how long, how to delete; flagged content and anonymised categorisation exceptions. Do not promise "EU processing" or "nothing is ever stored". [1.4, 1.6, 3.1-3.3, 4.1]
4. Tell users not to upload sensitive personal data or personal data about others, and require a confirmation. [3.6, 4.1, 4.2, 5.6]
5. State the scope: a course project tested with the student's own or synthetic notes. Opening it to real users requires first resolving the transfer basis and processor agreement (DPA coverage, DPF listing). [3.4, 3.5, 4.1-4.5]
6. Minimise: extract PDF text on the website's own server (no OpenRouter plugins), send only the note text needed with no names, emails or user IDs added, keep note text and prompts out of application logs, and let users delete a document with its generated material. [2.5, 4.2]
7. Copyright: user confirms the right to upload; uploads and generated material stay private to that user (no sharing or publishing); reference quotes stay short. This lowers risk but does not make an upload lawful. [5.1-5.6]
8. Keep model and provider configurable so they can be swapped if policies or the transfer basis change; the OpenRouter account holder must be 18 or older. [3.8, 4.5]
