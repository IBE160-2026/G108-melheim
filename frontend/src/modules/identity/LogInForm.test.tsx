import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { emptyLogInText, errorTexts, networkErrorText } from "@/lib/errors";
import { alertText, describedBy, inputNamed, submitButton, tags } from "@/test/markup";
import { LogInForm } from "./LogInForm";
import {
  emptyFieldError,
  emptyLogInValues,
  logInErrorFor,
  valuesAfterLogInError,
  type LogInError,
  type LogInValues,
} from "./logInState";

const typed: LogInValues = { username: "sara_n", password: "feil-passord" };

function render(values: LogInValues, error: LogInError, busy = false): string {
  return renderToStaticMarkup(
    <LogInForm
      values={values}
      error={error}
      busy={busy}
      passwordVisible={false}
      onChange={() => {}}
      onPasswordVisibleChange={() => {}}
      onSubmit={() => {}}
    />,
  );
}

const apiError = (status: number, code: "invalid_credentials" | "server_error") =>
  new ApiError(status, { code, field: null, params: null });

describe("log-in state", () => {
  it("FR-2: an empty username or password is caught before any request", () => {
    expect(emptyFieldError({ username: "", password: "x" })).toEqual({
      text: emptyLogInText,
      fieldsInvalid: true,
    });
    expect(emptyFieldError({ username: "   ", password: "x" })?.text).toBe(emptyLogInText);
    expect(emptyFieldError({ username: "sara_n", password: "" })?.text).toBe(emptyLogInText);
    expect(emptyFieldError(typed)).toBeNull();
    expect(emptyLogInText).toBe("Skriv inn brukernavn og passord.");
  });

  it("FR-2: invalid_credentials marks both fields; other errors mark none", () => {
    expect(logInErrorFor(apiError(401, "invalid_credentials"))).toEqual({
      text: "Feil brukernavn eller passord.",
      fieldsInvalid: true,
    });
    expect(logInErrorFor(apiError(500, "server_error"))).toEqual({
      text: errorTexts.server_error,
      fieldsInvalid: false,
    });
    expect(logInErrorFor(apiError(0, "server_error"))).toEqual({
      text: networkErrorText,
      fieldsInvalid: false,
    });
    expect(logInErrorFor(new TypeError("boom"))?.fieldsInvalid).toBe(false);
  });

  it("FR-2: after an error the username is kept and the password cleared", () => {
    expect(valuesAfterLogInError(typed)).toEqual({ username: "sara_n", password: "" });
  });
});

describe("log-in form", () => {
  it("UX-DR35, UX-DR61: the wrong-credentials message is tied to both fields", () => {
    const error = logInErrorFor(apiError(401, "invalid_credentials"));
    const html = render(valuesAfterLogInError(typed), error);

    for (const name of ["username", "password"]) {
      expect(inputNamed(html, name)["aria-invalid"], name).toBe("true");
      expect(describedBy(html, name), name).toEqual(["Feil brukernavn eller passord."]);
    }
    expect(alertText(html)).toBe("Feil brukernavn eller passord.");
    expect(inputNamed(html, "username").value).toBe("sara_n");
    expect(inputNamed(html, "password").value).toBe("");
  });

  it("UX-DR35: the empty-field message uses the same pattern", () => {
    const html = render(emptyLogInValues, emptyFieldError(emptyLogInValues));
    expect(describedBy(html, "username")).toEqual(["Skriv inn brukernavn og passord."]);
    expect(describedBy(html, "password")).toEqual(["Skriv inn brukernavn og passord."]);
  });

  it("NFR-11: a lost connection shows above the button without marking the fields", () => {
    const html = render(typed, logInErrorFor(apiError(0, "server_error")));
    expect(alertText(html)).toBe(networkErrorText);
    expect(html).not.toContain("aria-invalid");
  });

  it("UX-DR8: labels, autocomplete, toggle, sign-up link and no errors at first", () => {
    const html = render(emptyLogInValues, null);
    const labels = [...html.matchAll(/<label[^>]*>([^<]*)<\/label>/g)].map((m) => m[1]);
    expect(labels).toEqual(["Brukernavn", "Passord"]);
    expect(inputNamed(html, "username").autoComplete).toBe("username");
    expect(inputNamed(html, "password").autoComplete).toBe("current-password");
    expect(inputNamed(html, "password").type).toBe("password");
    const toggles = tags(html, "button").filter((attrs) => attrs.type === "button");
    expect(toggles.map((attrs) => attrs["aria-label"])).toEqual(["Vis passord"]);
    expect(tags(html, "a").map((attrs) => attrs.href)).toEqual(["/registrer"]);
    expect(html).toContain("Lag en konto");
    expect(alertText(html)).toBe("");
    expect(html).not.toContain("aria-invalid");
  });

  it("UX-DR17: the busy button reads «Logger inn …» with aria-disabled, never disabled", () => {
    const idle = submitButton(render(typed, null));
    expect(idle.text).toBe("Logg inn");
    const busy = submitButton(render(typed, null, true));
    expect(busy.text).toBe("Logger inn …");
    expect(busy.attrs["aria-disabled"]).toBe("true");
    expect(busy.attrs.disabled).toBeUndefined();
  });
});
