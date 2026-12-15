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

Sample PDFs (Story 2.4), made from the notes above with `make_sample_pdfs.py` (run it from
`backend/`: `uv run python ../sample-notes/make_sample_pdfs.py`; the output does not change between
runs). Each has a header and a «Side N av M» footer, and some words are split with a hyphen at the
end of a line, so the extraction rules can be tested:

- `notat-nb.pdf`, `notat-nn.pdf`, `notat-en.pdf`: the three notes as 3-page PDFs
- `nb-kort.pdf`: a short two-page PDF in Bokmål that gives fewer than 10 items (8)
- `nb-30-sider.pdf`: exactly 30 pages, for the time check (NFR-10)

Problem files in `problems/` (scanned, password-protected, damaged, empty, not a PDF, 31 pages,
too short). `problems/expected.json` holds the error code each must give; `test_pdf_upload.py`
runs them all. The 11 MB file is made inside the test, not stored. Never put real lecture slides
or anyone else's material here.
