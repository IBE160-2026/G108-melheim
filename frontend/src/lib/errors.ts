import type { components } from "@/lib/api/schema";

export type ErrorCode = components["schemas"]["ErrorCode"];

/** A full-page message: the `<h1>` and the line under it (EXPERIENCE.md, Error messages). */
export type PageMessage = { title: string; body: string };

/** Not-found page (UX-DR52, code `not_found`). */
export const notFoundPage: PageMessage = {
  title: "Vi finner ikke denne siden.",
  body: "Adressen finnes ikke, eller siden er ikke din.",
};

/** Crash fallback page (UX-DR52, code `server_error`). */
export const crashPage: PageMessage = {
  title: "Noe gikk galt hos oss.",
  body: "Det var ikke din feil. Prøv igjen, eller gå til hjem.",
};

/** The lost-connection text as a page, when a logged-in page cannot load at all. */
export const networkPage: PageMessage = {
  title: "Fikk ikke kontakt med nettstedet.",
  body: "Sjekk nettet og prøv igjen.",
};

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
  not_found: `${notFoundPage.title} ${notFoundPage.body}`,
  text_empty: "Tekstfeltet er tomt. Lim inn notatene dine først.",
  text_too_long:
    "Teksten har for mange ord. Grensen er 15 000 ord. Del teksten opp og lag ett studiesett for hver del.",
  name_too_long: "Navnet er for langt. Bruk høyst 80 tegn.",
  no_items:
    "Vi klarte ikke å lage noen kort fra disse notatene. Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat.",
  file_too_large:
    "Filen er for stor. Grensen er 10 MB. Lagre PDF-en i mindre størrelse, eller del den opp.",
  too_many_pages:
    "PDF-en har for mange sider. Grensen er 30 sider. Del notatene opp i flere filer og last opp én om gangen.",
  not_pdf: "Filen er ikke en PDF. Velg en PDF-fil, eller lim inn teksten under «Lim inn tekst».",
  pdf_encrypted: "PDF-en er låst med passord. Lagre en kopi uten passord og last opp den.",
  pdf_damaged:
    "Vi klarte ikke å åpne PDF-en. Den kan være skadet. Lagre notatene som PDF på nytt og last opp den nye filen.",
  pdf_no_text:
    "Vi fant ingen tekst i PDF-en. Den ser ut til å være skannet. Åpne notatene i Word eller Google Docs, lagre som PDF og last opp den filen.",
  no_file: "Du har ikke valgt en fil. Velg en PDF-fil først.",
  set_not_ready: "Studiesettet er ikke klart ennå. Vent litt, eller gå til hjem.",
  answers_mismatch: "Vi fikk ikke med alle svarene dine. Ta quizen på nytt fra spørsmål 1.",
  not_authenticated: "Du er logget ut. Logg inn for å fortsette.",
  server_error: `${crashPage.title} ${crashPage.body}`,
};

export function errorText(code: ErrorCode): string {
  return errorTexts[code];
}

/** Shown when a request never reached the server (EXPERIENCE.md, lost connection). */
export const networkErrorText = `${networkPage.title} ${networkPage.body}`;

/** Log-in sent with an empty field; caught by the form, no request (EXPERIENCE.md). */
export const emptyLogInText = "Skriv inn brukernavn og passord.";

/** The last line of every add-notes error (EXPERIENCE.md, Upload errors). */
export const nothingSavedText = "Ingenting er lagret.";

/** No file chosen in the PDF tab; caught by the form before any request (code `no_file`). */
export const noFileLines = ["Du har ikke valgt en fil.", "Velg en PDF-fil først."] as const;

/** 15001 -> «15 001» with a no-break space, so the number never splits over two lines. */
export function formatCount(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}

/**
 * The two-line texts of the add-notes errors (EXPERIENCE.md, Upload errors):
 * what is wrong, then what to do. `params.n` is the word count of
 * `text_too_long`. Other codes have no split text.
 */
export function notesErrorLines(
  code: ErrorCode,
  params: Record<string, number> | null,
): readonly [string, string] | null {
  switch (code) {
    case "text_empty":
      return ["Tekstfeltet er tomt.", "Lim inn notatene dine først."];
    case "text_too_long":
      return [
        `Teksten har ${formatCount(params?.n ?? 15001)} ord. Grensen er 15 000 ord.`,
        "Del teksten opp og lag ett studiesett for hver del.",
      ];
    case "name_too_long":
      return ["Navnet er for langt.", "Bruk høyst 80 tegn."];
    case "file_too_large":
      return [
        "Filen er for stor. Grensen er 10 MB.",
        "Lagre PDF-en i mindre størrelse, eller del den opp.",
      ];
    case "too_many_pages":
      return [
        `PDF-en har ${params?.n ?? 31} sider. Grensen er 30 sider.`,
        "Del notatene opp i flere filer og last opp én om gangen.",
      ];
    case "not_pdf":
      return [
        "Filen er ikke en PDF.",
        "Velg en PDF-fil, eller lim inn teksten under «Lim inn tekst».",
      ];
    case "pdf_no_text":
      return [
        "Vi fant ingen tekst i PDF-en.",
        "Den ser ut til å være skannet. Åpne notatene i Word eller Google Docs, lagre som PDF og last opp den filen.",
      ];
    case "pdf_damaged":
      return [
        "Vi klarte ikke å åpne PDF-en. Den kan være skadet.",
        "Lagre notatene som PDF på nytt og last opp den nye filen.",
      ];
    case "pdf_encrypted":
      return ["PDF-en er låst med passord.", "Lagre en kopi uten passord og last opp den."];
    case "no_file":
      return [...noFileLines];
    case "no_items":
      return [
        "Vi klarte ikke å lage noen kort fra disse notatene.",
        "Bruk notater med hele setninger, ikke bare stikkord. Minst 800 ord gir best resultat.",
      ];
    default:
      return null;
  }
}
