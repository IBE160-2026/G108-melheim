import type { components } from "@/lib/api/schema";

export type ErrorCode = components["schemas"]["ErrorCode"];

/**
 * Norwegian text for every backend error code (AD-14, EXPERIENCE.md).
 * The type is generated from the backend, so a new code without a text here
 * fails `tsc --noEmit`.
 */
export const errorTexts: Record<ErrorCode, string> = {
  invalid_input: "Noe er ikke fylt ut riktig. Sjekk feltet og prøv igjen.",
  not_found: "Vi finner ikke denne siden. Adressen finnes ikke, eller siden er ikke din.",
  not_authenticated: "Du er logget ut. Logg inn for å fortsette.",
  server_error: "Noe gikk galt hos oss. Det var ikke din feil. Prøv igjen, eller gå til hjem.",
};

export function errorText(code: ErrorCode): string {
  return errorTexts[code];
}
