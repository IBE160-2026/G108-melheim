# Reconciliation: `.memlog.md` against `prd.md` and `addendum.md`

Checked on 2026-12-11 against commit `c507900`. The working tree matches that commit for this folder. This was a read-only check, so no PRD file was changed. "L10" means line 10 of `.memlog.md`.

Status: **OK** means the line landed, or was set aside for a stated reason (superseded, or audit only). **GAP** means a decision or assumption that is neither captured nor clearly superseded. **CONFLICT** means that prd.md or addendum.md does not fit a later memlog decision, or that two captured decisions clash.

Result: every line is accounted for. The first draft (`9c9c6c1`, §9) had 26 `[ASSUMPTION]` tags. They map to L19 (1), L20 (13) and L21 (12), and none is left. The check found two conflicts (C1, C2) and two gaps (G1, G2). They are explained after the section on the pasted note.

## Memlog lines

| Memlog line (short gist) | Where it landed | Status |
|---|---|---|
| L6 (event) PRD run started. Inputs: brief, brief addendum, research R1/R2 with P1–P11, brainstorm B1 | prd §0 (input links); addendum §4 (input mapping) | OK (audit) |
| L6 `technology.md` not read, because it describes another project (open issue) | Not a PRD matter. Tracked as open in `.logs/steffen-melheim/issues.md` (items of 2026-11-28 and 2026-11-30) | OK (set aside, tracked) |
| L7 (assumption) Website for PC and mobile browser, per the brief | prd §1, §6.1, NFR-8 | OK |
| L7 Difficulty capped at easy-medium | Not in prd.md or addendum.md. Indirect only: §6.2 says some features were "too much for one semester". brief.md does not state the cap either | GAP (G1) |
| L7 Stakes: graded course project, judged by the examiner guide | prd §0 (examiner guide as input), §2.1, UJ-3; NFR-1, NFR-9 and NFR-11 cite examiner criteria | OK |
| L8 (decision) Fast path, with a coaching pass afterwards | Process only. The coaching pass took place (L18–L21) | OK (audit, done) |
| L9 (decision) Stakes: graded IBE160 project that runs from the README without an AI key | prd §1 (principle 2), §2.1, UJ-3, NFR-1, NFR-2 | OK |
| L9 … easy-medium difficulty | Same as L7 | GAP (G1) |
| L10 (decision) The AI service is OpenRouter | Glossary "AI mode", §4.4, FR-8, FR-16 | OK |
| L10 Key in `.env`, never committed; `.env.example` shows `OPENROUTER_API_KEY=din-nøkkel-her` | NFR-2 bullets 1–2; FR-16 last bullet; addendum §4. Together with UJ-3 and NFR-2 bullet 3, this example value causes C1 | CONFLICT (C1) |
| L10 The README explains how to create a free key, so the examiner can do it | Superseded by L19 and L22: FR-16 bullet 4. Addendum §4 marks the change | OK (superseded) |
| L11 (decision) No key gives test mode | FR-19, NFR-2 bullet 3, glossary "Test mode", §4.4 | OK (see C1) |
| L11 A failed AI call falls back to test mode, so the site always runs | FR-18, prd §1 (principle 2), §4.4, UJ-4, NFR-10 bullet 3 | OK |
| L11 Replaces brainstorm Must 1 (show an error, never switch) | Addendum §2.1, §1.3 intro, §4 row "Brainstorm Must 1" | OK |
| L11 Not silent: the generation label names the reason | FR-18 bullet 4, FR-14, glossary "Generation label", addendum §2.1. But FR-14 has one fallback text for every cause, and it is wrong for most causes | CONFLICT (C2) |
| L12 (decision) Tests never call OpenRouter. A fake AI provider lets the test command run without a key or network | NFR-3, FR-17 bullet 3, FR-20, NFR-1 bullet 2, UJ-3, addendum §4 | OK |
| L13 (assumption) The default model is free. This clashes with research P3, so it became OQ-1 | Superseded by L19. Option A and the P3 facts are kept as "not chosen" in addendum §2.12. Addendum §1.1 says free models are not used | OK (superseded) |
| L14 (event) Web research skipped | The addendum's header points to the brief's addendum for competitors | OK (audit) |
| L15 Three options per quiz question (P5) | FR-10 bullet 1, glossary "Quiz question", addendum §2.2. Confirmed in L20 | OK |
| L15 One item is both a flashcard and a quiz question | §4.3 intro, glossary "Item", addendum §2.3. Confirmed in L20 | OK |
| L15 At most 15 items per study set | FR-10, glossary "Study set", §6.1, SM-C3. Confirmed in L20 | OK |
| L15 Nynorsk is tested, but only best effort in AI mode | FR-12 bullet 2, NFR-4, UJ-3. Confirmed in L20 | OK |
| L15 No deleting single items; a whole study set can be deleted | §6.2, FR-29, addendum §2.4. Confirmed in L21 | OK |
| L15 The test user gets a sample study set made by test mode | FR-3, UJ-3, addendum §2.11. Confirmed in L20 | OK |
| L15 800 words of running text give 10 items (to be checked) | FR-13, OQ-5. Confirmed in L20 | OK |
| L16 Username instead of email | FR-1, NFR-6, addendum §2.5. Confirmed in L20 | OK |
| L16 Store the extracted text, not the PDF | FR-5 bullet 2, NFR-6, addendum §2.6. Confirmed in L20 | OK |
| L16 Paste text instead of uploading a .txt file | FR-6, §6.2, addendum §2.7 and §3. Confirmed in L21 | OK |
| L16 PDF limit of 30 pages and 10 MB; paste limit of 15,000 words | FR-5, FR-6, NFR-7. Confirmed in L20 and L21 | OK |
| L16 XP is added when the quiz is completed | FR-25 bullet 1, addendum §2.8 and §3. Confirmed in L21 | OK |
| L16 An unfinished quiz or flashcard round saves nothing | FR-22 bullet 3, FR-23 bullet 4, UJ-2 edge case, addendum §2.8. It never had its own tag, so L21 confirmed it only through FR-25 | OK (implicit) |
| L16 90-second AI budget, including one retry | FR-18 bullets 1–2, NFR-10. Confirmed in L20 | OK |
| L16 1 to 9 valid AI items are kept without fallback | FR-18 bullet 3, FR-13. Confirmed in L20 | OK |
| L16 Interface in Norwegian Bokmål | NFR-12, addendum §2.10. Confirmed in L21 | OK |
| L16 No account deletion in v1 | §6.2. Confirmed in L21 | OK |
| L17 (event) Draft written: FR-1–29, NFR-1–12, UJ-1–4, OQ-1–5 and 26 assumptions | The counts hold in the current prd.md. The 26 tags and the §9 index were removed in `c507900` | OK (audit) |
| L18 (event) Coaching resumed on 2026-12-11. Plan: OQ-1, the assumptions and the UJs, then Finalize | Coaching is done. Finalize is still open (`status: draft`, and the issues.md item of 2026-12-07) | OK (audit, pending) |
| L19 (decision) OQ-1 is option B: a low-cost paid model with a zero-retention endpoint is the default | FR-16 bullet 2, §8 OQ-1 "Decided", OQ-2, addendum §1.1 and §2.12 | OK |
| L19 Research P3 settings (`zdr: true`, `data_collection: "deny"`) are kept in full | NFR-6 last bullet, FR-8 (AI-mode notice), addendum §1.1 | OK |
| L19 A key with no credit falls back, so the examiner sees test mode unless they add credit | FR-18 bullet 1, FR-16 bullet 4, addendum §1.1 (402) and §2.12 B | OK |
| L19 Replaces the free-model assumption and the AI's recommendation of option A | The free-model text is gone from FR-16, FR-8, NFR-6 and OQ-2. But addendum §2.12 does not say who decided, when, or that the AI had recommended A. Row 2.1 does name who decided and when | GAP (G2) |
| L20 (decision) Round 1: Steffen kept 13 assumptions (FR-18 90 s; FR-18 1–9 items; FR-12 Nynorsk; FR-11 40 words; §4.3 shared items; FR-10 three options and max 15; FR-10 fixed option order; FR-13 800 words; FR-1 username; FR-2 30 days; FR-3 sample set; FR-5 30 pages and 10 MB; FR-5 PDF not stored) | All 13 are in prd.md at the sections named, with the tags removed | OK |
| L21 (decision) Round 2 delegated to the AI, which kept 12 (FR-6 15,000 words; FR-21 Next after the back is shown; FR-25 XP at completion; FR-29 keeps XP and streak; NFR-10; NFR-12; §6.2 no account deletion; §6.2 no single-item deletion; SM-2 classmate; SM-3 80%; SM-6 optional; UJ-1–4 with a note on their source) | All 12 are in prd.md with the tags removed. The note on where the journeys come from is the §2.3 intro, and SM-2 now says "A classmate" | OK |
| L22 (change) The README explains creating a key and adding credit; without credit the site uses test mode | FR-16 bullet 4, NFR-1 bullet 1, NFR-2 bullet 4, addendum §1.1 | OK |
| L22 Supersedes the "free key" part of the pasted note | Addendum §4 row, marked "changed" | OK |
| L22 UJ-4's cause changes from a used-up free quota to a key without credit | UJ-4 first sentence, §4.4 intro, FR-18 bullet 1, addendum §2.1. The label text in UJ-4 was not updated to match | OK (see C2) |
| L23 (decision) The README shows at least one screenshot of a study set made in AI mode | FR-16 bullet 5, addendum §2.12 B. NFR-1's list of README contents does not name it (minor) | OK |

## Steffen's pasted note (2026-12-06)

| Note point | Where it landed | Status |
|---|---|---|
| The key goes in `.env`, which is not committed. The README shows a `.env.example` with `OPENROUTER_API_KEY=din-nøkkel-her` | NFR-2 bullets 1–2; FR-16 last bullet; NFR-7; UJ-3 (copy step); addendum §4 | CONFLICT (C1) |
| The README explains how to create a free OpenRouter key, so the examiner can do it | Changed by OQ-1 (B): FR-16 bullet 4 (create a key, add credit, test mode without credit), FR-16 bullet 5 (AI-mode screenshot), NFR-1 bullet 1, NFR-2 bullet 4 (credit limit), addendum §1.1, §2.12 and §4 | OK (superseded and documented) |
| Risk: a free model is down, the quota is used up, or the free list changes. So fall back to the brainstorm's rules when the AI call fails or the key is missing, and the site always runs | prd §1 (principle 2), §4.4, FR-18 (AI fails), FR-19 and NFR-2 bullet 3 (key missing), addendum §1.3 (brainstorm rules) and §2.1. The free-model risks are recorded in addendum §2.12 A, and model IDs that disappear are covered in addendum §1.1 | OK (see C2 for the label) |
| Tests never call OpenRouter. A mock lets `npm test` or `pytest` run without a key, which helps criterion 3 | NFR-3, FR-17 bullet 3, FR-20, NFR-1 bullet 2, UJ-3. The test tool is left to the architecture step, because the stack is not chosen yet | OK |

Notes:

- The goal of the free key, that the examiner can try AI mode on their own, is now met only with credit. The AI-mode screenshot (FR-16 bullet 5) is the agreed way to show AI mode without credit. This is a documented trade-off, not a gap.
- Addendum §4 maps "fallback when the AI fails" only to FR-18. The "key missing" half of the note landed in FR-19 and NFR-2, and the row could name them.
- NFR-3 does not cite examiner criterion 3, although NFR-1, NFR-9 and NFR-11 cite their criteria. This is cosmetic.

## Flagged rows in detail

### C1. The example key in `.env.example` turns AI mode on (L10 and L11)

- NFR-2 bullet 1 puts `OPENROUTER_API_KEY=din-nøkkel-her` in `.env.example`, and UJ-3 has the examiner copy `.env.example` to `.env`.
- The PRD picks the mode by whether a key "is set" (glossary "AI mode", §4.4, FR-16). Only "an empty or missing key" gives test mode (NFR-2 bullet 3).
- A reader who follows the README therefore gets AI mode with a dummy key. The add-notes page shows the AI-mode privacy notice (FR-8), and the notes text is sent to OpenRouter. The call fails with an auth error (401), FR-18 tries once more, and the study set gets the fallback label.
- That breaks FR-19 ("no network calls") and NFR-1 bullet 2 ("work in test mode without network access"), and it is not what UJ-3 describes.
- Fix (pick one): leave the key empty in `.env.example` and show the `din-nøkkel-her` format in a comment or in the README, or say in NFR-2 that the example value counts as no key. Either way, 401 could be added to the list of failures in addendum §1.1.

### C2. The fallback label does not name the real reason (L11 and L22)

- L11 says that the label names the reason. L22 changed the cause in UJ-4 to a key without credit.
- FR-14 has one fallback text for every cause: "Made without AI: the AI service did not answer." UJ-4 uses it right after "OpenRouter answers with an error".
- With no credit, OpenRouter does answer, with error 402 (addendum §1.1). The text is also wrong when no item passes the checker (FR-18 bullet 1), and when no zero-retention endpoint is available (NFR-6).
- FR-16 bullet 4 now tells readers about the no-credit case, so it is the fallback an examiner with a new key is most likely to see.
- Fix: in FR-14, give one reason per cause (for example: no credit; no answer in time or a service error; the AI answer could not be used), or one text that is true for all causes. UJ-4 then uses the no-credit text. The exact Norwegian wording stays with the UX step.

### G1. The easy-medium difficulty cap is not stated (L7 and L9)

- L7 and L9 record easy-medium difficulty as a stake, but prd.md and addendum.md never say it. §6.2 only says that friends and duels were "too much for one semester".
- brief.md does not say it either. It is in the brief's `.memlog.md` (2026-11-30) and in the lecturer's feedback.
- The architecture and epics steps work from the PRD, so one line in §0 or §6 would carry the cap forward.

### G2. Not recorded: who decided OQ-1, and that the AI's advice was overruled (L19)

- L19: Steffen chose option B on 2026-12-11, against the AI's recommendation of option A.
- Addendum §2.12 explains the three options and why B was chosen. It does not say who decided, when, or that the AI recommended A. Row 2.1 does name Steffen and the date.
- This is a clear case of the group overruling an AI suggestion, which examiner criterion 1 looks for. Right now it is recorded only in `.memlog.md`, and no session log covers 2026-12-11 yet.
- The same pattern applies to section 2 of the addendum. Rows 2.4, 2.7, 2.8 and 2.10 were kept by the AI under delegation (L21). Rows 2.2, 2.3, 2.5, 2.6, 2.9 and 2.11 were confirmed by Steffen (L20). The table does not show which is which.

## Outside the PRD (for the session log)

- Three items in `.logs/steffen-melheim/issues.md` are still open, but L19–L21 settle them:
  - "beslutte i PRD: tre eller fire svaralternativer …" (2026-11-30)
  - "beslutte i PRD: hvor mye tekst som kreves …" (2026-12-03)
  - "beslutte OQ-1 i PRD-en …" (2026-12-07)

  The item "fullføre PRD-en … (`status: final`)" stays open until Finalize.
- L18–L23 (2026-12-11) have no session log yet. The newest PRD log is `995-2026-12-07-00-02-53-prd-ai-study-buddy.md`. L21 holds Steffen's prompt word for word, and the session log should quote it.
