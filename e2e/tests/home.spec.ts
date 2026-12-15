import { expect, test, type Page } from "@playwright/test";
import {
  createAccount,
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 1.5: home with the empty state, the desktop top bar, the not-found
// page and the crash fallback.

const PASSWORD = "hemmelig1";
const emptyHeading = (page: Page) =>
  page.getByRole("heading", { name: "Første steg: notatene dine" });

async function logIn(page: Page, name: string) {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(emptyHeading(page)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function checkLayout(page: Page, width: number, shot: string) {
  await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, width);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-5-${shot}-${width}.png`, fullPage: true });
}

test("FR-28, UX-DR37, NFR-11: log in, see the empty state, open an unknown address and go home", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);

  await expect(page).toHaveTitle("Hjem – AI Study Buddy");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hjem");
  await expect(
    page.getByText(
      "Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet fra notatene det bygger på.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
    /Legg til notater\s*PDF med tekst eller innlimt tekst/,
    /Øv med kort eller quiz\s*Fem minutter holder/,
    /Samle XP og bygg rekke\s*10 XP per riktig quizsvar/,
  ]);
  // One link, to add notes (Story 2.1); no button and no HUD numbers yet (Story 3.4).
  await expect(page.getByRole("main").getByRole("link")).toHaveText(["Legg til notater"]);
  await expect(page.getByRole("main").getByRole("button")).toHaveCount(0);

  for (const width of [360, 1280]) await checkLayout(page, width, "hjem");

  await page.goto("/finnes-ikke/heller-ikke");
  await expect(page).toHaveTitle("Fant ikke siden – AI Study Buddy");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Vi finner ikke denne siden.");
  await expect(heading).toBeFocused();
  await expect(page.getByText("Adressen finnes ikke, eller siden er ikke din.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Til hjem" })).toBeVisible();
  // No «Logg ut» and no student data on the not-found page.
  await expect(page.getByRole("button", { name: "Logg ut" })).toHaveCount(0);
  await expect(page.getByText(name)).toHaveCount(0);

  for (const width of [360, 1280]) await checkLayout(page, width, "ikke-funnet");

  await page.getByRole("link", { name: "Til hjem" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(emptyHeading(page)).toBeVisible();
});

test("UX-DR13: the desktop top bar shows the username and «Logg ut»; the phone header has no username", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await page.setViewportSize({ width: 1280, height: 900 });
  await logIn(page, name);

  const header = page.locator("header");
  await expect(header.getByText(name, { exact: true })).toBeVisible();
  await expect(header.getByRole("button", { name: "Logg ut" })).toBeVisible();
  await expect(header.getByRole("link", { name: "AI Study Buddy" })).toHaveAttribute("href", "/");
  const bar = await header.boundingBox();
  expect(bar!.height).toBeGreaterThanOrEqual(84);

  await page.setViewportSize({ width: 360, height: 780 });
  await expect(header.getByText(name, { exact: true })).toBeHidden();
  await expect(header.getByRole("button", { name: "Logg ut" })).toBeVisible();
});

test("UX-DR52: a logged-out visitor sees not-found with «Til innlogging»", async ({ page }) => {
  await page.goto("/finnes-ikke");
  await expect(page).toHaveURL(/\/finnes-ikke$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
  const toLogIn = page.getByRole("link", { name: "Til innlogging" });
  await expect(toLogIn).toBeVisible();
  await expect(page.getByRole("link", { name: "Til hjem" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Logg ut" })).toHaveCount(0);
  for (const width of [360, 1280]) await checkLayout(page, width, "ikke-funnet-utlogget");

  await toLogIn.click();
  await expect(page).toHaveURL(/\/logg-inn$/);

  // Home itself still needs a session.
  await page.goto("/");
  await expect(page).toHaveURL(/\/logg-inn$/);
});

test("NFR-11: a server error on home shows the crash page; «Prøv igjen» loads home", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);

  const body = { error: { code: "server_error", field: null, params: null } };
  await page.route("**/api/me", (route) => route.fulfill({ status: 500, json: body }));
  await page.reload();
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Noe gikk galt hos oss.");
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle("Noe gikk galt – AI Study Buddy");
  await expect(
    page.getByText("Det var ikke din feil. Prøv igjen, eller gå til hjem."),
  ).toBeVisible();
  // A plain link with a full page load: a client route change to / would not check again.
  await expect(page.getByRole("link", { name: "Til hjem" })).toHaveAttribute("href", "/");
  await expect(page.getByText(name)).toHaveCount(0);
  await expect(emptyHeading(page)).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/server_error|\/api|Error/);
  for (const width of [360, 1280]) await checkLayout(page, width, "feil");

  await page.unroute("**/api/me");
  // Keyboard: Tab from the focused heading reaches «Prøv igjen».
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Prøv igjen" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(emptyHeading(page)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle("Hjem – AI Study Buddy");
  // The pressed button is gone, so focus moves to the page heading.
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("NFR-11: «Til hjem» on the crash page loads home again", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await page.route("**/api/me", (route) => route.fulfill({ status: 500, json: {} }));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Noe gikk galt hos oss.");
  await page.unroute("**/api/me");
  await page.getByRole("link", { name: "Til hjem" }).click();
  await expect(emptyHeading(page)).toBeVisible();
});

test("NFR-11: if the session check fails, not-found still offers «Til hjem»", async ({ page }) => {
  await page.route("**/api/me", (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto("/finnes-ikke");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
  await expect(page.getByRole("link", { name: "Til hjem" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Til innlogging" })).toHaveCount(0);
});

test("NFR-11: a lost connection on home shows the connection message", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);

  await page.route("**/api/me", (route) => route.abort());
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Fikk ikke kontakt med nettstedet.",
  );
  await expect(page.getByText("Sjekk nettet og prøv igjen.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Prøv igjen" })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.unroute("**/api/me");
  await page.getByRole("button", { name: "Prøv igjen" }).click();
  await expect(emptyHeading(page)).toBeVisible();
});
