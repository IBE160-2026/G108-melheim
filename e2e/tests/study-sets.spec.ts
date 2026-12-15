import { expect, test, type Page } from "@playwright/test";
import {
  createAccount,
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 2.6: study sets on home, and deleting them.

const PASSWORD = "hemmelig1";
const NOTES =
  "Mitokondriene lager energi i cellen. Cellekjernen inneholder arvestoffet til organismen. " +
  "Ribosomene bygger proteiner av aminosyrer. Kloroplastene fanger sollys i plantecellene. " +
  "Cellemembranen kontrollerer hva som slipper inn og ut.";

async function logIn(page: Page, name: string) {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
}

/** Make a set through the API with the page's own session; returns its id. */
async function makeSet(page: Page, setName: string): Promise<string> {
  const response = await page.request.post("/api/study-sets", {
    multipart: { name: setName, lang: "nb", text: NOTES },
  });
  expect(response.status()).toBe(202);
  const { id } = (await response.json()) as { id: string };
  // The set is made in the background: wait until it is ready.
  await expect
    .poll(
      async () => (await (await page.request.get(`/api/study-sets/${id}/status`)).json()).status,
    )
    .toBe("ready");
  return id;
}

async function checkLayout(page: Page, width: number, shot: string) {
  await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, width);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/2-6-${shot}-${width}.png`, fullPage: true });
}

test("FR-28, UX-DR8: home lists the student's sets, newest first, with name, meta and label", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await expect(page.getByRole("heading", { name: "Første steg: notatene dine" })).toBeVisible();
  const first = await makeSet(page, "Eldste notater");
  await makeSet(page, "Nyeste notater");
  await page.reload();

  const cards = page.getByRole("main").getByRole("article");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0).getByRole("heading", { level: 3 })).toHaveText("Nyeste notater");
  await expect(cards.nth(1).getByRole("heading", { level: 3 })).toHaveText("Eldste notater");
  await expect(cards.first().getByText(/^\d+ kort · \d+\. [a-zæøå]+$/)).toBeVisible();
  await expect(cards.first().getByText("Laget uten KI (testmodus).")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Første steg: notatene dine" })).toHaveCount(0);

  for (const width of [360, 1280]) await checkLayout(page, width, "hjem-med-sett");

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByRole("heading", { level: 2, name: /Studiesettene dine/ })).toHaveText(
    "Studiesettene dine · 2 studiesett. Nyeste først.",
  );
  await expect(page.getByRole("link", { name: "Legg til notater" })).toBeVisible();
  await expect(page.getByText("Laget av KI? Sjekk sitatet før du stoler på svaret.")).toBeVisible();
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(page.getByRole("link", { name: "Legg til", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Legg til notater" })).toBeHidden();

  await cards.nth(1).getByRole("link", { name: "Eldste notater", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${first}$`));
});

test("FR-4: another student's sets are not on home, and their page is not found", async ({
  page,
  request,
}) => {
  const a = newUsername();
  const b = newUsername();
  await createAccount(request, a, PASSWORD);
  await createAccount(request, b, PASSWORD);
  await logIn(page, a);
  const setId = await makeSet(page, "Bare for A");

  // Log A out by dropping the cookie, then log in as B in the same browser.
  await page.context().clearCookies();
  await logIn(page, b);
  await expect(page.getByText("Bare for A")).toHaveCount(0);
  await page.goto(`/studiesett/${setId}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
  expect((await page.request.delete(`/api/study-sets/${setId}`)).status()).toBe(404);
});

test("FR-29, NFR-9, NFR-11: delete a set from its page with the dialog, keyboard and axe", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const id = await makeSet(page, "Notater som skal bort");
  await makeSet(page, "Notater som blir");
  await page.goto(`/studiesett/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Notater som skal bort");

  const open = page.getByRole("button", { name: "Slett studiesett" });
  await open.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Slette studiesettet?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    /«Notater som skal bort», notatene og de \d+ kortene blir slettet for godt\./,
  );
  await expect(dialog).toContainText("Du beholder XP og rekken.");
  // Focus starts on «Avbryt».
  await expect(dialog.getByRole("button", { name: "Avbryt" })).toBeFocused();
  const box = await dialog.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(440);
  await expectNoAxeViolations(page);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    await page.screenshot({ path: `${screenshotDir}/2-6-slett-dialog-${width}.png` });
    const b = await dialog.boundingBox();
    if (width === 360) expect(b!.x).toBeGreaterThanOrEqual(16);
  }

  // Tab stays inside the dialog.
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Slett", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Avbryt" })).toBeFocused();

  // Esc closes with no change and focus returns to «Slett studiesett».
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  expect((await page.request.get(`/api/study-sets/${id}`)).status()).toBe(200);

  // «Avbryt» does the same.
  await open.click();
  await dialog.getByRole("button", { name: "Avbryt" }).click();
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();

  // Confirm: a double click still deletes once.
  await open.click();
  let deleteRequests = 0;
  page.on("request", (r) => {
    if (r.method() === "DELETE") deleteRequests += 1;
  });
  await dialog.getByRole("button", { name: "Slett", exact: true }).dblclick();
  await expect(page).toHaveURL(/\/$/);
  expect(deleteRequests).toBe(1);
  const notice = page.getByRole("status").filter({ hasText: "er slettet." });
  await expect(notice).toHaveText("«Notater som skal bort» er slettet.");
  await expect(notice).toBeFocused();
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Notater som blir")).toBeVisible();
  for (const width of [360, 1280]) await checkLayout(page, width, "hjem-etter-sletting");

  // Gone from the server, and a reload does not show the notice again.
  expect((await page.request.get(`/api/study-sets/${id}`)).status()).toBe(404);
  expect((await page.request.delete(`/api/study-sets/${id}`)).status()).toBe(404);
  await page.reload();
  await expect(page.getByText("er slettet.")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hjem");
});

test("FR-29: deleting the last set shows the notice above the empty state", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const id = await makeSet(page, "Eneste");
  await page.goto(`/studiesett/${id}`);
  await page.getByRole("button", { name: "Slett studiesett" }).click();
  await page.getByRole("button", { name: "Slett", exact: true }).click();
  await expect(page.getByText("«Eneste» er slettet.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Første steg: notatene dine" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("NFR-11: a set deleted in another tab gives home with the notice, not a crash", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const id = await makeSet(page, "Dobbel");
  await page.goto(`/studiesett/${id}`);
  await page.getByRole("button", { name: "Slett studiesett" }).click();
  await page.request.delete(`/api/study-sets/${id}`);
  await page.getByRole("button", { name: "Slett", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("«Dobbel» er slettet.")).toBeVisible();
});

test("NFR-11: a server error on delete shows a message in the dialog and keeps the set", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const id = await makeSet(page, "Feiler");
  await page.goto(`/studiesett/${id}`);
  await page.route(`**/api/study-sets/${id}`, (route) =>
    route.request().method() === "DELETE"
      ? route.fulfill({
          status: 500,
          json: { error: { code: "server_error", field: null, params: null } },
        })
      : route.fallback(),
  );
  await page.getByRole("button", { name: "Slett studiesett" }).click();
  await page.getByRole("button", { name: "Slett", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).not.toBeEmpty();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
  await expectNoAxeViolations(page);
});

test("NFR-11: if the list cannot be loaded, home shows a message and «Prøv igjen» loads it", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await makeSet(page, "Kommer tilbake");
  await page.route("**/api/study-sets", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({
          status: 500,
          json: { error: { code: "server_error", field: null, params: null } },
        })
      : route.fallback(),
  );
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Noe gikk galt hos oss.");
  await expectNoAxeViolations(page);
  await page.unroute("**/api/study-sets");
  await page.getByRole("button", { name: "Prøv igjen" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Kommer tilbake" })).toBeVisible();
});

test("NFR-11: «Avbryt» and Esc do nothing while the delete runs", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const id = await makeSet(page, "Treg sletting");
  await page.goto(`/studiesett/${id}`);
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(`**/api/study-sets/${id}`, async (route) => {
    if (route.request().method() !== "DELETE") return route.fallback();
    await held;
    return route.fallback();
  });
  await page.getByRole("button", { name: "Slett studiesett" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Slett", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Sletter …" })).toBeVisible();
  await dialog.getByRole("button", { name: "Avbryt" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  release();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("«Treg sletting» er slettet.")).toBeVisible();
});
