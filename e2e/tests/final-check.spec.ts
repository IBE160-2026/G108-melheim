import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { checkScreen, newUsername } from "./helpers";

// Final check: the whole product in ONE flow, through the browser, with no API key and no
// network (the e2e stack has neither): sign up, log in, a set from pasted text and one from a
// PDF, a flashcard round, quizzes with XP and the daily cap, the streak on home, delete, log
// out. It adds bad input and repeated actions (double click, same notes twice, reload midway,
// log in and out twice) and gives every screen reached an axe check at 360 and 1280 px.
// The per-feature specs go deep on one thing each; this one proves they work together.

const PASSWORD = "hemmelig1";
const SAMPLES = "/sample-notes";
const NOTES = readFileSync(`${SAMPLES}/notat-nb.txt`, "utf-8");
const SHORT_NOTES = readFileSync(`${SAMPLES}/problems/for-kort.txt`, "utf-8");

type Item = { id: string; question: string; options: string[]; correct_index: number };

async function logIn(page: Page, name: string, password = PASSWORD) {
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(password);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
}

async function logOut(page: Page) {
  await page.getByRole("button", { name: "Logg ut" }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
}

function setId(page: Page): string {
  const id = /\/studiesett\/([0-9a-f-]{36})/.exec(page.url())?.[1];
  if (!id) throw new Error(`No set id in ${page.url()}`);
  return id;
}

/** The set's items, read through the logged-in session (the page hides the right option). */
async function itemsOf(page: Page, id: string): Promise<Item[]> {
  const detail = (await (await page.request.get(`/api/study-sets/${id}`)).json()) as {
    items: Item[];
  };
  return detail.items;
}

/** Does today count for the streak? (`GET /api/progress`, read through the logged-in session.) */
async function todayCounted(page: Page): Promise<boolean> {
  const progress = (await (await page.request.get("/api/progress")).json()) as {
    today_counted: boolean;
  };
  return progress.today_counted;
}

/** Take the quiz through the page; the first `right` answers are right, the rest wrong. */
async function takeQuiz(page: Page, right: number, shot?: string) {
  const heading = page.locator("main h2");
  await expect(heading).toContainText("Spørsmål 1 av");
  const items = await itemsOf(page, setId(page));
  for (let i = 0; i < items.length; i += 1) {
    await expect(heading).toContainText(`Spørsmål ${i + 1} av ${items.length}`);
    const text = (await page.locator("main h2[tabindex='-1']").first().textContent()) ?? "";
    const matches = items.filter((it) => text.includes(it.question));
    if (matches.length !== 1) throw new Error(`Expected one matching question in: ${text}`);
    const item = matches[0];
    const pick = i < right ? item.correct_index : (item.correct_index + 1) % item.options.length;
    await page.getByRole("group").getByRole("button").nth(pick).click();
    if (shot && i === 0) await checkScreen(page, shot);
    const next = i === items.length - 1 ? "Se resultatet" : "Neste spørsmål";
    await page.getByRole("button", { name: next }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeFocused();
  return items;
}

test("UJ-1 to UJ-3, NFR-1, NFR-11: the whole product in one flow, with bad input, repeats and axe", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 360, height: 780 });
  const name = newUsername();
  const hud = page.getByRole("complementary", { name: "Din fremgang" });

  // --- Logged out: the front door, and bad log-in attempts (FR-2, FR-3) ---
  await page.goto("/legg-til");
  await expect(page).toHaveURL(/\/logg-inn$/);
  await checkScreen(page, "01-logg-inn");
  await page.getByRole("button", { name: /Logg inn/ }).click();
  await expect(page.getByText("Skriv inn brukernavn og passord.")).toBeVisible();
  await logIn(page, "finnes_ikke_her");
  await expect(page.getByText("Feil brukernavn eller passord.")).toBeVisible();
  await checkScreen(page, "02-logg-inn-feil");

  // --- Sign up: bad input first, then a double click must not break sign-up (FR-1) ---
  await page.getByRole("link", { name: "Lag en konto" }).click();
  await expect(page).toHaveURL(/\/registrer$/);
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill("kort");
  await page.getByLabel("Bekreft passord").fill("kort");
  await page.getByRole("button", { name: "Lag konto" }).click();
  await expect(page.getByText("Passordet må ha minst 8 tegn.")).toBeVisible();
  await checkScreen(page, "03-registrer-feil");
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Bekreft passord").fill("noe-annet-1");
  await page.getByRole("button", { name: "Lag konto" }).click();
  await expect(page.getByText(/Passordene er ikke like/)).toBeVisible();
  // A failed submit clears the password fields, so both are typed again.
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Bekreft passord").fill(PASSWORD);
  await page.getByRole("button", { name: "Lag konto" }).dblclick();
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  await expect(page.getByText("Lag ditt første studiesett for å starte.")).toBeVisible();
  await checkScreen(page, "04-hjem-tom");

  // --- Log out and in twice, with a wrong password and a taken username in between ---
  await logOut(page);
  await logIn(page, name, "feil-passord-1");
  await expect(page.getByText("Feil brukernavn eller passord.")).toBeVisible();
  await logIn(page, name);
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  await logOut(page);
  await page.goto("/registrer");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Bekreft passord").fill(PASSWORD);
  await page.getByRole("button", { name: "Lag konto" }).click();
  await expect(page.getByText("Brukernavnet er tatt. Velg et annet.")).toBeVisible();
  await checkScreen(page, "05-registrer-tatt");
  await page.goto("/logg-inn");
  await logIn(page, name.toUpperCase()); // letter case does not matter
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  await expect(hud).toContainText("0 XP");

  // --- Pasted text: bad input first (FR-6, FR-9, NFR-11) ---
  await page.getByRole("link", { name: "Legg til notater" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Legg til notater" })).toBeVisible();
  await checkScreen(page, "06-legg-til");
  await page.getByRole("radio", { name: "Lim inn tekst" }).check();
  await checkScreen(page, "06b-legg-til-tekst");
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Tekstfeltet er tomt.")).toBeVisible();
  await page.getByLabel("Notatene dine").fill(SHORT_NOTES);
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText(/Vi klarte ikke å lage noen kort/)).toBeVisible();
  await expect(page.getByText("Ingenting er lagret.")).toBeVisible();
  await checkScreen(page, "07-legg-til-for-kort");
  await page.getByLabel("Notatene dine").fill(NOTES);
  await page.getByLabel(/Navn på studiesettet/).fill("x".repeat(81));
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Navnet er for langt.")).toBeVisible();
  await expect(page).toHaveURL(/\/legg-til$/);

  // Then a good submit, double-clicked: one set (FR-12, NFR-11).
  await page.getByLabel(/Navn på studiesettet/).fill("Sett A");
  await page.getByRole("button", { name: "Lag studiesett" }).dblclick();
  await expect(page).toHaveURL(/\/studiesett\/[0-9a-f-]{36}$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Sett A" })).toBeVisible();
  await expect(page.getByText("Laget uten KI (testmodus).")).toBeVisible();
  const idA = setId(page);
  const itemsA = await itemsOf(page, idA);
  expect(itemsA.length).toBeGreaterThanOrEqual(10);
  expect(new Set(itemsA.map((i) => i.question)).size).toBe(itemsA.length);
  await checkScreen(page, "08-studiesett");
  await page.reload(); // reload mid-way: the set is still there
  await expect(page.getByRole("heading", { level: 1, name: "Sett A" })).toBeVisible();

  // The same notes again make a second, equal set (the same notes always give the same set).
  await page.goto("/legg-til");
  await page.getByRole("radio", { name: "Lim inn tekst" }).check();
  await page.getByLabel("Notatene dine").fill(NOTES);
  await page.getByLabel(/Navn på studiesettet/).fill("Sett B");
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sett B" })).toBeVisible({
    timeout: 20_000,
  });
  const idB = setId(page);
  expect(idB).not.toBe(idA);
  const shape = (items: Item[]) =>
    items.map(({ question, options, correct_index }) => ({ question, options, correct_index }));
  expect(shape(await itemsOf(page, idB))).toEqual(shape(itemsA));

  // --- PDF: no file, an encrypted, a damaged and a not-a-PDF file, then a good one (FR-5, FR-7) ---
  await page.goto("/legg-til");
  await expect(page.getByRole("radio", { name: "PDF" })).toBeChecked();
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Du har ikke valgt en fil.")).toBeVisible();
  await expect(page.getByLabel("PDF-fil")).toBeFocused();
  for (const [file, message] of [
    ["passord.pdf", "PDF-en er låst med passord."],
    ["skadet.pdf", "Vi klarte ikke å åpne PDF-en."],
    ["ikke-pdf.pdf", "Filen er ikke en PDF."],
  ] as const) {
    await page.getByLabel("PDF-fil").setInputFiles(`${SAMPLES}/problems/${file}`);
    await page.getByRole("button", { name: "Lag studiesett" }).click();
    await expect(page.getByText(message)).toBeVisible();
    await expect(page.getByText("Ingenting er lagret.")).toBeVisible();
    await expect(page).toHaveURL(/\/legg-til$/);
    if (file === "passord.pdf") await checkScreen(page, "09-pdf-passord");
  }
  await page.getByLabel(/Navn på studiesettet/).fill("Sett fra PDF");
  await page.getByLabel("PDF-fil").setInputFiles(`${SAMPLES}/notat-nb.pdf`);
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sett fra PDF" })).toBeVisible({
    timeout: 20_000,
  });
  const idPdf = setId(page);
  expect((await itemsOf(page, idPdf)).length).toBeGreaterThanOrEqual(10);
  await checkScreen(page, "10-studiesett-pdf");

  // --- Flashcard round on set A; a reload midway saves nothing and starts at card 1 (FR-21) ---
  await page.goto(`/studiesett/${idA}`);
  await page.getByRole("link", { name: /Start kortrunde/ }).click();
  await expect(page.locator("p", { hasText: /^Kort 1 av / })).toBeVisible();
  await checkScreen(page, "11a-kort-forside");
  await page.locator("main button[aria-describedby]").click();
  await page.getByRole("button", { name: "Neste kort" }).click();
  await expect(page.locator("p", { hasText: /^Kort 2 av / })).toBeVisible();
  await page.reload();
  await expect(page.locator("p", { hasText: /^Kort 1 av / })).toBeVisible();
  expect(await todayCounted(page)).toBe(false); // nothing was saved by the half round
  for (let i = 1; i <= itemsA.length; i += 1) {
    await page.locator("main button[aria-describedby]").click();
    await expect(page.getByText("Sitat fra notatene dine")).toBeVisible();
    if (i === 1) await checkScreen(page, "11-kort-bakside");
    if (i < itemsA.length) {
      await page.getByRole("button", { name: "Neste kort" }).click();
    } else {
      // A double click on the last button must not break the end screen.
      await page.getByRole("button", { name: "Fullfør runden" }).dblclick();
    }
  }
  await expect(page.getByRole("heading", { level: 1, name: "Runden er ferdig!" })).toBeFocused();
  await checkScreen(page, "12-kort-ferdig");
  expect(await todayCounted(page)).toBe(true); // the finished round counts for today

  // --- Quiz 1 on set A: reload midway, then every answer right: 10 XP each (FR-23 to FR-26) ---
  await page.goto(`/studiesett/${idA}/quiz`);
  await expect(page.locator("main h2")).toContainText("Spørsmål 1 av");
  await checkScreen(page, "13-sporsmal");
  await page.reload();
  await expect(page.locator("main h2")).toContainText("Spørsmål 1 av");
  await takeQuiz(page, itemsA.length, "14-riktig-svar");
  const xp = itemsA.length * 10;
  await expect(
    page.getByText(`${itemsA.length} av ${itemsA.length}`, { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(`+${xp} XP`, { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Rekke", exact: true })).toContainText(
    "1 dag på rad",
  );
  await checkScreen(page, "15-resultat");

  // --- Quizzes 2 and 3 through the API, then the fourth through the page: +0 XP (FR-24) ---
  const answers = itemsA.map((it) => ({ item_id: it.id, picked_index: it.correct_index }));
  for (let i = 0; i < 2; i += 1) {
    const response = await page.request.post(`/api/study-sets/${idA}/completions`, {
      data: { attempt_id: crypto.randomUUID(), kind: "quiz", answers },
    });
    expect(response.status()).toBe(200);
  }
  await page.goto(`/studiesett/${idA}/quiz`);
  await takeQuiz(page, 2);
  await expect(page.getByText("+0 XP", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/Du har allerede fått XP for denne quizen tre ganger i dag/),
  ).toBeVisible();
  await expect(page.getByText(`totalt ${3 * xp} XP`)).toBeVisible();
  await checkScreen(page, "16-resultat-tak");

  // --- Home: XP, one counted day (several rounds in a day count once), both sets ---
  await page.getByRole("link", { name: "Til hjem" }).click();
  await expect(hud).toContainText(`${3 * xp} XP. 1 dag på rad. Dagens sjekkpunkt er nådd.`);
  for (const title of ["Sett A", "Sett B", "Sett fra PDF"]) {
    await expect(page.getByRole("article").filter({ hasText: title })).toHaveCount(1);
  }
  await checkScreen(page, "17-hjem");

  // --- Delete: the duplicate set, then the others; XP and streak stay (FR-4, FR-29) ---
  for (const [title, id] of [
    ["Sett B", idB],
    ["Sett A", idA],
    ["Sett fra PDF", idPdf],
  ] as const) {
    await page.getByRole("article").filter({ hasText: title }).getByRole("link").first().click();
    await page.getByRole("button", { name: "Slett studiesett" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(`${3 * xp} XP`);
    if (title === "Sett B") await checkScreen(page, "18-slett-dialog");
    await dialog.getByRole("button", { name: "Slett", exact: true }).dblclick();
    await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
    // A deleted set is gone: its address now gives the not-found page.
    await page.goto(`/studiesett/${id}`);
    await expect(
      page.getByRole("heading", { level: 1, name: "Vi finner ikke denne siden." }),
    ).toBeVisible();
    if (title === "Sett B") await checkScreen(page, "19-ikke-funnet");
    await page.getByRole("link", { name: "Til hjem" }).click();
  }
  await expect(page.getByRole("heading", { name: "Første steg: notatene dine" })).toBeVisible();
  await expect(hud).toContainText(`${3 * xp} XP. 1 dag på rad.`);
  await checkScreen(page, "20-hjem-etter-sletting");

  // --- Log out; a logged-out visit to home goes to the log-in page, and the data is still there ---
  await logOut(page);
  await page.goto("/");
  await expect(page).toHaveURL(/\/logg-inn$/);
  await logIn(page, name);
  await expect(hud).toContainText(`${3 * xp} XP. 1 dag på rad.`);
  await logOut(page);
});
