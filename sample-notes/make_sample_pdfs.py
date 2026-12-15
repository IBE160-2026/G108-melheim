"""Writes the sample PDFs and the problem files (NFR-4). Run from the repository root:

    cd backend && uv run python ../sample-notes/make_sample_pdfs.py

The texts are the made-up sample notes in this folder, set in a plain PDF with a header,
a footer with the page number and some words split with a hyphen at the end of a line, so
the extraction rules can be tested. Only the standard library and pypdf are used. The output
is deterministic, so running it again changes no bytes.
"""

import io
from pathlib import Path

from pypdf import PdfReader, PdfWriter

HERE = Path(__file__).parent
PROBLEMS = HERE / "problems"

WIDTH, HEIGHT = 595, 842  # A4 in points
MARGIN_X = 56
LINE_CHARS = 84


def wrap(paragraph: str, width: int = LINE_CHARS, split_words: bool = True) -> list[str]:
    """Wrap a paragraph; a long word near the end of a line is split with a hyphen."""
    lines: list[str] = []
    current = ""
    for word in paragraph.split():
        room = width - len(current) - (1 if current else 0)
        if len(word) <= room:
            current = f"{current} {word}".strip()
            continue
        if split_words and len(word) >= 10 and room >= 5 and word.isalpha():
            lines.append(f"{current} {word[: room - 1]}-".strip())
            current = word[room - 1 :]
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def escape(text: str) -> bytes:
    data = text.encode("cp1252", "replace")
    return data.replace(b"\\", b"\\\\").replace(b"(", b"\\(").replace(b")", b"\\)")


def page_stream(lines: list[str], header: str, footer: str, size: int, leading: int) -> bytes:
    out = [b"BT /F1 9 Tf 1 0 0 1 %d %d Tm (" % (MARGIN_X, HEIGHT - 40) + escape(header) + b") Tj ET"]
    out.append(b"BT /F1 9 Tf 1 0 0 1 %d 36 Tm (" % MARGIN_X + escape(footer) + b") Tj ET")
    y = HEIGHT - 90
    for line in lines:
        if line:
            out.append(
                b"BT /F1 %d Tf 1 0 0 1 %d %d Tm (" % (size, MARGIN_X, y) + escape(line) + b") Tj ET"
            )
        y -= leading
    return b"\n".join(out)


def build_pdf(streams: list[bytes], image: bool = False) -> bytes:
    """A minimal PDF: Helvetica, one content stream per page (optionally one grey image)."""
    objects: list[bytes] = []  # object n is objects[n - 1]
    page_ids = [5 + 2 * i for i in range(len(streams))]
    objects.append(b"<< /Type /Catalog /Pages 2 0 R >>")
    kids = b" ".join(b"%d 0 R" % pid for pid in page_ids)
    objects.append(b"<< /Type /Pages /Kids [" + kids + b"] /Count %d >>" % len(streams))
    objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
    pixels = bytes((60 + (x * 7 + y * 13) % 120) for y in range(8) for x in range(8))
    objects.append(
        b"<< /Type /XObject /Subtype /Image /Width 8 /Height 8 /ColorSpace /DeviceGray"
        b" /BitsPerComponent 8 /Length 64 >>\nstream\n" + pixels + b"\nendstream"
    )
    for index, stream in enumerate(streams):
        xobject = b" /XObject << /Im1 4 0 R >>" if image else b""
        objects.append(
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %d %d]" % (WIDTH, HEIGHT)
            + b" /Resources << /Font << /F1 3 0 R >>"
            + xobject
            + b" >> /Contents %d 0 R >>" % (page_ids[index] + 1)
        )
        objects.append(b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream")
    body = bytearray(b"%PDF-1.4\n")
    offsets = []
    for number, obj in enumerate(objects, start=1):
        offsets.append(len(body))
        body += b"%d 0 obj\n" % number + obj + b"\nendobj\n"
    xref = len(body)
    body += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
    for offset in offsets:
        body += b"%010d 00000 n \n" % offset
    body += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objects) + 1, xref)
    return bytes(body)


def text_pdf(
    paragraphs: list[str],
    title: str,
    per_page: int,
    size: int = 11,
    leading: int = 15,
    page_count: int | None = None,
) -> bytes:
    """Lay the paragraphs out `per_page` lines at a time, or over exactly `page_count` pages."""
    lines: list[str] = []
    for paragraph in paragraphs:
        lines += wrap(paragraph) + [""]
    if page_count is None:
        pages = [lines[i : i + per_page] for i in range(0, len(lines), per_page)]
    else:
        base, extra = divmod(len(lines), page_count)
        sizes = [base + (1 if i < extra else 0) for i in range(page_count)]
        starts = [sum(sizes[:i]) for i in range(page_count)]
        pages = [lines[start : start + size] for start, size in zip(starts, sizes, strict=True)]
    total = len(pages)
    streams = [
        page_stream(page, title, f"Side {number} av {total}", size, leading)
        for number, page in enumerate(pages, start=1)
    ]
    return build_pdf(streams)


def paragraphs_of(name: str) -> list[str]:
    text = (HERE / name).read_text(encoding="utf-8")
    return [line.strip() for line in text.splitlines() if line.strip()]


SHORT_NB = [
    "Fotosyntese",
    "Fotosyntesen er prosessen der planter og alger bruker sollys til å lage sukker av vann og "
    "karbondioksid. Prosessen foregår i kloroplastene, som inneholder det grønne fargestoffet "
    "klorofyll. Klorofyllet fanger opp lyset, og energien fra lyset brukes til å spalte vannet.",
    "Sukkeret som planten lager, brukes som energi og som byggestein til nye celler. Overskuddet "
    "lagres som stivelse i røtter, frø og knoller.",
    "Cellevegger",
    "Plantecellene har en stiv cellevegg av cellulose utenfor cellemembranen. Celleveggen gir "
    "planten styrke og form, og den hindrer cellen i å sprekke når den tar opp mye vann. Dyreceller "
    "har ingen cellevegg, og derfor kan de skifte form og bevege seg på en annen måte enn planter.",
]


def main() -> None:
    PROBLEMS.mkdir(exist_ok=True)
    for lang in ("nb", "nn", "en"):
        paragraphs = paragraphs_of(f"notat-{lang}.txt")
        (HERE / f"notat-{lang}.pdf").write_bytes(text_pdf(paragraphs[1:], paragraphs[0], per_page=44))
    (HERE / "nb-kort.pdf").write_bytes(text_pdf(SHORT_NB, "Biologi: planter", per_page=8, size=12, leading=17, page_count=2))
    long_source = paragraphs_of("notat-nb.txt")[1:] + paragraphs_of("notat-nn.txt")[1:] + paragraphs_of("notat-en.txt")[1:]
    (HERE / "nb-30-sider.pdf").write_bytes(text_pdf(long_source, "Blandede notater", per_page=0, size=12, leading=20, page_count=30))
    over = text_pdf(long_source, "Blandede notater", per_page=0, size=12, leading=20, page_count=31)
    (PROBLEMS / "for-mange-sider.pdf").write_bytes(over)

    (PROBLEMS / "skannet.pdf").write_bytes(build_pdf([b"q 475 0 0 700 60 70 cm /Im1 Do Q"] * 2, image=True))
    writer = PdfWriter(clone_from=PdfReader(io.BytesIO(text_pdf(SHORT_NB, "Passord", per_page=22))))
    writer.encrypt("hemmelig", algorithm="AES-128")
    with (PROBLEMS / "passord.pdf").open("wb") as handle:
        writer.write(handle)
    empty = io.BytesIO()
    PdfWriter().write(empty)
    (PROBLEMS / "tom.pdf").write_bytes(empty.getvalue())
    (PROBLEMS / "skadet.pdf").write_bytes(text_pdf(SHORT_NB, "Skadet", per_page=22)[:700])
    (PROBLEMS / "ikke-pdf.pdf").write_text("Dette er vanlig tekst, ikke en PDF-fil.\n", encoding="utf-8")
    (PROBLEMS / "for-kort.txt").write_text("Kort notat. Bare to setninger her.\n", encoding="utf-8")


if __name__ == "__main__":
    main()
