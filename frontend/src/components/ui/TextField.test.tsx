import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TextField } from "./TextField";

function inputTag(html: string): string {
  return html.match(/<input[^>]*>/)?.[0] ?? "";
}

describe("TextField", () => {
  it("NFR-9: a caller's aria-describedby and aria-invalid are kept after the field's own", () => {
    const html = renderToStaticMarkup(
      <TextField label="Brukernavn" hint="Hint" aria-describedby="shared-error" aria-invalid />,
    );
    const tag = inputTag(html);
    expect(tag).toMatch(/aria-describedby="[^"]*-hint shared-error"/);
    expect(tag).toContain('aria-invalid="true"');
  });

  it("NFR-9: with no error and no caller flag the field is not marked invalid", () => {
    const tag = inputTag(renderToStaticMarkup(<TextField label="Brukernavn" />));
    expect(tag).not.toContain("aria-invalid");
    expect(tag).not.toContain("aria-describedby");
  });

  it("UX-DR8: a field marked invalid by its caller gets the error border too", () => {
    // The box is the element around the input; its class list grows by the error class.
    const boxClass = (html: string) => html.match(/<div class="([^"]*)"><input/)?.[1] ?? "missing";
    const plain = boxClass(renderToStaticMarkup(<TextField label="Brukernavn" />));
    const shared = boxClass(renderToStaticMarkup(<TextField label="Brukernavn" aria-invalid />));
    const own = boxClass(renderToStaticMarkup(<TextField label="Brukernavn" error="Feil" />));
    expect(plain).not.toBe("missing");
    expect(shared).not.toBe(plain);
    expect(shared).toBe(own);
  });
});
