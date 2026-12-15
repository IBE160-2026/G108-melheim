import { expect, test, type Page } from "@playwright/test";
import {
  createAccount,
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 1.4: /logg-inn replaces the start page from Story 1.2 as the first
// page a visitor sees, so the 1.2 checks (tokens, fonts, focus ring) live here.

const PASSWORD = "hemmelig1";
const username = (page: Page) => page.getByLabel("Brukernavn");
const password = (page: Page) => page.getByLabel("Passord", { exact: true });
const submit = (page: Page) => page.getByRole("button", { name: /Logg inn|Logger inn/ });
const formAlert = (page: Page) => page.getByRole("main").getByRole("alert");

async function openLogIn(page: Page, path = "/logg-inn") {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

async function logIn(page: Page, name: string, pass = PASSWORD) {
  await openLogIn(page);
  await username(page).fill(name);
  await password(page).fill(pass);
  await submit(page).click();
}

async function expectWrongCredentialsPattern(page: Page, text: string) {
  await expect(username(page)).toBeFocused();
  await expect(formAlert(page)).toHaveText(text);
  for (const field of [username(page), password(page)]) {
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(text);
  }
}

for (const width of [360, 1280]) {
  test(`NFR-9, UX-DR35: log-in at ${width} px has 0 axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    await openLogIn(page);

    await expect(page).toHaveTitle("Logg inn – AI Study Buddy");
    await expect(page.locator("html")).toHaveAttribute("lang", "nb");
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("AI Study Buddy");
    await expect(
      page.getByText("Notatene dine blir kort og quiz. Øv fem minutter, samle XP."),
    ).toBeVisible();
    await expect(page.getByText("Ingen e-post. Bare brukernavn og passord.")).toBeVisible();
    await expect(username(page)).toHaveAttribute("autocomplete", "username");
    await expect(password(page)).toHaveAttribute("autocomplete", "current-password");
    // No HUD and no «Logg ut» on a logged-out page.
    await expect(page.getByRole("button", { name: "Logg ut" })).toHaveCount(0);
    const signUp = page.getByRole("link", { name: "Lag en konto" });
    const box = await signUp.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/1-4-logg-inn-${width}.png`, fullPage: true });

    // Empty form: caught without a request, same pattern as a wrong password.
    await submit(page).click();
    await expectWrongCredentialsPattern(page, "Skriv inn brukernavn og passord.");
    await expectNoAxeViolations(page);
    await page.screenshot({
      path: `${screenshotDir}/1-4-logg-inn-feil-${width}.png`,
      fullPage: true,
    });
  });
}

test("UX-DR33: the intro chips are hidden from screen readers and not focusable", async ({
  page,
}) => {
  await openLogIn(page);
  const chips = page.locator("ul[aria-hidden='true']");
  await expect(chips).toHaveText(/XP.*Rekke.*Sjekkpunkt/);
  await expect(chips.locator("a, button, [tabindex]")).toHaveCount(0);
});

test("FR-2: log in, see home, log out, and back shows no student data", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);

  await logIn(page, `  ${name.toUpperCase()} `);
  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle("Hjem – AI Study Buddy");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hjem");
  await expect(page.getByText(`Du er logget inn som ${name}.`)).toBeVisible();
  await expect(page.locator("header")).toHaveCount(1);

  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/1-4-hjem-${width}.png`, fullPage: true });
  }

  // A reload keeps the student logged in (the cookie lasts 30 days).
  await page.reload();
  await expect(page.getByText(`Du er logget inn som ${name}.`)).toBeVisible();

  await page.getByRole("button", { name: "Logg ut" }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
  expect((await page.context().cookies()).map((cookie) => cookie.name)).not.toContain("session");

  await page.goBack();
  await expect(page).toHaveURL(/\/logg-inn/);
  await expect(page.getByText(`Du er logget inn som ${name}.`)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("AI Study Buddy");
});

test("FR-2: wrong password and unknown username show the same message", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);

  await logIn(page, name, "feil-passord");
  await expectWrongCredentialsPattern(page, "Feil brukernavn eller passord.");
  await expect(username(page)).toHaveValue(name);
  await expect(password(page)).toHaveValue("");
  // The global 401 rule does not apply to log-in: still on the same page.
  await expect(page).toHaveURL(/\/logg-inn$/);

  await logIn(page, "finnes_ikke_" + name, PASSWORD);
  await expectWrongCredentialsPattern(page, "Feil brukernavn eller passord.");
});

test("FR-2: an empty field makes no request", async ({ page }) => {
  let posts = 0;
  page.on("request", (req) => {
    if (req.method() === "POST" && req.url().endsWith("/api/auth/login")) posts += 1;
  });
  await openLogIn(page);
  await username(page).fill("sara_n");
  await submit(page).click();
  await expectWrongCredentialsPattern(page, "Skriv inn brukernavn og passord.");
  expect(posts).toBe(0);
});

test("NFR-11: a double click logs in once", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  let posts = 0;
  page.on("request", (req) => {
    if (req.method() === "POST" && req.url().endsWith("/api/auth/login")) posts += 1;
  });
  await openLogIn(page);
  await username(page).fill(name);
  await password(page).fill(PASSWORD);
  await submit(page).dblclick();
  await expect(page).toHaveURL(/\/$/);
  expect(posts).toBe(1);
});

test("NFR-11: the busy button reads «Logger inn …» and is aria-disabled", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/auth/login", async (route) => {
    await held;
    await route.continue();
  });
  await logIn(page, name);
  const busy = page.getByRole("button", { name: "Logger inn …" });
  await expect(busy).toHaveAttribute("aria-disabled", "true");
  await expect(busy).not.toHaveAttribute("disabled");
  release();
  await expect(page).toHaveURL(/\/$/);
});

test("NFR-11: a lost connection shows a message and marks no field", async ({ page }) => {
  await page.route("**/api/auth/login", (route) => route.abort());
  await logIn(page, "sara_n");
  await expect(formAlert(page)).toHaveText(
    "Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.",
  );
  await expect(username(page)).not.toHaveAttribute("aria-invalid", "true");
});

test("AD-11: a protected page without a cookie goes to /logg-inn", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/logg-inn$/);
  // A fresh visitor is not told that a session ended.
  await expect(page.getByText("Du er logget ut. Logg inn for å fortsette.")).toHaveCount(0);
});

test("UX-DR53: a stale cookie ends on /logg-inn?utlopt=1 with the session-ended text", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.context().addCookies([{ name: "session", value: "stale-token", url: baseURL! }]);
  await page.goto("/");
  await expect(page).toHaveURL(/\/logg-inn\?utlopt=1$/);
  await expect(page.getByRole("status")).toHaveText("Du er logget ut. Logg inn for å fortsette.");
  // The note goes at the first submit, so it never competes with a log-in error.
  await submit(page).click();
  await expect(page.getByText("Du er logget ut. Logg inn for å fortsette.")).toHaveCount(0);
  // The backend cleared the stale cookie, so there is no redirect loop.
  expect((await page.context().cookies()).map((cookie) => cookie.name)).not.toContain("session");
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-4-logg-inn-utlopt-360.png`, fullPage: true });
});

test("NFR-11: a failed log-out shows a message and keeps the student on home", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await expect(page.getByText(`Du er logget inn som ${name}.`)).toBeVisible();

  await page.route("**/api/auth/logout", (route) => route.abort());
  await page.getByRole("button", { name: "Logg ut" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.",
  );
  await expect(page).toHaveURL(/\/$/);
  // Not busy any more: a second press works once the connection is back.
  await page.unroute("**/api/auth/logout");
  await page.getByRole("button", { name: "Logg ut" }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
});

test("NFR-11: a server error on the logged-in check shows a message, no data", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await expect(page).toHaveURL(/\/$/);

  const body = { error: { code: "server_error", field: null, params: null } };
  await page.route("**/api/me", (route) => route.fulfill({ status: 500, json: body }));
  await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Noe gikk galt hos oss. Det var ikke din feil. Prøv igjen, eller gå til hjem.",
  );
  await expect(page.getByText(`Du er logget inn som ${name}.`)).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
});

test("AD-11: the log-in page sends a logged-in student home", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/logg-inn");
  await expect(page).toHaveURL(/\/$/);
});

test("FR-1: the log-in page links to sign-up, and sign-up back to log-in", async ({ page }) => {
  await openLogIn(page);
  await page.getByRole("link", { name: "Lag en konto" }).click();
  await expect(page).toHaveURL(/\/registrer$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lag en konto");
  await page.getByRole("link", { name: "Logg inn" }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
});

test("UX-DR1, NFR-12: log-in uses the tokens on bg with ink text", async ({ page }) => {
  await openLogIn(page);
  const body = page.locator("body");
  await expect(body).toHaveCSS("background-color", "rgb(16, 20, 25)");
  await expect(body).toHaveCSS("color", "rgb(246, 241, 231)");
});

test("NFR-8: reflows at 320 CSS px with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openLogIn(page);
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, 320);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-4-logg-inn-320.png`, fullPage: true });
});

test("NFR-8: works at 200% zoom (1280 px window) with no sideways scroll", async ({ browser }) => {
  // Browser zoom at 200 % in a 1280 px window lays the page out in 640 CSS px
  // at device scale 2, which is what this context emulates.
  const context = await browser.newContext({
    viewport: { width: 640, height: 450 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await openLogIn(page);
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, 640);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-4-logg-inn-zoom200.png`, fullPage: true });
  await context.close();
});

test("UX-DR58: keyboard focus shows the 3 px focus ring with a 4 px gap", async ({ page }) => {
  await openLogIn(page);
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "AI Study Buddy" });
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-style", "solid");
  await expect(link).toHaveCSS("outline-width", "3px");
  await expect(link).toHaveCSS("outline-color", "rgb(143, 211, 255)");
  await expect(link).toHaveCSS("outline-offset", "4px");
});

test("NFR-9: the whole log-in form works by keyboard", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await openLogIn(page);
  await username(page).focus();
  await page.keyboard.type(name);
  await page.keyboard.press("Tab");
  await expect(password(page)).toBeFocused();
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Vis passord" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(submit(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/$/);
  // «Logg ut» is reachable by keyboard too.
  await page.getByRole("button", { name: "Logg ut" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/logg-inn$/);
});

test("UX-DR2, NFR-6: fonts load from the site itself, with no outside requests", async ({
  page,
  baseURL,
}) => {
  const origins = new Set<string>();
  page.on("request", (req) => origins.add(new URL(req.url()).origin));
  await openLogIn(page);

  // Rubik 500 (body) and 800 (heading) must come from /fonts/. Other faces
  // load only when a page uses them, so they are not listed here.
  const loaded = await page.evaluate(() =>
    [...document.fonts]
      .filter((face) => face.status === "loaded")
      .map((face) => `${face.family.replace(/"/g, "")} ${face.weight}`),
  );
  expect(loaded).toEqual(expect.arrayContaining(["Rubik 500", "Rubik 800"]));
  expect([...origins]).toEqual([new URL(baseURL!).origin]);
});
