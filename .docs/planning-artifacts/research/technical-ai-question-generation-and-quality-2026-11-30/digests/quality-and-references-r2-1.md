# Digest: question set C (areas 4 and 5), round 2 (gap closing)

Accessed: 2026-11-30. Budget used: 12 of 12 search/fetch calls. Claim IDs starting with C, A, T refer to the round 1 file `quality-and-references-r1-1.md`.

Reading depth: "abstract" means only the abstract was read (from the ERIC or Europe PMC public API, or the preprint record). No full text of the option-count or error-rate studies was read.

## 1. Findings

### Gap 1. Three or four options

- claim: [R1] Rodriguez 2005 (abstract) synthesises over 80 years of empirical research and concludes that more 3-option items than 4- or 5-option items can be given per testing time, "improving content coverage, without detrimental effects on psychometric quality of test scores". The abstract gives no study counts or effect sizes. | source: https://api.ies.ed.gov/eric/?search=title%3A%22Three+Options+Are+Optimal%22&format=json (ERIC record EJ718250) | publisher: Educational Measurement: Issues and Practice, via ERIC (Michael C. Rodriguez) | pub: 2005 (older foundational) | accessed: 2026-11-30 | confidence: high (conclusion), abstract only | class: pattern
- claim: [R2] 2025 systematic review and network meta-analysis (abstract): 46 studies, 33,437 students, 7,535 items; outcomes were scores, difficulty index (higher = easier), discrimination, response time, reliability and non-functioning distractors (NFDs). 3 options versus 5: higher scores (g = 0.42; 95% CI 0.28, 0.56), easier items (g = 0.27; 0.03, 0.51), shorter completion time (g = -1.78; -2.1, -1.5), fewer NFDs (OR = 0.6; 0.4, 0.8). "Discrimination indices and reliability coefficients did not differ significantly across option formats." Certainty "very low". Single source for the numbers. | source: https://doi.org/10.1186/s12909-025-08026-5 | publisher: BMC Medical Education (Sridharan, Sivaramakrishnan) | pub: 2025-10 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: [R3] Same study, health-science subgroup: 3 and 4 options were both easier than 5; no discrimination differences; 3 options had lower NFD risk than 4 (OR 0.49; 95% CI 0.32, 0.75) and than 5 (OR 0.56; 0.37, 0.84). This NFD result is the only direct 3-versus-4 difference reported in the abstract. Authors: 3 options show comparable quality with efficiency benefits, but interpret with caution and validate locally. | source: https://doi.org/10.1186/s12909-025-08026-5 | publisher: BMC Medical Education | pub: 2025-10 | accessed: 2026-11-30 | confidence: medium | class: performance

Answer (my judgment): the evidence read does not favour 4 options over 3. Three is defensible. Four is a product preference (lower chance of a lucky guess: 25% against 33%, plain arithmetic) that costs one more distractor which may be weak. Both studies concern human-written test items, mostly in formal testing, not AI-written self-study quizzes.

### Gap 4. Second item-writing source (for C1 to C3)

- claim: [R4] A course page summarising mainly Haladyna, Downing & Rodriguez (2002): choices should be independent, homogeneous in content and grammar, roughly equal in length and positively phrased; distractors plausible, based on common student errors and free of clues such as absolutes or grammatical mismatches; "three effective options are adequate", with one correct answer "varied in position"; "None-of-the-above" and "All-of-the-above" "should be used cautiously or avoided". | source: https://cpl.health.unm.edu/AssetListing/Writing-Questions-for-Learning-and-Assessment-2573/Rules-for-Multiple-Choice-Items-Haladyna-et-al-2002-5943 | publisher: University of New Mexico course page (secondary; labelled "Pdf Summary", possibly machine-made, which is my unverified belief) | pub: unknown (summarises a 2002 paper) | accessed: 2026-11-30 | confidence: medium | class: pattern
- claim: [R5] Same summary: items should address important content, avoid trivia, opinion and trick questions, use vocabulary suited to the test-takers and be independent of each other; the main idea belongs in the stem; wording should be positive, and any NOT/EXCEPT should be capitalised and bolded. | source: same as R4 | publisher: University of New Mexico (secondary) | pub: unknown | accessed: 2026-11-30 | confidence: medium | class: pattern

C1 to C3 (NBME) are supported on homogeneity, similar length, plausibility, absolute terms, grammatical cues and trick questions. The primary 2002 paper was not read.

### Gap 2. Norwegian and Scandinavian evidence

- claim: [N1] NorEval's LLM-as-a-judge (meta-llama/Llama-3.3-70B-Instruct) was applied only to NorRewrite-Instruct and NorSummarize-Instruct, both Bokmål only. Its agreement with humans was "moderate" (50% with ties, 66.7% without ties) on "the only available human preference dataset", 48 pairwise comparisons; the language of those comparisons was not stated in the part read. The authors say reliability "requires further empirical validation". Single source. | source: https://arxiv.org/html/2504.07749v2 | publisher: arXiv, Findings of ACL 2025 (NorEval authors) | pub: 2025-06 (v2) | accessed: 2026-11-30 | confidence: medium (first 100,000 of about 191,000 characters, read through a model summary) | class: performance
- claim: [N2] Same paper: models "generally perform better on BM compared to NN"; on NorCommonsenseQA, pretrained-model scores ranged 41.2 to 61 in Bokmål and 32.6 to 51.6 in Nynorsk (ranges, not paired gaps). Single source; open models of that period, answering tasks, not question generation. | source: same as N1 | publisher: NorEval authors | pub: 2025-06 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: [N3] Same paper: instruction-tuned models often switched to English, Swedish or Danish in its generation outputs. | source: same as N1 | publisher: NorEval authors | pub: 2025-06 | accessed: 2026-11-30 | confidence: medium (verify wording in the paper) | class: performance

### Gap 3. More recent error evidence (replaces A7 to A9)

- claim: [E1] 100 oral and maxillofacial surgery MCQs generated by GPT-4.0, rated by two experts: 87% "high quality", 6% needing replacement (interdisciplinary ambiguity, flawed distractors, duplication), 7% needing minor revision. Single source; recent paper but old model. | source: https://doi.org/10.1111/eje.70217 | publisher: European Journal of Dental Education (Wu et al.), abstract via Europe PMC | pub: 2026-06 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: [E2] Same study: with 43 defective GPT-made MCQs as input, GPT-4.0's detection and revision "proved limited", good only at spotting duplicates and weak on erroneous answers and disciplinary overlap. | source: same as E1 | publisher: European Journal of Dental Education | pub: 2026-06 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: [E3] ChatGPT-5 and DeepSeek-V3 each made 100 prosthodontic MCQs from a textbook; quality was rated acceptable, but both produced flawed items ("ambiguous stems, trivial or multi-keyed options, limited discrimination, and occasional factual errors"), some needing substantial revision or exclusion. The abstract gives no error rate. Not peer reviewed. | source: https://doi.org/10.21203/rs.3.rs-9434404/v1 | publisher: Research Square preprint (Jiang et al.), abstract via Europe PMC | pub: 2026-05 | accessed: 2026-11-30 | confidence: medium | class: performance
- claim: [E4] Eight models (including Claude 3.5 Sonnet, o1 Mini, GPT-4) writing medical-ethics MCQs, four expert raters: overall rating scores from 76.79% to 86.28% (ratings, not error rates); weaknesses included incorrect answer selection, best answer not available and off-topic questions. Older models. | source: https://doi.org/10.1186/s12909-026-08781-z | publisher: BMC Medical Education (Obeid et al.), abstract via Europe PMC | pub: 2026-02 | accessed: 2026-11-30 | confidence: medium | class: performance

A9 can be dropped (old model). A8 is replaced by E1, E3 and E4 (flawed items persist). A7's comparison with human writers is not replaced: none of E1 to E4 reports it in the abstract, so do not use it.

## 2. Contradictions

- Option count: NBME describes four distractors as typical [C4]; R1 to R4 support three as adequate. NBME's statement describes a format and reports no comparison. Evidence certainty in R2 is very low.
- 3 options are not identical to 5: items are easier and scores higher [R2], although discrimination and reliability do not differ.
- Self-checking: an LLM review step raised valid-question rates [A4, A5] and an LLM judge agreed well with experts [T4]; GPT-4.0 was weak at finding wrong answers in defective items [E2]. Different models, domains and languages. Treat the benefit as unproven for this use.
- Negative stems: NBME says avoid [C3]; the 2002 summary allows them if NOT/EXCEPT is emphasised [R5].
- E1 reports GPT-4.0 outperforming the newer GPT-4o, so newer should not be assumed better for item writing. Abstract only.

## 3. Leads

- Full text of the 2025 meta-analysis (open access, PMC12532923) for the overall 3-versus-4 comparisons.
- Primary Haladyna et al. 2002: https://doi.org/10.1207/s15324818ame1503_5
- Rest of NorEval, including the language-switching and judge sections: https://arxiv.org/html/2504.07749v2
- Full text of E4 (open access, PMC12977604) for counts of wrong keys per model.

## 4. Not found

- Any study of AI-generated questions or flashcards in Norwegian (Bokmål or Nynorsk). One web search found only benchmarks and datasets.
- Any validation of an LLM judge on Norwegian study questions. The closest is N1 (other tasks, 48 comparisons).
- Closely related Scandinavian evidence: an arXiv API query (Norwegian/Danish/Swedish/Scandinavian/Nordic with question generation, LLM judge or flashcards) returned three records, none usable: a 2022 non-neural Swedish question generator, a clinical-note benchmark with Danish data, and an unrelated paper.
- An error rate for models current in late 2026 writing questions from supplied text. Round 1 answer-position [A1] and quoting [Q1] results are the most current, and cover only those aspects.
- Any new evidence on AI flashcard error rates.

## 5. Practical implications for the PRD (changes to round 1)

All bullets are my judgment, built on the claims cited.

1. Require one correct answer and a fixed option count. Three is supported by the evidence and needs fewer distractors; choose four only for lower guessing odds. [R1-R4, C4]
2. Ban both "all of the above" and "none of the above", and negative stems; require homogeneous, similar-length, plausible options; vary the correct position in code. [R4, R5, C1-C3, A1-A3]
3. Expect some flawed items from any model: label output as AI-generated, let students delete or edit items, and do not promise correctness or require a zero-error rate. No published rate here is a sound acceptance threshold. [E1, E3, E4]
4. Do not rely on model self-review to catch wrong answers; keep it optional until tested on the project's own notes. [E2, A4, T4]
5. Add an automated output-language check (including against Danish, Swedish and English), and test Bokmål and Nynorsk notes separately; do not assume Nynorsk quality matches Bokmål. [N2, N3]
6. Make manual review by someone who reads Norwegian the quality gate; an LLM judge may only assist. [N1, T5]
