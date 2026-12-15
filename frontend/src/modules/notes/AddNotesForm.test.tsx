import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { describedBy, inputNamed, submitButton, tags, textById, textOf } from "@/test/markup";
import { AddNotesForm, type AddNotesFormProps } from "./AddNotesForm";
import { emptyValues, errorsFor, firstErrorField, noErrors, privacyTextFor } from "./addNotesState";

const base: AddNotesFormProps = {
  values: emptyValues,
  errors: noErrors,
  busy: false,
  aiMode: false,
  onChange: () => {},
  onSubmit: () => {},
};

function render(props: Partial<AddNotesFormProps> = {}): string {
  return renderToStaticMarkup(<AddNotesForm {...base} {...props} />);
}

describe("add notes form", () => {
  it("FR-6, FR-7, FR-12: has the labelled name, language and text fields and the button", () => {
    const html = render();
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
    const html = render();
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
    const html = render({ errors });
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
