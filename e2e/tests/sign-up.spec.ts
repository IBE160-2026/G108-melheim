import { expect, test, type Page } from "@playwright/test";
import {
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

const username = (page: Page) => page.getByLabel("Brukernavn");
const password = (page: Page) => page.getByLabel("Passord", { exact: true });
const confirm = (page: Page) => page.getByLabel("Bekreft passord");
const submit = (page: Page) => page.getByRole("button", { name: /Lag konto|Lager konto/ });

async function openSignUp(page: Page) {
  await page.goto("/registrer");
  await page.evaluate(() => document.fonts.ready);
}

async function fill(page: Page, name: string, pass: string, again = pass) {
  await username(page).fill(name);
  await password(page).fill(pass);
  await confirm(page).fill(again);
}

for (const width of [360, 1280]) {
  test(`NFR-9, UX-DR65: sign-up at ${width} px has 0 axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    await openSignUp(page);

    await expect(page).toHaveTitle("Lag en konto – AI Study Buddy");
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lag en konto");
    await expect(page.getByText("Ingen e-post. Bare brukernavn og passord.")).toBeVisible();
    await expect(username(page)).toHaveAttribute("autocomplete", "username");
    await expect(password(page)).toHaveAttribute("autocomplete", "new-password");
    await expect(confirm(page)).toHaveAttribute("autocomplete", "new-password");
    await expect(page.getByRole("button", { name: "Vis passord" })).toHaveCount(2);
    await expect(page.getByText("Du blir logget inn med en gang.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Logg inn" })).toHaveAttribute("href", "/logg-inn");
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/1-4-registrer-${width}.png`, fullPage: true });

    // Error state: an empty form gives the username message, never a crash page.
    await submit(page).click();
    await expect(username(page)).toBeFocused();
    await expect(username(page)).toHaveAttribute("aria-invalid", "true");
    await expect(username(page)).toHaveAccessibleDescription(
      /Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _\./,
    );
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectNoAxeViolations(page);
    await page.screenshot({
      path: `${screenshotDir}/1-4-registrer-feil-${width}.png`,
      fullPage: true,
    });
  });
}

test("FR-1: valid sign-up creates the account and lands home logged in", async ({ page }) => {
  const name = newUsername();
  await openSignUp(page);
  await fill(page, `  ${name} `, "hemmelig1");
  await submit(page).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle("Hjem – AI Study Buddy");
  await expect(page.getByRole("heading", { name: "Første steg: notatene dine" })).toBeVisible();

  // Logged in, the sign-up page sends the student home (AD-11).
  await page.goto("/registrer");
  await expect(page).toHaveURL(/\/$/);

  // The same name in other letter case is taken; the username is kept.
  await page.context().clearCookies();
  await openSignUp(page);
  await fill(page, name.toUpperCase(), "hemmelig1");
  await submit(page).click();
  await expect(username(page)).toBeFocused();
  await expect(page.getByText("Brukernavnet er tatt. Velg et annet.")).toBeVisible();
  await expect(username(page)).toHaveValue(name.toUpperCase());
  await expect(password(page)).toHaveValue("");
  await expect(confirm(page)).toHaveValue("");
});

test("FR-1: different passwords show the error under the confirm field", async ({ page }) => {
  await openSignUp(page);
  await fill(page, newUsername(), "hemmelig1", "hemmelig2");
  await submit(page).click();
  await expect(confirm(page)).toBeFocused();
  await expect(confirm(page)).toHaveAttribute("aria-invalid", "true");
  await expect(confirm(page)).toHaveAccessibleDescription(
    "Passordene er ikke like. Skriv det samme passordet i begge feltene.",
  );
  await expect(password(page)).not.toHaveAttribute("aria-invalid", "true");
  await expect(password(page)).toHaveValue("");
});

test("FR-1: a short password and a too long one show their texts", async ({ page }) => {
  await openSignUp(page);
  await fill(page, newUsername(), "kort");
  await submit(page).click();
  await expect(password(page)).toBeFocused();
  await expect(page.getByText("Passordet må ha minst 8 tegn.")).toBeVisible();

  await fill(page, newUsername(), "æ".repeat(37));
  await submit(page).click();
  await expect(password(page)).toBeFocused();
  await expect(
    page.getByText("Passordet er for langt. Bruk høyst 72 tegn. Æ, ø og å teller som to."),
  ).toBeVisible();
});

test("NFR-11: a double click makes one request and one account", async ({ page }) => {
  let posts = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/auth/register")) posts += 1;
  });
  await openSignUp(page);
  await fill(page, newUsername(), "hemmelig1");
  await submit(page).dblclick();
  await expect(page).toHaveURL(/\/$/);
  expect(posts).toBe(1);
});

test("NFR-11: the busy button reads «Lager konto …» and is aria-disabled", async ({ page }) => {
  // Hold the request so the busy state can be seen.
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/auth/register", async (route) => {
    await held;
    await route.continue();
  });
  await openSignUp(page);
  await fill(page, newUsername(), "hemmelig1");
  await submit(page).click();
  const busy = page.getByRole("button", { name: "Lager konto …" });
  await expect(busy).toHaveAttribute("aria-disabled", "true");
  await expect(busy).not.toHaveAttribute("disabled");
  await expect(busy).toBeFocused();
  release();
  await expect(page).toHaveURL(/\/$/);
});

test("NFR-11: a very long username gives a message, not a crash", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await openSignUp(page);
  await fill(page, "x".repeat(500), "hemmelig1");
  await submit(page).click();
  await expect(username(page)).toBeFocused();
  await expect(
    page.getByText("Brukernavnet må ha 3–30 tegn: bokstaver, tall, - og _."),
  ).toBeVisible();
  expect(await sidewaysOverflow(page)).toBe(0);
});

test("NFR-11: a lost connection shows a message above the button", async ({ page }) => {
  await page.route("**/api/auth/register", (route) => route.abort());
  await openSignUp(page);
  await fill(page, newUsername(), "hemmelig1");
  await submit(page).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.",
  );
  await expect(password(page)).toHaveValue("");
});

test("UX-DR18: the password toggle shows and hides, and focus stays on it", async ({ page }) => {
  await openSignUp(page);
  await password(page).fill("hemmelig1");
  const toggle = page.getByRole("button", { name: "Vis passord" }).first();
  await toggle.click();
  await expect(password(page)).toHaveAttribute("type", "text");
  const hide = page.getByRole("button", { name: "Skjul passord" });
  await expect(hide).toBeFocused();
  await hide.click();
  await expect(password(page)).toHaveAttribute("type", "password");
});

test("UX-DR18: both password fields go back to hidden after submit", async ({ page }) => {
  await openSignUp(page);
  await fill(page, newUsername(), "hemmelig1", "hemmelig2");
  await page.getByRole("button", { name: "Vis passord" }).first().click();
  await page.getByRole("button", { name: "Vis passord" }).click();
  await expect(password(page)).toHaveAttribute("type", "text");
  await expect(confirm(page)).toHaveAttribute("type", "text");
  await submit(page).click();
  await expect(confirm(page)).toBeFocused();
  await expect(password(page)).toHaveAttribute("type", "password");
  await expect(confirm(page)).toHaveAttribute("type", "password");
  await expect(page.getByRole("button", { name: "Vis passord" })).toHaveCount(2);
});

test("NFR-11: the form-level alert region is in the page before any message", async ({ page }) => {
  await openSignUp(page);
  // The region is in the accessibility tree before any message is put in it.
  await expect(page.getByRole("main").getByRole("alert")).toBeAttached();
  await expect(page.getByRole("main").getByRole("alert")).not.toHaveCSS("display", "none");
});

test("NFR-9, UX-DR58: keyboard reaches every control in reading order with a focus ring", async ({
  page,
}) => {
  await openSignUp(page);
  const order = [
    page.getByRole("link", { name: "AI Study Buddy" }),
    page.getByRole("link", { name: "Logg inn" }),
    username(page),
    password(page),
    page.getByRole("button", { name: "Vis passord" }).first(),
    confirm(page),
    page.getByRole("button", { name: "Vis passord" }).last(),
    submit(page),
  ];
  for (const control of order) {
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
  }
  // The primary button's ring sits outside its 4 × 5 px shadow: 5 + 4 = 9 px.
  await expect(submit(page)).toHaveCSS("outline-width", "3px");
  await expect(submit(page)).toHaveCSS("outline-color", "rgb(143, 211, 255)");
  await expect(submit(page)).toHaveCSS("outline-offset", "9px");

  // Enter in a field sends the form.
  await username(page).focus();
  await page.keyboard.press("Enter");
  await expect(username(page)).toHaveAttribute("aria-invalid", "true");
});

test("NFR-9: touch targets are at least 44 × 44 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await openSignUp(page);
  const controls = page.locator("main button, main input");
  for (const box of await controls.evaluateAll((elements) =>
    elements.map((el) => el.getBoundingClientRect()),
  )) {
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

test("NFR-8: sign-up reflows at 320 CSS px with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openSignUp(page);
  await submit(page).click();
  await expect(username(page)).toHaveAttribute("aria-invalid", "true");
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, 320);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-4-registrer-320.png`, fullPage: true });
});

test("NFR-8: sign-up works at 200% zoom (1280 px window)", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 640, height: 450 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await openSignUp(page);
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, 640);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-4-registrer-zoom200.png`, fullPage: true });
  await context.close();
});
