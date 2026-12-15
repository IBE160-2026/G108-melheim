# Sample notes

Made-up or own lecture notes used by the seed and the tests (NFR-4). Docker
Compose mounts this folder read-only into the backend at `/sample-notes`.

Files (made up for this project, about 900 to 1 150 words each):

- `notat-nb.txt` Bokmål, renewable energy in Norway
- `notat-nn.txt` Nynorsk, fishing and aquaculture in Norway
- `notat-en.txt` English, a short history of the internet

`backend/tests/test_sample_notes.py` runs test mode over each file: at least 10 items must pass
the checker (FR-13), and the output must equal the saved expected output in
`backend/tests/golden/` (NFR-4). The golden files are read once by a person with the sheet in
`.docs/testing/test-mode-golden-review.md`. After a deliberate rule change, rewrite them with
`UPDATE_GOLDEN=1` and read the changed items again.

The sample PDFs and the problem files (scanned, password-protected, damaged, too short) are
added in Story 2.4. Never put real lecture slides or anyone else's material here.
