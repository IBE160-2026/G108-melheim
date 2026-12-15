import type { components } from "@/lib/api/schema";

export type ErrorCode = components["schemas"]["ErrorCode"];

/**
 * Norwegian text for every backend error code (AD-14, EXPERIENCE.md).
 * The type is generated from the backend, so a new code without a text here
 * fails `tsc --noEmit`.
 */
export const errorTexts: Record<ErrorCode, string> = {
  invalid_input: "Noe er ikke fylt ut riktig. Sjekk feltet og prøv igjen.",
  username_taken: "Brukernavnet er tatt. Velg et annet.",
  username_invalid: "Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _.",
  password_too_short: "Passordet må ha minst 8 tegn.",
  password_too_long: "Passordet er for langt. Bruk høyst 72 tegn. Æ, ø og å teller som to.",
  passwords_differ: "Passordene er ikke like. Skriv det samme passordet i begge feltene.",
  invalid_credentials: "Feil brukernavn eller passord.",
  not_found: "Vi finner ikke denne siden. Adressen finnes ikke, eller siden er ikke din.",
  not_authenticated: "Du er logget ut. Logg inn for å fortsette.",
  server_error: "Noe gikk galt hos oss. Det var ikke din feil. Prøv igjen, eller gå til hjem.",
};

export function errorText(code: ErrorCode): string {
  return errorTexts[code];
}

/** Shown when a request never reached the server (EXPERIENCE.md, lost connection). */
export const networkErrorText = "Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.";

/** Log-in sent with an empty field; caught by the form, no request (EXPERIENCE.md). */
export const emptyLogInText = "Skriv inn brukernavn og passord.";
