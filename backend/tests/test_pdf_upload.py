"""Story 2.4: upload a PDF (FR-5, FR-7, FR-11, FR-13, NFR-4, NFR-6, NFR-11, AD-4, AD-14)."""

import json

import pytest
from sqlalchemy import Engine, func, select
from sqlalchemy.orm import sessionmaker

from app.core.errors import _code_for_http_status
from app.modules.generation.checker import check
from app.modules.generation.quotes import find_quote
from app.modules.generation.service import make_items, seed_for
from app.modules.generation.types import CandidateItem
from app.modules.notes import pdf
from app.modules.notes.models import NotePage
from app.modules.notes.service import PageText, check_pdf
from app.modules.study_sets.models import StudySet
from tests.conftest import REPO_ROOT

SAMPLES = REPO_ROOT / "sample-notes"
PROBLEMS = SAMPLES / "problems"
SAMPLE_PDFS = ["nb-kort.pdf", "notat-nb.pdf", "notat-nn.pdf", "notat-en.pdf", "nb-30-sider.pdf"]
MAX_BYTES = 10_485_760


def sample(name: str) -> bytes:
    return (SAMPLES / name).read_bytes()


def upload(client, data: bytes, filename: str = "notat.pdf", name: str = "", headers=None):
    return client.post(
        "/api/study-sets",
        data={"name": name, "lang": "nb"},
        files={"file": (filename, data, "application/pdf")},
        headers=headers or {},
    )


def row_counts(engine: Engine) -> tuple[int, int]:
    with sessionmaker(bind=engine)() as db:
        return (
            db.scalar(select(func.count()).select_from(StudySet)) or 0,
            db.scalar(select(func.count()).select_from(NotePage)) or 0,
        )


def padded(size: int) -> bytes:
    """A readable PDF of exactly `size` bytes (blank lines after the end marker)."""
    base = sample("nb-kort.pdf")
    return base + b"\n" * (size - len(base))


def test_fr5_page_numbers_start_at_1_for_the_first_page_of_the_file() -> None:
    pages = pdf.read_pages(sample("nb-kort.pdf"))
    assert [page.page_no for page in pages] == [1, 2]
    assert pages[0].text.startswith("Biologi: planter")


@pytest.mark.parametrize("name", SAMPLE_PDFS)
def test_fr11_every_quote_is_found_on_the_page_it_names(name: str) -> None:
    checked = check_pdf("", name, sample(name))
    result = make_items(checked.pages, "nb", seed_for(checked.pages))
    assert result.items
    by_page = {page.page_no: page.text for page in checked.pages}
    for item in result.items:
        assert item.page_no in by_page
        assert find_quote(item.quote, by_page[item.page_no], ignore_spaces=True) is not None


def test_fr5_header_footer_and_page_number_lines_are_removed() -> None:
    pages = pdf.read_pages(sample("notat-nb.pdf"))  # 3 pages: the title repeats on all of them
    for page in pages:
        assert "Fornybar energi i Norge" not in page.text
        assert "Side " not in page.text
    # With fewer than 3 pages a repeated line stays, but a page number line never does.
    short = pdf.read_pages(sample("nb-kort.pdf"))
    assert all("Side " not in page.text for page in short)
    assert "Biologi: planter" in short[0].text and "Biologi: planter" in short[1].text


def test_fr5_strip_repeated_lines_rules() -> None:
    pages = [
        "Kurs 101\nForste side.\n3",
        "Kurs 101\nSide 2 av 14\nAndre side.",
        "Kurs 101 \n- 3 -\nTredje side.\nPage 3 of 14",
        "Annen tittel\nFjerde side.",
    ]
    out = pdf.strip_repeated_lines(pages)
    assert out[:3] == ["Forste side.", "Andre side.", "Tredje side."]
    # «Annen tittel» is on one page of four only, so it stays.
    assert out[3] == "Annen tittel\nFjerde side."
    # Under 3 pages nothing repeated is removed.
    assert pdf.strip_repeated_lines(["Kurs 101\na", "Kurs 101\nb"]) == [
        "Kurs 101\na",
        "Kurs 101\nb",
    ]
    # A line that is not only a number stays.
    assert pdf.strip_repeated_lines(["I 1911 bygde de det", "x", "y"])[0] == "I 1911 bygde de det"


def test_fr5_split_words_are_joined_across_a_line_break() -> None:
    pages = pdf.read_pages(sample("notat-nb.pdf"))
    assert all("-\n" not in page.text for page in pages)


def test_fr11_a_quote_across_two_pages_removes_the_item() -> None:
    pages = [
        PageText(page_no=1, text="Alt om vannkraft og magasiner starter her og"),
        PageText(page_no=2, text="fortsetter med turbiner og generatorer i kraftverket."),
    ]
    spanning = CandidateItem(
        question="Hva fortsetter med _____?",
        options=["turbiner", "vindmoller", "solceller"],
        correct_index=0,
        quote="starter her og fortsetter med turbiner",
        page_no=None,
    )
    assert check([spanning], pages, "seed") == []
    inside = CandidateItem(
        **{**spanning.__dict__, "quote": "fortsetter med turbiner og generatorer"}
    )
    kept = check([inside], pages, "seed")
    assert [item.page_no for item in kept] == [2]


def test_fr11_pdf_quotes_are_found_when_extraction_changed_the_spaces() -> None:
    page = "Vannkraftverkene utnytter høyde forskjellen mellom fjell vann og dalbunn."
    quote = "høydeforskjellen mellom fjellvann og dalbunn"
    assert find_quote(quote, page) is None
    assert (
        find_quote(quote, page, ignore_spaces=True)
        == "høyde forskjellen mellom fjell vann og dalbunn"
    )
    candidate = CandidateItem(
        question="Hva utnytter kraftverkene?",
        options=["høydeforskjellen", "vinden", "sollyset"],
        correct_index=0,
        quote=quote,
        page_no=None,
    )
    assert check([candidate], [PageText(page_no=None, text=page)], "s") == []
    assert len(check([candidate], [PageText(page_no=3, text=page)], "s")) == 1


def test_fr7_exactly_10_485_760_bytes_is_accepted_and_one_more_is_refused(
    two_students, engine
) -> None:
    client = two_students.a.client
    assert upload(client, padded(MAX_BYTES)).status_code == 202
    before = row_counts(engine)
    response = upload(client, padded(MAX_BYTES + 1))
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"
    assert response.json()["error"]["field"] == "file"
    assert row_counts(engine) == before


def test_fr7_30_pages_are_accepted_and_31_refused_with_the_count(two_students, engine) -> None:
    client = two_students.a.client
    assert upload(client, sample("nb-30-sider.pdf")).status_code == 202
    before = row_counts(engine)
    response = upload(client, (PROBLEMS / "for-mange-sider.pdf").read_bytes())
    assert response.status_code == 422
    assert response.json()["error"] == {
        "code": "too_many_pages",
        "field": "file",
        "params": {"n": 31},
    }
    assert row_counts(engine) == before


def test_fr7_an_empty_name_becomes_the_file_name_cut_to_80_characters(two_students) -> None:
    client = two_students.a.client
    response = upload(client, sample("nb-kort.pdf"), filename="Forelesning 1 - celler.pdf")
    detail = client.get(f"/api/study-sets/{response.json()['id']}").json()
    assert detail["name"] == "Forelesning 1 - celler"
    response = upload(client, sample("nb-kort.pdf"), filename="å" * 100 + ".pdf")
    assert client.get(f"/api/study-sets/{response.json()['id']}").json()["name"] == "å" * 80
    response = upload(client, sample("nb-kort.pdf"), filename="x.pdf", name="Eget navn")
    assert client.get(f"/api/study-sets/{response.json()['id']}").json()["name"] == "Eget navn"


def test_fr5_fr11_a_pdf_set_stores_one_row_per_page_and_items_name_their_page(
    two_students, engine
) -> None:
    client = two_students.a.client
    response = upload(client, sample("notat-en.pdf"))
    detail = client.get(f"/api/study-sets/{response.json()['id']}").json()
    assert {item["page_no"] for item in detail["items"]} <= {1, 2, 3}
    assert len({item["page_no"] for item in detail["items"]}) > 1
    with sessionmaker(bind=engine)() as db:
        numbers = sorted(db.scalars(select(NotePage.page_no)))
    assert numbers == [1, 2, 3]


def test_fr13_the_short_sample_pdf_gives_one_to_nine_items(two_students) -> None:
    client = two_students.a.client
    response = upload(client, sample("nb-kort.pdf"))
    detail = client.get(f"/api/study-sets/{response.json()['id']}").json()
    assert 1 <= detail["item_count"] <= 9
    assert detail["cause"] == "no_key"


def test_nfr4_nfr11_every_problem_file_is_refused_and_saves_nothing(two_students, engine) -> None:
    expected = json.loads((PROBLEMS / "expected.json").read_text(encoding="utf-8"))
    files = [name for name in expected if not name.startswith("_")]
    assert sorted(files) == sorted(
        path.name for path in PROBLEMS.iterdir() if path.name != "expected.json"
    )
    client = two_students.a.client
    for name in files:
        rule = expected[name]
        data = (PROBLEMS / name).read_bytes()
        if rule["kind"] == "pdf":
            response = upload(client, data, filename=name)
        else:
            response = client.post("/api/study-sets", data={"text": data.decode("utf-8")})
        assert response.status_code == rule["status"], name
        assert response.json()["error"]["code"] == rule["code"], name
    assert row_counts(engine) == (0, 0)


def test_nfr11_the_same_key_and_file_make_one_set(two_students, engine) -> None:
    client = two_students.a.client
    headers = {"Idempotency-Key": "pdf-key-1"}
    first = upload(client, sample("nb-kort.pdf"), headers=headers)
    second = upload(client, sample("nb-kort.pdf"), headers=headers)
    assert first.json()["id"] == second.json()["id"]
    assert row_counts(engine)[0] == 1
    # A replayed key still checks the file that was sent.
    bad = upload(client, (PROBLEMS / "skannet.pdf").read_bytes(), headers=headers)
    assert bad.status_code == 422


def test_nfr11_a_text_and_a_file_together_use_the_file(two_students) -> None:
    client = two_students.a.client
    response = client.post(
        "/api/study-sets",
        data={"text": "Ignorert tekst."},
        files={"file": ("a.pdf", sample("nb-kort.pdf"), "application/pdf")},
    )
    assert response.status_code == 202
    detail = client.get(f"/api/study-sets/{response.json()['id']}").json()
    assert detail["items"][0]["page_no"] in (1, 2)


def test_nfr11_an_empty_file_field_is_treated_as_no_file(two_students) -> None:
    # Browsers send an empty file part when no file was chosen; the text is used.
    client = two_students.a.client
    response = client.post(
        "/api/study-sets",
        data={"text": ""},
        files={"file": ("", b"", "application/octet-stream")},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "text_empty"


def test_ad14_http_413_has_its_own_error_code() -> None:
    assert _code_for_http_status(413).value == "file_too_large"


def test_nfr7_a_request_far_over_the_limit_is_refused_before_it_is_read(two_students) -> None:
    client = two_students.a.client
    response = client.post(
        "/api/study-sets",
        content=b"x",
        headers={"Content-Type": "multipart/form-data; boundary=XX", "Content-Length": "20000000"},
    )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


def test_nfr11_a_control_character_in_the_file_name_never_gives_a_server_error(
    two_students,
) -> None:
    client = two_students.a.client
    response = upload(client, sample("nb-kort.pdf"), filename="a\x00b\n.pdf")
    assert response.status_code == 202
    assert "\x00" not in client.get(f"/api/study-sets/{response.json()['id']}").json()["name"]
    assert pdf.file_name_to_set_name("a\x00b\n.pdf") == "ab"


def test_nfr11_a_very_long_pasted_text_gives_text_too_long(two_students) -> None:
    response = two_students.a.client.post("/api/study-sets", data={"text": "ord " * 400_000})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "text_too_long"


def test_fr5_years_and_numbers_inside_the_text_are_not_page_numbers() -> None:
    page = "Kapittel\nFørste linje.\n2024\n42\nSiste linje i teksten.\nSluttord her.\n7"
    out = pdf.strip_repeated_lines([page, "Annet.", "Tredje."])[0]
    assert "2024" in out and "42" in out
    assert not out.endswith("7")


def test_fr5_body_lines_that_repeat_are_not_headers() -> None:
    body = "Oppsummering av dagen\nEn.\nTo.\nTre.\nFire."
    # The repeated line is in the middle of the pages, so it stays.
    pages = [f"Topp {i}\nA.\n{body}\nB.\nBunn {i}" for i in range(3)]
    out = pdf.strip_repeated_lines(pages)
    assert all("Oppsummering av dagen" in page for page in out)
    assert all("Topp" not in page and "Bunn" not in page for page in out)


def test_fr11_the_space_ignoring_fallback_needs_three_words_and_word_boundaries() -> None:
    assert find_quote("ate", "a te", ignore_spaces=True) is None
    assert find_quote("hei der", "hei d er", ignore_spaces=True) is None  # two words only
    page = "Det var en gang en ban ane som vokste."
    assert find_quote("gang enbananesom", page, ignore_spaces=True) is None  # starts mid-word


def test_fr9_each_pdf_read_problem_has_its_own_code_and_saves_nothing(two_students, engine) -> None:
    client = two_students.a.client
    cases = {
        "not_pdf": b"This is plain text, not a PDF.",
        "pdf_damaged": (PROBLEMS / "skadet.pdf").read_bytes(),
        "pdf_encrypted": (PROBLEMS / "passord.pdf").read_bytes(),
        "pdf_no_text": (PROBLEMS / "skannet.pdf").read_bytes(),
    }
    for code, data in cases.items():
        response = upload(client, data)
        assert response.status_code == 422, code
        error = response.json()["error"]
        assert (error["code"], error["field"]) == (code, "file")
    assert row_counts(engine) == (0, 0)


def test_fr9_no_file_on_the_pdf_tab_gives_no_file_and_the_text_tab_still_gives_text_empty(
    two_students, engine
) -> None:
    client = two_students.a.client
    response = client.post("/api/study-sets", data={"source": "pdf", "text": ""})
    assert response.status_code == 422
    assert response.json()["error"] == {"code": "no_file", "field": "file", "params": None}
    response = client.post("/api/study-sets", data={"source": "text", "text": ""})
    assert response.json()["error"]["code"] == "text_empty"
    assert row_counts(engine) == (0, 0)


def test_fr9_a_pdf_that_opens_with_an_empty_password_is_read_normally() -> None:
    import io

    from pypdf import PdfReader, PdfWriter

    writer = PdfWriter(clone_from=io.BytesIO(sample("nb-kort.pdf")))
    writer.encrypt(user_password="", owner_password="eier")
    buffer = io.BytesIO()
    writer.write(buffer)
    assert pdf.read_pages(buffer.getvalue())
    assert PdfReader(io.BytesIO(buffer.getvalue())).is_encrypted


def test_fr9_ad14_the_checks_run_in_order_and_only_the_first_failure_is_returned(
    two_students, engine
) -> None:
    client = two_students.a.client
    too_long = "n" * 81
    # name length beats everything after it
    response = client.post(
        "/api/study-sets",
        data={"name": too_long, "source": "pdf"},
    )
    assert response.json()["error"]["code"] == "name_too_long"
    # a chosen file is needed before any text rule: the PDF tab with text but no file is no_file
    response = client.post("/api/study-sets", data={"source": "pdf", "text": "x"})
    assert response.json()["error"]["code"] == "no_file"
    # size beats the PDF type (an oversized non-PDF is file_too_large)
    response = upload(client, b"x" * (MAX_BYTES + 1))
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"
    # PDF type beats encryption (an encrypted-looking file without the magic is not_pdf)
    assert (
        upload(client, b"x" + (PROBLEMS / "passord.pdf").read_bytes()).json()["error"]["code"]
        == "not_pdf"
    )
    # page count beats text content (31 pages is refused before the text is read)
    assert (
        upload(client, (PROBLEMS / "for-mange-sider.pdf").read_bytes()).json()["error"]["code"]
        == "too_many_pages"
    )
    assert row_counts(engine) == (0, 0)
