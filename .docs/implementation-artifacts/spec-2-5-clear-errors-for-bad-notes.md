---
title: 'Story 2.5: Clear errors for bad notes'
type: 'feature'
created: '2026-12-15'
status: 'in-review'
route: 'dispatch'
context:
  - '{project-root}/.docs/implementation-artifacts/epic-2-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story 2.4 answers every PDF read problem with `invalid_input`. Story 2.5 in `.docs/planning-artifacts/epics.md` (acceptance criteria are the source of truth) gives each case its own code and text.

**Approach:** New codes `not_pdf`, `pdf_encrypted`, `pdf_damaged`, `pdf_no_text`, `no_file` (backend `ErrorCode`, frontend `errors.ts`). `notes/pdf.py` checks in the AD-14 order. Optional form field `source` lets the server answer `no_file`. `expected.json` keeps only `code`.

## Boundaries & Constraints

**Always:**
- Delegated decisions: `no_file` is backend-backed by an optional `source` form field because the multipart form has no tab marker; a zero-page PDF is `pdf_damaged`; the browser keeps its own no-file check (no request).
- No new dependency; no OpenRouter key use.

**Never:** return a path, trace or technical text; save a row when a check fails.

</frozen-after-approval>

## Tasks & Acceptance

- [x] backend codes, read order, `no_file`, tests (one per FR-9 case, problem files, check order)
- [x] frontend texts and routing of errors, Vitest per code
- [x] e2e: every problem file with axe and screenshots at 360/1280 px
- [x] docs: AD-14, manual test row, sample-notes expected.json

**Acceptance Criteria:** as in the epics file, Story 2.5.

## Spec Change Log

- 2026-12-15: `source` form field and zero-page rule added (see AD-14).
