/**
 * State rules of the log-in form, kept free of React so Vitest can check them
 * (FR-2, EXPERIENCE.md State Patterns). The log-in error is one message above
 * the button, tied to both fields, so it never says which one was wrong.
 */
import { ApiError, isNetworkError } from "@/lib/api/client";
import { emptyLogInText, errorText, networkErrorText } from "@/lib/errors";

export type LogInValues = { username: string; password: string };

export type LogInError = {
  text: string;
  /** True for a wrong or empty username/password: both fields get aria-invalid. */
  fieldsInvalid: boolean;
} | null;

export const emptyLogInValues: LogInValues = { username: "", password: "" };

/** Checked on submit, before any request: both fields must be filled. */
export function emptyFieldError(values: LogInValues): LogInError {
  if (values.username.trim() === "" || values.password === "") {
    return { text: emptyLogInText, fieldsInvalid: true };
  }
  return null;
}

/** Where an error from the log-in request is shown, and with which text. */
export function logInErrorFor(error: unknown): LogInError {
  if (isNetworkError(error)) return { text: networkErrorText, fieldsInvalid: false };
  if (error instanceof ApiError) {
    return { text: errorText(error.code), fieldsInvalid: error.code === "invalid_credentials" };
  }
  return { text: errorText("server_error"), fieldsInvalid: false };
}

/** After an error the username is kept and the password is cleared. */
export function valuesAfterLogInError(values: LogInValues): LogInValues {
  return { ...values, password: "" };
}
