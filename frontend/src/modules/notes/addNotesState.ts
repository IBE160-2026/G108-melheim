/**
 * State rules of the add-notes form, free of React so Vitest can check them
 * (FR-6, FR-7, FR-8, EXPERIENCE.md Upload errors). The server checks the
 * rules; this file only decides where its answer is shown.
 */
import { ApiError, isNetworkError } from "@/lib/api/client";
import {
  errorText,
  networkErrorText,
  noFileLines,
  notesErrorLines,
  nothingSavedText,
  pdfUnusableLines,
} from "@/lib/errors";
import type { Lang } from "./api";

/** How the notes are added: a PDF (the default) or pasted text. */
export type NotesMode = "pdf" | "text";

export type AddNotesValues = { name: string; lang: Lang; text: string; mode: NotesMode };

export type AddNotesErrors = {
  /** Lines under the name field, the last one «Ingenting er lagret.». */
  name: readonly string[] | null;
  /** Lines under the text area. */
  text: readonly string[] | null;
  /** Lines under the PDF picker. */
  file: readonly string[] | null;
  /** A message above the button, for errors that belong to no field. */
  form: string | null;
};

export const emptyValues: AddNotesValues = { name: "", lang: "nb", text: "", mode: "pdf" };
export const noErrors: AddNotesErrors = { name: null, text: null, file: null, form: null };

export const languageOptions = [
  { value: "nb", label: "Bokmål" },
  { value: "nn", label: "Nynorsk" },
  { value: "en", label: "Engelsk" },
] as const;

/** The limits line under the notes input, and the name hint, for each way of adding notes. */
export const limitsHints: Record<NotesMode, string> = {
  pdf: "PDF med tekst, maks 30 sider og 10 MB.",
  text: "Maks 15 000 ord. Hele setninger gir best kort.",
};
export const nameHints: Record<NotesMode, string> = {
  pdf: "PDF: Tomt navn? Da bruker vi filnavnet.",
  text: "Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten.",
};

/** What a submission sends, so the same notes reuse the idempotency key and changed ones do not. */
export function fingerprint(sent: {
  name: string;
  lang: string;
  text: string;
  file: File | null;
}): string {
  const upload = sent.file
    ? { file: [sent.file.name, sent.file.size, sent.file.lastModified] }
    : { text: sent.text };
  return JSON.stringify({ name: sent.name, lang: sent.lang, ...upload });
}

/** 2,1 MB or 340 KB, with a decimal comma. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** The server's file limit (10 MB). A bigger file is refused here without a request. */
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

export function tooLargeErrors(): AddNotesErrors {
  const lines = notesErrorLines("file_too_large", null) ?? [];
  return { ...noErrors, file: [...lines, nothingSavedText] };
}

/** Shown under the PDF picker when «Lag studiesett» is pressed with no file chosen. */
export function noFileErrors(): AddNotesErrors {
  return { ...noErrors, file: [...noFileLines, nothingSavedText] };
}

/** Where an error from the create request is shown, and with which text. */
export function errorsFor(error: unknown, mode: NotesMode = "text"): AddNotesErrors {
  if (isNetworkError(error)) return { ...noErrors, form: networkErrorText };
  if (!(error instanceof ApiError)) return { ...noErrors, form: errorText("server_error") };
  if (error.field === "name") {
    const lines = notesErrorLines(error.code, error.params);
    return lines
      ? { ...noErrors, name: [...lines, nothingSavedText] }
      : { ...noErrors, form: errorText(error.code) };
  }
  // Problems with the file (limits, unreadable) and a PDF with no usable items go under the picker.
  const underFile = error.field === "file" || (mode === "pdf" && error.code === "no_items");
  const lines =
    notesErrorLines(error.code, error.params) ??
    (underFile && error.code === "invalid_input" ? pdfUnusableLines : null);
  if (lines) {
    const withNote = [...lines, nothingSavedText];
    return underFile ? { ...noErrors, file: withNote } : { ...noErrors, text: withNote };
  }
  return { ...noErrors, form: errorText(error.code) };
}

/** The field to move focus to after an error: the first one with a message, in form order. */
export function firstErrorField(errors: AddNotesErrors): "name" | "file" | "text" | null {
  if (errors.name) return "name";
  if (errors.file) return "file";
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
