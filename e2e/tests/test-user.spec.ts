import { expect, test, type Page } from "@playwright/test";
import {
  expectMainFitsWidth,
  expectNoAxeViolations,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 2.7: the test user from the README has a ready-made sample set (FR-3, FR-14).
// The seed ran when the backend started; no key and no network are used.

const SAMPLE_LABEL = "Laget uten KI – eksempelnotater.";

async function checkLayout(page: Page, width: number, shot: string) {
  await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, width);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/2-7-${shot}-${width}.png`, fullPage: true });
}

test("FR-3, FR-14: log in as the test user and see the sample set on home and its page", async ({
  page,
}) => {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill("testbruker");
  await page.getByLabel("Passord", { exact: true }).fill("testpassord");
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);

  const cards = page.getByRole("main").getByRole("article");
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole("heading", { level: 3 })).toHaveText(
    "Eksempel: fornybar energi i Norge",
  );
  await expect(cards.getByText(SAMPLE_LABEL)).toBeVisible();
  await expect(cards.getByText(/^\d+ kort/)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [360, 1280]) await checkLayout(page, width, "testbruker-hjem");

  await page.setViewportSize({ width: 1280, height: 900 });
  await cards.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/studiesett\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Eksempel: fornybar energi i Norge",
  );
  await expect(page.getByText(SAMPLE_LABEL)).toBeVisible();
  // The sample label has one line only: no «Fordi ...» second line.
  await expect(page.getByText(/Fordi|ingen API-nøkkel/)).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [360, 1280]) await checkLayout(page, width, "testbruker-sett");
});

test("FR-3: a wrong password for the test user is refused like any other", async ({ page }) => {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill("testbruker");
  await page.getByLabel("Passord", { exact: true }).fill("feil-passord");
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page.getByText("Feil brukernavn eller passord.")).toBeVisible();
});
