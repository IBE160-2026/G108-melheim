import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 3.6: the examiner path from the README, done through the browser only (no API setup):
// UJ-1 (sign up, notes, making, study set, flashcard round), UJ-2 (quiz to result, streak on
// home, delete) and UJ-3 (log in as the test user and complete a quiz). Every screen gets axe.
// The stack has no API key and no network, which is also what the README promises.

const PASSWORD = "hemmelig1";
const NOTES = readFileSync("/sample-notes/notat-nb.txt", "utf-8");

/** Axe plus no sideways scroll at 360 and 1280 px, with a screenshot named for this story. */
async function checkScreen(page: Page, shot: string) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  await page.evaluate(() => document.fonts.ready);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectMainFitsWidth(page, width);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/3-6-${shot}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize(start);
}

/** Answer every quiz question through the page (the first `right` correctly) and finish. */
async function takeQuiz(page: Page, right: "all" | number, shot?: string) {
  const options = page.getByRole("group").getByRole("button");
  const heading = page.locator("main h2");
  await expect(heading).toContainText("Spørsmål 1 av");
  const total = Number(/av (\d+)/.exec((await heading.textContent()) ?? "")?.[1]);
  expect(total).toBeGreaterThan(0);
  const correct = right === "all" ? total : right;
  for (let i = 0; i < total; i += 1) {
    await expect(heading).toContainText(`Spørsmål ${i + 1} av ${total}`);
    // The page hides the right option until a pick, so ask the set for it.
    const item = await currentItem(page);
    const pick = i < correct ? item.correct_index : (item.correct_index + 1) % item.options.length;
    await options.nth(pick).click();
    // The answered state (locked options, «Riktig» or «Feil», the quote) gets axe once.
    if (shot && i === 0) await checkScreen(page, shot);
    await page
      .getByRole("button", { name: i === total - 1 ? "Se resultatet" : "Neste spørsmål" })
      .click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeFocused();
  return { total, correct };
}

// The page does not reveal the right option before a pick, so read the set through the same
// session (the study set API belongs to the logged-in student) and match the shown question.
type Item = { question: string; options: string[]; correct_index: number };
async function currentItem(page: Page): Promise<Item> {
  const id = /\/studiesett\/([0-9a-f-]{36})\//.exec(page.url())?.[1];
  if (!id) throw new Error("No set id in the URL");
  const detail = (await (await page.request.get(`/api/study-sets/${id}`)).json()) as {
    items: Item[];
  };
  const text = (await page.locator("main h2[tabindex='-1']").first().textContent()) ?? "";
  const matches = detail.items.filter((it) => text.includes(it.question));
  if (matches.length !== 1)
    throw new Error(`Expected one matching question, got ${matches.length}`);
  return matches[0];
}
test("UJ-1, FR-1, FR-6, FR-13, FR-21, NFR-1: sign up, paste notes, get a set, do a flashcard round", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const name = newUsername();

  // Sign up in the browser.
  await page.goto("/");
  await expect(page).toHaveURL(/\/logg-inn$/);
  await checkScreen(page, "uj1-logg-inn");
  await page.getByRole("link", { name: "Lag en konto" }).click();
  await expect(page).toHaveURL(/\/registrer$/);
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Bekreft passord").fill(PASSWORD);
  await page.getByRole("button", { name: "Lag konto" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  await expect(page.getByText("Lag ditt første studiesett for å starte.")).toBeVisible();
  await checkScreen(page, "uj1-hjem-tom");

  // Add notes. An empty form is an error state with a message and nothing saved.
  await page.getByRole("link", { name: "Legg til notater" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Legg til notater" })).toBeVisible();
  await page.getByRole("radio", { name: "Lim inn tekst" }).check();
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByLabel("Notatene dine")).toBeFocused();
  await expect(page.getByLabel("Notatene dine")).toHaveAttribute("aria-invalid", "true");
  await checkScreen(page, "uj1-legg-til-feil");

  // A very long name is refused with a message (NFR-11), then the real submit works.
  await page.getByLabel("Notatene dine").fill(NOTES);
  await page.getByLabel(/Navn på studiesettet/).fill("x".repeat(81));
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Navnet er for langt.")).toBeVisible();
  await expect(page.getByText("Noe gikk galt")).toHaveCount(0);
  await expect(page).toHaveURL(/\/legg-til$/);
  await checkScreen(page, "uj1-legg-til-langt-navn");

  // The README sample PDF: switch to the PDF tab (name is kept) and upload it.
  await page.getByLabel(/Navn på studiesettet/).fill("Fornybar energi");
  await page.getByRole("radio", { name: "PDF" }).check();
  await page.getByLabel("PDF-fil").setInputFiles("/sample-notes/notat-nb.pdf");
  await expect(page.getByText("notat-nb.pdf")).toBeVisible();

  // Test mode is too quick to see the making screen, so the first two status polls say
  // «making» (the real response with the status changed) and the screen gets its axe check.
  let polls = 0;
  await page.route("**/api/study-sets/*/status", async (route) => {
    polls += 1;
    const response = await route.fetch();
    if (polls > 2) return route.fulfill({ response });
    const body = (await response.json()) as Record<string, unknown>;
    return route.fulfill({ response, json: { ...body, status: "making" } });
  });
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Gå til hjem" })).toBeVisible();
  await checkScreen(page, "uj1-lager");
  await expect(page).toHaveURL(/\/studiesett\/[0-9a-f-]{36}$/, { timeout: 20_000 });
  await page.unroute("**/api/study-sets/*/status");
  await expect(page.getByRole("heading", { level: 1, name: "Fornybar energi" })).toBeVisible();
  await expect(page.getByText("Laget uten KI (testmodus).")).toBeVisible();
  await expect(page.getByText(/^\d+ kort · \d+\. \w+ 20\d\d$/)).toBeVisible();
  await checkScreen(page, "uj1-studiesett");

  // Flashcard round, by clicking: turn each card, go on, finish.
  await page.getByRole("link", { name: /Start kortrunde/ }).click();
  const count = Number(
    /av (\d+)/.exec((await page.locator("p", { hasText: /^Kort 1 av / }).textContent()) ?? "")?.[1],
  );
  expect(count).toBeGreaterThanOrEqual(10);
  for (let i = 1; i <= count; i += 1) {
    await page.locator("main button[aria-describedby]").click();
    await expect(page.getByText("Sitat fra notatene dine")).toBeVisible();
    if (i === 1) await checkScreen(page, "uj1-kort-bakside");
    await page.getByRole("button", { name: i === count ? "Fullfør runden" : "Neste kort" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Runden er ferdig!" })).toBeFocused();
  await checkScreen(page, "uj1-kort-ferdig");
  await page.getByRole("link", { name: "Til hjem" }).click();
  await expect(page.getByRole("complementary", { name: "Din fremgang" })).toContainText(
    "0 XP. 1 dag på rad.",
  );
});

test("UJ-2, FR-23, FR-24, FR-25, FR-26, FR-29: take a quiz, see result and XP, streak on home, delete", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const name = newUsername();
  await page.goto("/registrer");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Bekreft passord").fill(PASSWORD);
  await page.getByRole("button", { name: "Lag konto" }).click();
  await page.getByRole("link", { name: "Legg til notater" }).click();
  await page.getByRole("radio", { name: "Lim inn tekst" }).check();
  await page.getByLabel("Notatene dine").fill(NOTES);
  await page.getByLabel(/Navn på studiesettet/).fill("Quiz-løypa");
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page).toHaveURL(/\/studiesett\/[0-9a-f-]{36}$/);
  const setUrl = page.url();

  // Start the quiz and reach the first question, then try reload and back (NFR-11).
  await page.getByRole("link", { name: /Start quiz/ }).click();
  await expect(page.locator("main h2")).toContainText("Spørsmål 1 av");
  await checkScreen(page, "uj2-sporsmal");
  await page.getByRole("button", { name: "Avslutt runden" }).click();
  await expect(page.getByRole("dialog", { name: "Avslutte runden?" })).toBeVisible();
  await checkScreen(page, "uj2-avslutt-dialog");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await expect(page.locator("main h2")).toContainText("Spørsmål 1 av");
  await page.goBack();
  await expect(page.getByText("Noe gikk galt")).toHaveCount(0);
  await expect(page).toHaveURL(setUrl);
  await page.getByRole("link", { name: /Start quiz/ }).click();

  // The whole quiz with every answer right; the first answered state gets an axe check.
  const { total } = await takeQuiz(page, "all", "uj2-riktig");
  const xp = total * 10;
  await expect(page.getByText(`${total} av ${total}`, { exact: true })).toBeVisible();
  await expect(page.getByText(`+${xp} XP`, { exact: true })).toBeVisible();
  const streak = page.getByRole("region", { name: "Rekke", exact: true });
  await expect(streak).toContainText("1 dag på rad");
  await expect(streak).toContainText("+1");
  await checkScreen(page, "uj2-resultat");

  // Home shows XP, streak and today counted; the set can be deleted and the numbers stay.
  await page.getByRole("link", { name: "Til hjem" }).click();
  const hud = page.getByRole("complementary", { name: "Din fremgang" });
  await expect(hud).toContainText(`${xp} XP. 1 dag på rad. Dagens sjekkpunkt er nådd.`);
  await checkScreen(page, "uj2-hjem");

  await page
    .getByRole("article")
    .getByRole("link", { name: /Quiz-løypa/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Slett studiesett" }).click();
  await expect(page.getByRole("dialog")).toContainText(`${xp} XP`);
  await checkScreen(page, "uj2-slett-dialog");
  await page.getByRole("dialog").getByRole("button", { name: "Slett", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  await expect(hud).toContainText(`${xp} XP. 1 dag på rad.`);
  await checkScreen(page, "uj2-hjem-etter-sletting");

  // Addresses that do not exist give the not-found page with a way home, also for a set
  // that was just deleted (NFR-11).
  for (const [n, address] of ["/finnes-ikke", setUrl.replace(/^https?:\/\/[^/]+/, "")].entries()) {
    await page.goto(address);
    await expect(
      page.getByRole("heading", { level: 1, name: "Vi finner ikke denne siden." }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Til hjem" })).toBeVisible();
    await checkScreen(page, `uj2-ikke-funnet-${n}`);
  }
});

test("UJ-3, FR-3, FR-24, NFR-1: log in as the test user and complete a quiz", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/logg-inn");
  // Error state first: a wrong password.
  await page.getByLabel("Brukernavn").fill("testbruker");
  await page.getByLabel("Passord", { exact: true }).fill("feil-passord");
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page.getByText("Feil brukernavn eller passord.")).toBeVisible();
  await checkScreen(page, "uj3-feil-passord");

  await page.getByLabel("Passord", { exact: true }).fill("testpassord");
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  const card = page.getByRole("article").filter({ hasText: "Eksempel: fornybar energi i Norge" });
  await expect(card).toHaveCount(1);
  await checkScreen(page, "uj3-hjem");

  // The quiz on the sample set. It adds one completion for the test user and changes no set.
  await card.getByRole("link", { name: /^Quiz/ }).click();
  const { total } = await takeQuiz(page, 3, "uj3-feil-svar");
  await expect(page.getByText(`3 av ${total}`, { exact: true })).toBeVisible();
  await expect(page.getByText("+30 XP", { exact: true })).toBeVisible();
  await checkScreen(page, "uj3-resultat");

  await page.getByRole("link", { name: "Til hjem" }).click();
  await expect(page.getByRole("complementary", { name: "Din fremgang" })).toContainText(
    /\d+ XP\. \d+ dag(er)? på rad\./,
  );
  await expect(card).toHaveCount(1);
});
