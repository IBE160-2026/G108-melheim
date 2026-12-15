import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { describedBy, inputNamed, submitButton, tags, textById, textOf } from "@/test/markup";
import { AddNotesForm, type AddNotesFormProps } from "./AddNotesForm";
import {
  emptyValues,
  errorsFor,
  fingerprint,
  firstErrorField,
  formatFileSize,
  noErrors,
  noFileErrors,
  privacyTextFor,
  MAX_PDF_BYTES,
  tooLargeErrors,
} from "./addNotesState";

const textValues = { ...emptyValues, mode: "text" } as const;

const base: AddNotesFormProps = {
  values: emptyValues,
  errors: noErrors,
  busy: false,
  file: null,
  aiMode: false,
  onChange: () => {},
  onFile: () => {},
  onSubmit: () => {},
};

function render(props: Partial<AddNotesFormProps> = {}): string {
  return renderToStaticMarkup(<AddNotesForm {...base} {...props} />);
}

describe("add notes form", () => {
  it("FR-6, FR-7, FR-12: has the labelled name, language and text fields and the button", () => {
    const html = render({ values: textValues });
    expect(textOf(html)).toContain("Navn på studiesettet");
    expect(textOf(html)).toContain("Språk i notatene");
    expect(textOf(html)).toContain("Notatene dine");
    expect(describedBy(html, "name")).toEqual([
      "Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten.",
    ]);
    const options = [...html.matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map((m) => m[1]);
    expect(options).toEqual(["Bokmål", "Nynorsk", "Engelsk"]);
    expect(html).toMatch(/<option value="nb" selected/);
    expect(submitButton(html).text).toBe("Lag studiesett");
    expect(tags(html, "form")[0].method).toBe("post");
  });

  it("FR-6: the text area has its limits line and no live word counter", () => {
    const html = render({ values: textValues });
    const area = tags(html, "textarea")[0];
    expect(area.name).toBe("text");
    const hintId = area["aria-describedby"];
    expect(textById(html, hintId)).toBe("Maks 15 000 ord. Hele setninger gir best kort.");
    expect(textOf(html)).not.toContain("Teksten har");
  });

  it("FR-8: test mode shows «Før du laster opp» and the test text above the button", () => {
    const html = render({ aiMode: false });
    expect(textOf(html)).toContain("Før du laster opp");
    expect(textOf(html)).toContain(
      "Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI.",
    );
    expect(html.indexOf("Før du laster opp")).toBeLessThan(html.indexOf("Lag studiesett"));
  });

  it("FR-8: AI mode (or an unreadable mode) shows the OpenRouter text; unknown shows none yet", () => {
    expect(privacyTextFor(true)).toContain("OpenRouter i USA, utenfor EØS");
    expect(privacyTextFor(null)).toBeNull();
    expect(textOf(render({ aiMode: null }))).not.toContain("Før du laster opp");
  });

  it("NFR-9, NFR-11: busy button shows «Sjekker notatene …» and is aria-disabled, not disabled", () => {
    const { attrs, text } = submitButton(render({ busy: true }));
    expect(text).toBe("Sjekker notatene …");
    expect(attrs["aria-disabled"]).toBe("true");
    expect(attrs.disabled).toBeUndefined();
  });

  it("FR-6, NFR-9: a text error is tied to the area with aria-describedby and ends with «Ingenting er lagret.»", () => {
    const errors = errorsFor(
      new ApiError(422, { code: "text_empty", field: "text", params: null }),
    );
    const html = render({ errors, values: textValues });
    expect(firstErrorField(errors)).toBe("text");
    const area = tags(html, "textarea")[0];
    expect(area["aria-invalid"]).toBe("true");
    expect(area["aria-describedby"]).toContain("-error");
    expect(textOf(html)).toContain(
      "Tekstfeltet er tomt.Lim inn notatene dine først.Ingenting er lagret.",
    );
    expect(inputNamed(html, "name")["aria-invalid"]).toBeUndefined();
  });
});

describe("add notes: PDF and pasted text (Story 2.4)", () => {
  it("FR-5, UX-DR21: a fieldset with the legend and two radios, PDF chosen by default", () => {
    const html = render();
    expect(html).toContain("<fieldset");
    expect(html).toContain("Hvordan vil du legge til notatene?");
    const radios = tags(html, "input").filter((attrs) => attrs.type === "radio");
    expect(radios.map((r) => r.value)).toEqual(["pdf", "text"]);
    expect(radios.map((r) => "checked" in r)).toEqual([true, false]);
    expect(textOf(html)).toContain("PDFLim inn tekst");
  });

  it("FR-5, UX-DR22: the PDF tab shows the file picker, its limits line and the name hint", () => {
    const html = render();
    const picker = tags(html, "input").find((attrs) => attrs.type === "file");
    expect(picker?.accept).toBe(".pdf");
    expect(picker?.name).toBe("file");
    expect(tags(html, "textarea")).toHaveLength(0);
    expect(textById(html, picker!["aria-describedby"])).toBe(
      "PDF med tekst, maks 30 sider og 10 MB.",
    );
    expect(textOf(html)).toContain("PDF: Tomt navn? Da bruker vi filnavnet.");
    expect(textOf(html)).toContain("Velg fil");
  });

  it("FR-5: a chosen file shows its name and size and the «Bytt» button, but no page count", () => {
    const file = new File([new Uint8Array(2_200_000)], "forelesning-3.pdf", {
      type: "application/pdf",
    });
    const text = textOf(render({ file }));
    expect(text).toContain("forelesning-3.pdf");
    expect(text).toContain("2,1 MB");
    expect(text).toContain("Bytt");
    expect(text).not.toMatch(/sider\b.*sider/);
    expect(text).not.toContain("1 side");
  });

  it("FR-6: switching to text keeps the name and the pasted text, and the privacy notice stays", () => {
    const values = {
      ...emptyValues,
      name: "Mitt navn",
      text: "Limt inn tekst.",
      mode: "text",
    } as const;
    const text = render({ values });
    expect(inputNamed(text, "name").value).toBe("Mitt navn");
    expect(text).toContain("Limt inn tekst.");
    expect(tags(text, "input").some((attrs) => attrs.type === "file")).toBe(false);
    expect(textOf(text)).toContain("Tekst: Tomt navn?");
    // The same text is still in the state when the student is back on the PDF tab.
    const back = render({ values: { ...values, mode: "pdf" } });
    expect(inputNamed(back, "name").value).toBe("Mitt navn");
    for (const html of [text, back]) expect(textOf(html)).toContain("Før du laster opp");
  });

  it("FR-5: file_too_large and too_many_pages are shown under the picker with «Ingenting er lagret.»", () => {
    const big = errorsFor(
      new ApiError(413, { code: "file_too_large", field: "file", params: null }),
      "pdf",
    );
    expect(big.file).toEqual([
      "Filen er for stor. Grensen er 10 MB.",
      "Lagre PDF-en i mindre størrelse, eller del den opp.",
      "Ingenting er lagret.",
    ]);
    const pages = errorsFor(
      new ApiError(422, { code: "too_many_pages", field: "file", params: { n: 41 } }),
      "pdf",
    );
    expect(pages.file?.[0]).toBe("PDF-en har 41 sider. Grensen er 30 sider.");
    expect(firstErrorField(pages)).toBe("file");
    const html = render({ errors: pages });
    const picker = tags(html, "input").find((attrs) => attrs.type === "file");
    expect(picker?.["aria-invalid"]).toBe("true");
    expect(picker?.["aria-describedby"]).toContain("-error");
    expect(textOf(html)).toContain("Del notatene opp i flere filer");
  });

  it.each([
    [
      "not_pdf",
      "Filen er ikke en PDF.",
      "Velg en PDF-fil, eller lim inn teksten under «Lim inn tekst».",
    ],
    ["pdf_no_text", "Vi fant ingen tekst i PDF-en.", "Den ser ut til å være skannet."],
    [
      "pdf_damaged",
      "Vi klarte ikke å åpne PDF-en. Den kan være skadet.",
      "Lagre notatene som PDF på nytt",
    ],
    ["pdf_encrypted", "PDF-en er låst med passord.", "Lagre en kopi uten passord og last opp den."],
    ["no_file", "Du har ikke valgt en fil.", "Velg en PDF-fil først."],
  ] as const)("FR-9: %s shows its own two lines under the picker", (code, first, second) => {
    const errors = errorsFor(new ApiError(422, { code, field: "file", params: null }), "pdf");
    expect(errors.file?.[0]).toBe(first);
    expect(errors.file?.[1]).toContain(second);
    expect(errors.file?.at(-1)).toBe("Ingenting er lagret.");
    expect(errors.text).toBeNull();
    expect(errors.name).toBeNull();
  });

  it("FR-9: a PDF without items is shown under the picker, pasted text without items under the text", () => {
    expect(
      errorsFor(new ApiError(422, { code: "no_items", field: null, params: null }), "pdf").file,
    ).not.toBeNull();
    expect(
      errorsFor(new ApiError(422, { code: "no_items", field: null, params: null }), "text").text,
    ).not.toBeNull();
  });

  it("FR-9: no file chosen gives a message under the picker and no request", () => {
    expect(noFileErrors().file).toEqual([
      "Du har ikke valgt en fil.",
      "Velg en PDF-fil først.",
      "Ingenting er lagret.",
    ]);
  });

  it("FR-15: the idempotency fingerprint covers the file as well as the text", () => {
    const a = new File(["x"], "a.pdf", { lastModified: 1 });
    const b = new File(["xy"], "a.pdf", { lastModified: 1 });
    const base = { name: "", lang: "nb", text: "", file: a };
    expect(fingerprint(base)).toBe(fingerprint({ ...base }));
    expect(fingerprint(base)).not.toBe(fingerprint({ ...base, file: b }));
    expect(fingerprint({ ...base, file: null, text: "ett" })).not.toBe(
      fingerprint({ ...base, file: null, text: "to" }),
    );
  });

  it("FR-7: a file over 10 MB is refused in the browser with the same text, nothing sent", () => {
    expect(MAX_PDF_BYTES).toBe(10_485_760);
    expect(tooLargeErrors().file).toEqual([
      "Filen er for stor. Grensen er 10 MB.",
      "Lagre PDF-en i mindre størrelse, eller del den opp.",
      "Ingenting er lagret.",
    ]);
  });

  it("FR-5: file sizes use a decimal comma", () => {
    expect(formatFileSize(2_200_000)).toBe("2,1 MB");
    expect(formatFileSize(10_485_760)).toBe("10,0 MB");
    expect(formatFileSize(340_000)).toBe("332 KB");
  });
});

describe("add notes errors", () => {
  const err = (code: Parameters<typeof errorsFor>[0] extends never ? never : string, n?: number) =>
    errorsFor(
      new ApiError(422, {
        code: code as "text_empty",
        field: code === "name_too_long" ? "name" : "text",
        params: n === undefined ? null : { n },
      }),
    );

  it("FR-6: text_too_long names the word count with a no-break thousand separator", () => {
    expect(err("text_too_long", 15001).text).toEqual([
      "Teksten har 15 001 ord. Grensen er 15 000 ord.",
      "Del teksten opp og lag ett studiesett for hver del.",
      "Ingenting er lagret.",
    ]);
  });

  it("FR-7: name_too_long is shown under the name field", () => {
    const errors = err("name_too_long");
    expect(errors.name).toEqual([
      "Navnet er for langt.",
      "Bruk høyst 80 tegn.",
      "Ingenting er lagret.",
    ]);
    expect(errors.text).toBeNull();
    expect(firstErrorField(errors)).toBe("name");
  });

  it("FR-10: no_items is shown under the text area", () => {
    expect(err("no_items").text).toEqual([
      "Vi klarte ikke å lage noen kort fra disse notatene.",
      "Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat.",
      "Ingenting er lagret.",
    ]);
  });

  it("NFR-11: a lost connection and a server error show above the button, not under a field", () => {
    expect(
      errorsFor(new ApiError(0, { code: "server_error", field: null, params: null })).form,
    ).toContain("Fikk ikke kontakt med nettstedet.");
    const crash = errorsFor(new ApiError(500, { code: "server_error", field: null, params: null }));
    expect(crash.form).toContain("Noe gikk galt hos oss.");
    expect(crash.text).toBeNull();
  });
});
