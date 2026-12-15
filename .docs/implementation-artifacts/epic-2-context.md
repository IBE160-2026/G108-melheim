# Epic 2 Context: Turn notes into a study set (test mode)

<!-- Compiled from epics.md, the architecture spine (AD-3..AD-10, AD-13, AD-14) and EXPERIENCE.md. Edit freely. -->

## Goal

A student pastes or uploads notes and gets a named study set with checked items (question, three options, one correct, a quote from the notes), made without AI. They see it on home, open it and delete it. The README test user starts with a ready-made set. The shared checker sits behind the generator port so AI mode can plug in later; sample notes (NFR-4) are created here.

## Stories

2.1 Paste text and get a study set in test mode (synchronous, simple generator, minimal check) · 2.2 Test-mode rules and the shared checker (readiness M1) · 2.3 Make the set in the background (status making/ready, idempotency key, `/lager/{id}`) · 2.4 Upload a PDF (pypdf) · 2.5 Clear errors for bad notes · 2.6 Study sets on home, and deleting · 2.7 Test user with a ready-made set.

## Constraints and decisions

- Slices: `notes` (note_pages, input checks), `generation` (Generator port, TestModeGenerator, later checker; writes no rows), `study_sets` (study_sets, items; calls notes and generation only via their `service.py`). Frontend views in `src/modules/notes/` and `src/modules/study_sets/`. Arrows: study_sets -> notes, generation; generation -> notes.
- Every owned repo function takes `owner_id`; someone else's set gives `404 not_found` (AD-10). Use the `two_students` fixture.
- `cause` is the closed enum `ai|no_key|ai_refused|timeout|no_usable_items|sample` (AD-9); labels live only in `src/components/ui/generation-label/labels.ts`.
- `seed = sha256(NFC text)`; options saved in generator order until Story 2.2 adds the checker shuffle (AD-7).
- Words = whitespace-separated tokens; characters = code points after trimming. Limits: 15 000 words, name 80 characters, empty name -> first five words cut to 80.
- Error codes new in 2.1: `text_empty`, `text_too_long` (params.n), `name_too_long`, `no_items`; each needs a text in `src/lib/errors.ts` (AD-14). Frontend shows the two-line messages plus «Ingenting er lagret.».
- Pages: `/legg-til` and `/studiesett/*` go in `PROTECTED_PAGES`. Mode from `GET /api/mode`.
- Test mode makes no network call, even when a key is set, until Story 4.1.
- UI: Norwegian Bokmål, «KI» not «AI». Notice component is shared in `src/components/ui/`. Each UI story adds e2e + axe + screenshots at 360 and 1280 px.
- Sets saved before Story 2.2 are dev data (`docker compose down -v`).

## Cross-story dependencies

2.1 -> 2.2 (replaces generator rules, adds checker) -> 2.3 (async, `status`, `idempotency_key`, `cause` nullable) -> 2.4 (PDF pages) -> 2.5 -> 2.6 (home list, delete) -> 2.7 (seed set, cause `sample`). Epic 3 builds practice on the set page.
