/**
 * State rules of the add-notes form, free of React so Vitest can check them
 * (FR-6, FR-7, FR-8, EXPERIENCE.md Upload errors). The server checks the
 * rules; this file only decides where its answer is shown.
 */
import { ApiError, isNetworkError } from "@/lib/api/client";
import { errorText, networkErrorText, notesErrorLines, nothingSavedText } from "@/lib/errors";
import type { Lang } from "./api";

export type AddNotesValues = { name: string; lang: Lang; text: string };

export type AddNotesErrors = {
  /** Lines under the name field, the last one «Ingenting er lagret.». */
  name: readonly string[] | null;
  /** Lines under the text area. */
  text: readonly string[] | null;
  /** A message above the button, for errors that belong to no field. */
  form: string | null;
};

export const emptyValues: AddNotesValues = { name: "", lang: "nb", text: "" };
export const noErrors: AddNotesErrors = { name: null, text: null, form: null };

export const languageOptions = [
  { value: "nb", label: "Bokmål" },
  { value: "nn", label: "Nynorsk" },
  { value: "en", label: "Engelsk" },
] as const;

/** Where an error from the create request is shown, and with which text. */
export function errorsFor(error: unknown): AddNotesErrors {
  if (isNetworkError(error)) return { ...noErrors, form: networkErrorText };
  if (!(error instanceof ApiError)) return { ...noErrors, form: errorText("server_error") };
  const lines = notesErrorLines(error.code, error.params);
  if (lines) {
    const withNote = [...lines, nothingSavedText];
    return error.field === "name"
      ? { ...noErrors, name: withNote }
      : { ...noErrors, text: withNote };
  }
  return { ...noErrors, form: errorText(error.code) };
}

/** The field to move focus to after an error: the first one with a message, in form order. */
export function firstErrorField(errors: AddNotesErrors): "name" | "text" | null {
  if (errors.name) return "name";
  if (errors.text) return "text";
  return null;
}

/** Test-mode and AI-mode privacy text under «Før du laster opp» (FR-8). */
export const privacyTitle = "Før du laster opp";
export const privacyTexts = {
  test: "Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI.",
  ai: "Teksten i notatene sendes til OpenRouter i USA, utenfor EØS, og videre til en KI-leverandør. Vi ber dem om ikke å lagre teksten og ikke trene på den. Noen leverandører kan likevel lagre den en kort tid for å oppdage misbruk, så vi kan ikke garantere det. Ikke legg inn sensitive personopplysninger, opplysninger om andre eller stoff du ikke har lov til å dele.",
} as const;

/** `null` while the mode is unknown. A failed mode check shows the stricter AI text. */
export function privacyTextFor(aiMode: boolean | null): string | null {
  if (aiMode === null) return null;
  return aiMode ? privacyTexts.ai : privacyTexts.test;
}
