import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { errorTexts, networkErrorText, type ErrorCode } from "@/lib/errors";
import { alertText, describedBy, inputNamed, submitButton, tags } from "@/test/markup";
import { SignUpForm } from "./SignUpForm";
import {
  emptyValues,
  errorsFor,
  firstErrorField,
  noErrors,
  signUpFields,
  valuesAfterError,
  type SignUpErrors,
  type SignUpField,
  type SignUpValues,
} from "./signUpState";

const typed: SignUpValues = { username: "sara_n", password: "hemmelig1", confirm_password: "x" };

/** The form rendered to static HTML (read with the helpers in src/test/markup.ts). */
function render(values: SignUpValues, errors: SignUpErrors, busy = false): string {
  return renderToStaticMarkup(
    <SignUpForm
      values={values}
      errors={errors}
      busy={busy}
      passwordVisible={false}
      confirmVisible={false}
      onChange={() => {}}
      onPasswordVisibleChange={() => {}}
      onConfirmVisibleChange={() => {}}
      onSubmit={() => {}}
    />,
  );
}

const input = (html: string, name: SignUpField) => inputNamed(html, name);

const fieldErrors: [ErrorCode, SignUpField][] = [
  ["username_taken", "username"],
  ["username_invalid", "username"],
  ["password_too_short", "password"],
  ["password_too_long", "password"],
  ["passwords_differ", "confirm_password"],
  ["invalid_input", "confirm_password"],
];

describe("sign-up form", () => {
  for (const [code, field] of fieldErrors) {
    it(`FR-1: ${code} on ${field} shows its text under that field and keeps the username`, () => {
      const errors = errorsFor(new ApiError(422, { code, field, params: null }));
      const values = valuesAfterError(typed);
      const html = render(values, errors);

      expect(describedBy(html, field)[0]).toBe(errorTexts[code]);
      expect(input(html, field)["aria-invalid"]).toBe("true");
      for (const other of signUpFields) {
        if (other === field) continue;
        expect(input(html, other)["aria-invalid"], other).toBeUndefined();
      }
      expect(firstErrorField(errors)).toBe(field);
      expect(input(html, "username").value).toBe("sara_n");
      expect(input(html, "password").value).toBe("");
      expect(input(html, "confirm_password").value).toBe("");
      expect(alertText(html)).toBe("");
    });
  }

  it("NFR-11: an error without a field, a crash or a lost connection shows above the button", () => {
    const cases: [unknown, string][] = [
      [
        new ApiError(500, { code: "server_error", field: null, params: null }),
        errorTexts.server_error,
      ],
      [
        new ApiError(422, { code: "invalid_input", field: null, params: null }),
        errorTexts.invalid_input,
      ],
      [new ApiError(0, { code: "server_error", field: null, params: null }), networkErrorText],
      [new TypeError("boom"), errorTexts.server_error],
    ];
    for (const [error, text] of cases) {
      const errors = errorsFor(error);
      expect(firstErrorField(errors)).toBeNull();
      const html = render(valuesAfterError(typed), errors);
      expect(alertText(html)).toBe(text);
      expect(html).not.toContain("aria-invalid");
    }
  });

  it("UX-DR8: the empty form has labels, hints, autocomplete and no errors", () => {
    const html = render(emptyValues, noErrors);
    const labels = [...html.matchAll(/<label[^>]*>([^<]*)<\/label>/g)].map((m) => m[1]);
    expect(labels).toEqual(["Brukernavn", "Passord", "Bekreft passord"]);
    const inputIds = tags(html, "input").map((attrs) => attrs.id);
    expect(tags(html, "label").map((attrs) => attrs.for)).toEqual(inputIds);
    expect(describedBy(html, "username")).toEqual(["3–30 tegn: bokstaver, tall, - og _"]);
    expect(describedBy(html, "password")).toEqual(["Minst 8 tegn."]);
    expect(input(html, "username").autoComplete).toBe("username");
    expect(input(html, "password").autoComplete).toBe("new-password");
    expect(input(html, "confirm_password").autoComplete).toBe("new-password");
    expect(input(html, "password").type).toBe("password");
    expect(input(html, "confirm_password").type).toBe("password");
    const toggles = tags(html, "button").filter((attrs) => attrs.type === "button");
    expect(toggles.map((attrs) => attrs["aria-label"])).toEqual(["Vis passord", "Vis passord"]);
    expect(html).not.toMatch(/e-?mail|type="email"/i);
  });

  it("UX-DR17: the busy button reads «Lager konto …» with aria-disabled, never disabled", () => {
    const idle = submitButton(render(emptyValues, noErrors));
    expect(idle.text).toBe("Lag konto");
    expect(idle.attrs["aria-disabled"]).toBeUndefined();

    const busy = submitButton(render(emptyValues, noErrors, true));
    expect(busy.text).toBe("Lager konto …");
    expect(busy.attrs["aria-disabled"]).toBe("true");
    expect(busy.attrs.disabled).toBeUndefined();
  });
});
