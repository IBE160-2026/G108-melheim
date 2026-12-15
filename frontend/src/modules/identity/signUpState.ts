/**
 * State rules of the sign-up form, kept free of React so Vitest can check them
 * (FR-1, EXPERIENCE.md Field + error). The server checks the rules; this file
 * only decides where its answer is shown.
 */
import { ApiError, isNetworkError } from "@/lib/api/client";
import { errorText, networkErrorText } from "@/lib/errors";

/** Field names, the same as the body of POST /api/auth/register. */
export const signUpFields = ["username", "password", "confirm_password"] as const;
export type SignUpField = (typeof signUpFields)[number];

export type SignUpValues = Record<SignUpField, string>;

export type SignUpErrors = {
  /** Message under a field. */
  fields: Partial<Record<SignUpField, string>>;
  /** Message above the button, for errors that belong to no field. */
  form: string | null;
};

export const emptyValues: SignUpValues = { username: "", password: "", confirm_password: "" };
export const noErrors: SignUpErrors = { fields: {}, form: null };

function isSignUpField(field: string | null): field is SignUpField {
  return field !== null && (signUpFields as readonly string[]).includes(field);
}

/** Where an error from the sign-up request is shown, and with which text. */
export function errorsFor(error: unknown): SignUpErrors {
  if (isNetworkError(error)) return { fields: {}, form: networkErrorText };
  if (error instanceof ApiError) {
    if (isSignUpField(error.field)) {
      return { fields: { [error.field]: errorText(error.code) }, form: null };
    }
    return { fields: {}, form: errorText(error.code) };
  }
  return { fields: {}, form: errorText("server_error") };
}

/** After an error the username is kept and both passwords are cleared (FR-1). */
export function valuesAfterError(values: SignUpValues): SignUpValues {
  return { ...values, password: "", confirm_password: "" };
}

/** The first field, in form order, that has an error; focus moves there. */
export function firstErrorField(errors: SignUpErrors): SignUpField | null {
  return signUpFields.find((field) => errors.fields[field] !== undefined) ?? null;
}
