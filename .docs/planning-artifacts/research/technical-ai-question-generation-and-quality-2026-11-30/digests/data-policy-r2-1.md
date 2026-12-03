# Digest: data policy and privacy (set B), round 2

Accessed 2026-11-30. Budget used: 10 of 10 search/fetch calls. Follows four leads from round 1 (`data-policy-r1-1.md`, cited here as r1 [x.y]). Not legal advice.

Verification notes:
- Pages read: OpenRouter privacy policy, Mistral privacy policy (both checked against downloaded page text), Microsoft Learn Azure page (page text returned), Google Cloud page (through the WebFetch summariser).
- Claims marked "search summary only" come from a search result; the page itself was not read.
- The Norwegian data protection act page on Lovdata returned only tables of contents, so no article text was retrieved.

## 1. Findings

### Q1. Does OpenRouter's DPA cover a private, non-commercial user?

**Verdict: not settled by the public text. Do not rely on it.**

- claim: [R1.1] The DPA "forms a part of the Terms of Service" between OpenRouter and "the individual or entity that accepts or otherwise agrees to the Agreement". A text search found no wording that excludes private or non-commercial users ("consumer" appears only in a CCPA-related definition). | source: https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high (wording) | class: policy
- claim: [R1.2] Terms §10.2 first addresses those who "represent an organization ... or use the Service for commercial, for-profit purposes" ("please read" the DPA), then says without condition: "The DPA is incorporated by reference into, and made a part of, these Terms." Both readings are possible. | source: https://openrouter.ai/terms | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 (round 1) | confidence: high (wording), low (interpretation) | class: policy
- claim: [R1.3] The privacy policy, under "Enterprise and API Users", says: "If you have a Data Processing Agreement with us, the terms of that agreement and our separate agreements with Model Providers govern how your data is handled by each Model Provider, including any restrictions on model training." The "if" implies that not every user has one; it does not say who does. | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high (wording), medium (implication) | class: policy

#### Privacy policy: subprocessors, retention, deletion, transfers

- claim: [R1.4] "Any text or data you input into the Service (“Inputs”) that include personal data will also be collected by us." | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.5] No fixed retention period: data is kept "for as long as is reasonably necessary to comply with our business and legal obligations and to meet regulatory and compliance requirements". | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.6] Files uploaded and stored through a Files API are "retained by us until you delete them or close your account", with legal, security and compliance exceptions. | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.7] Account deletion is requested by email and confirmed; then "all associated personal data is deleted", unless needed for regulatory, compliance, legal or business reasons. | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.8] "OpenRouter does not use your Inputs or Outputs for model training." Model Providers may, "depending on their own terms", retain and use them; OpenRouter says it contractually requires providers to comply with data protection law. | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.9] OpenRouter disassociates Inputs from the user ID for analytics and assigns topic categories, "may re-identify your user ID with any stored Inputs" for debugging, and may "with your consent" disclose de-identified Inputs to corporate partners. | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.10] The privacy policy gives no subprocessor list. It describes service providers generally and names Google Analytics and PostHog for site analytics. The DPA places the subprocessor list at trust.openrouter.ai (not read). | source: https://openrouter.ai/privacy ; https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R1.11] Data may be transferred to servers in the US or elsewhere outside the EEA, relying on adequacy decisions (GDPR art. 45) and standard contractual clauses (art. 46). Users must be 18 or older. | source: https://openrouter.ai/privacy | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high | class: policy

### Q2. Is OpenRouter, Inc. on the EU-US Data Privacy Framework list?

**Verdict: unconfirmed. No evidence that it is listed; the list itself was not queried.**

- claim: [R2.1] A search restricted to dataprivacyframework.gov returned no OpenRouter entry. The official list is at https://dataprivacyframework.gov/list and is searched by organisation name. This does not show that OpenRouter is absent. | source: https://dataprivacyframework.gov/list (search summary only) | publisher: US Department of Commerce DPF programme | pub: unknown | accessed: 2026-11-30 | confidence: low | class: regulatory
- claim: [R2.2] Neither the privacy policy nor the DPA mentions the "Data Privacy Framework" or "DPF". The privacy policy refers to adequacy decisions only in general; the DPA documents standard contractual clauses (r1 [3.4]). | source: https://openrouter.ai/privacy ; https://openrouter.ai/data-processing-agreement | publisher: OpenRouter | pub: 2026-08 | accessed: 2026-11-30 | confidence: high (text search) | class: policy

### Q3. AI guidance and the household exemption

- claim: [R3.1] Datatilsynet's overview says data protection rules apply when AI is developed with personal data or used to analyse or decide about individuals; the summary adds generated content that is personal data. | source: https://www.datatilsynet.no/personvern-pa-ulike-omrader/kunstig-intelligens-og-personvern/ (search summary only) | publisher: Datatilsynet | pub: unknown | accessed: 2026-11-30 | confidence: low | class: regulatory
- claim: [R3.2] Datatilsynet's consumer guide on generative AI advises comparing services, turning off training on your data, deleting conversation logs and avoiding sensitive documents. | source: https://www.datatilsynet.no/personvern-pa-ulike-omrader/kunstig-intelligens-og-personvern/personvern-og-generativ-ki-slik-beskytter-du-deg-selv-og-andre/ (search summary only) | publisher: Datatilsynet | pub: unknown | accessed: 2026-11-30 | confidence: low | class: regulatory
- claim: [R3.3] A Datatilsynet sandbox report on Microsoft 365 Copilot at NTNU is summarised as saying a data protection impact assessment is generally required when generative AI processes personal data. It concerns an organisation's deployment. | source: https://www.datatilsynet.no/contentassets/dfac8d8cd50c4ceb991efc21cacec1b9/20241125-sluttrapport-copilot.pdf (search summary only) | publisher: Datatilsynet | pub: 2024-11 | accessed: 2026-11-30 | confidence: low | class: regulatory
- claim: [R3.4] The University of Bergen is summarised as saying that student theses may process personal data and must then follow research ethics, data protection rules and the university's routines. This concerns theses, not course projects. | source: https://www4.uib.no/forskning/forskningsetikk/saerlig-om-studentoppgaver (search summary only) | publisher: University of Bergen | pub: unknown | accessed: 2026-11-30 | confidence: low | class: policy

**Household exemption: not established.** No retrieved source says whether it covers a student course project. Unverified belief (not retrieved this run): GDPR art. 2(2)(c) exempts only purely personal or household activity. Do not base a requirement on the exemption applying.

### Q4. What the providers' own pages say

**Overall: each page shows how retention and training work for that provider's direct customers. None confirms the arrangement OpenRouter has with it, so OpenRouter's ZDR flags still have no independent confirmation.**

Azure (hosts OpenAI models):
- claim: [R4.1] For models sold by Azure, prompts and completions are "NOT available to OpenAI or other providers", not used by them to improve models, and "NOT used to train any generative AI foundation models without your permission or instruction". | source: https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy | publisher: Microsoft | pub: 2026-11 (change log 17 November 2026) | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R4.2] By default, abuse monitoring applies: when indicators are detected, samples of prompts and completions may be reviewed. Automated review does not store them; data for human review is stored in the resource's geography. Customers approved for "modified abuse monitoring" have no such storage or human review. | source: https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy | publisher: Microsoft | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R4.3] For models made available on or after 2026-11-01, modified abuse monitoring "will no longer be available, beginning on a future date to be announced", with at least 30 days' notice. OpenRouter listed `openai/gpt-6-luna` on 2026-09-22 (listing date from its models feed, a proxy for availability). | source: https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy ; https://openrouter.ai/api/v1/models | publisher: Microsoft; OpenRouter | pub: 2026-11 | accessed: 2026-11-30 | confidence: high (Microsoft statement) | class: policy
- claim: [R4.4] "Global" deployments may process in any geography; a "DataZone" deployment in an EU member state processes within EU member states. | source: https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/openai/data-privacy | publisher: Microsoft | pub: 2026-11 | accessed: 2026-11-30 | confidence: high | class: policy

Google (Vertex):
- claim: [R4.5] "Google won't use your data to train or fine-tune any AI/ML models without your prior permission or instruction." | source: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/vertex-ai-zero-data-retention | publisher: Google Cloud | pub: unknown | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R4.6] Supported Gemini models cache data by default, deleted no later than 24 hours after writing (in memory; the summary also reports an encrypted at-rest "durable" cache with the same limit). | source: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/vertex-ai-zero-data-retention | publisher: Google Cloud | pub: unknown | accessed: 2026-11-30 | confidence: medium | class: policy
- claim: [R4.7] Prompt logging for abuse monitoring applies to customers under the Google Cloud Platform Terms of Service, with exceptions on request; no retention period for Google's own models was returned. Requests to the global endpoint can be served from any region. | source: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/vertex-ai-zero-data-retention | publisher: Google Cloud | pub: unknown | accessed: 2026-11-30 | confidence: medium | class: policy

Mistral:
- claim: [R4.8] API inputs and outputs are kept "for the period necessary to generate the Output and then for thirty (30) rolling days to monitor abuse (unless zero data retention is activated)", except for specific APIs (for example Agents and Fine-Tuning keep data longer). | source: https://legal.mistral.ai/terms/privacy-policy | publisher: Mistral AI | pub: 2026-09 | accessed: 2026-11-30 | confidence: high | class: policy
- claim: [R4.9] Inputs and outputs are listed as training data for Mistral's models, "subject to your opt-out", on the basis of legitimate interest; users can object through account controls. Plan-specific exceptions were not checked. | source: https://legal.mistral.ai/terms/privacy-policy | publisher: Mistral AI | pub: 2026-09 | accessed: 2026-11-30 | confidence: high (wording), medium (which plans) | class: policy
- claim: [R4.10] ZDR is available for pay-as-you-go stateless API calls, by request with discretionary approval; it is separate from the training opt-out; hosting is in the EEA by default. | source: https://help.mistral.ai/en/articles/347612-can-i-activate-zero-data-retention-zdr ; https://docs.mistral.ai/admin/monitor-comply/zero-data-retention (search summary only) | publisher: Mistral AI | pub: unknown | accessed: 2026-11-30 | confidence: low | class: policy

## 2. Contradictions

- DPA scope remains open: DPA wording is broad [R1.1], Terms §10.2 is mixed [R1.2], the privacy policy implies some users have no DPA [R1.3], and an unread help-centre snippet says enterprise only (r1, section 2).
- OpenRouter says it collects Inputs and refers to "stored Inputs" [R1.4, R1.9], while its docs say prompts are not stored without opt-in (r1 [1.1]). These can both be true (collected for processing, not kept), but the policy gives no retention period [R1.5].
- Azure: OpenRouter's feed marks Azure endpoints as ZDR without Safety Retention (r1 [2.11], [2.12]), while Microsoft's default allows storing flagged data for human review [R4.2]. They agree only if OpenRouter has modified abuse monitoring or a similar arrangement; not verified.
- Mistral: direct default is 30 days' retention and training unless opted out [R4.8, R4.9], while OpenRouter lists Mistral ZDR endpoints. Again depends on an arrangement not verified.
- Google: consistent in direction. OpenRouter classes Google's ZDR endpoints as Safety Retention (r1 [2.12]) and Google describes abuse-monitoring logging [R4.7].

## 3. Leads

- Search https://dataprivacyframework.gov/list by hand for "OpenRouter" (a few minutes in a browser).
- Ask OpenRouter in writing whether the DPA applies to a personal, non-commercial account.
- Read the subprocessor list at trust.openrouter.ai.
- Read GDPR art. 2(2)(c) and recital 18 in an official text, and Datatilsynet's two AI pages [R3.1, R3.2].
- Ask the course or institution how personal data in course projects should be handled.

## 4. Not found

- A clear statement that the DPA does or does not cover a private, non-commercial user.
- Any DPF listing or certification statement for OpenRouter.
- Primary text on the household exemption, or guidance applying it to student course projects.
- EDPB guidance on AI services or models (the search surfaced none; no EDPB document was read).
- Provider confirmation of OpenRouter-specific ZDR or no-training arrangements.
- A retention period at OpenRouter for text Inputs or account data.

## 5. Practical implications for the PRD (all are my judgment, based on the claims cited)

1. Keep round 1's scope limit: own or synthetic notes only. Do not rely on a DPA, DPF coverage or the household exemption for other people's data. [R1.1-R1.3, R2.1, R2.2, R3]
2. Privacy notice: say OpenRouter (US company) and a model provider receive the note text, that OpenRouter states no fixed retention period, and do not promise deletion at the provider. [R1.4, R1.5, R1.11]
3. Send extracted text only; never store notes through OpenRouter's Files API. [R1.6]
4. Keep `zdr: true` and `data_collection: "deny"` mandatory: at least one provider's direct defaults allow retention and training. [R4.8, R4.9]
5. Word guarantees as "we request providers that OpenRouter lists as zero data retention", not "your data is never stored or used". [R4 overall, R1.9]
6. If a model must be named: Azure-hosted OpenAI and Mistral have non-Safety-Retention ZDR listings; Google's involve Safety Retention. Keep the model configurable, since Azure has announced a change for newer models. [R4.2, R4.3, R4.7]
7. Tell users not to upload sensitive documents. [R3.2, r1 [3.6]]
8. Before opening the site to others, close the open points by hand: DPF list, DPA question to OpenRouter, and the institution's rules. [Section 3]
