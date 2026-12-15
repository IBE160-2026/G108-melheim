import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  createAccount,
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 3.1: the flashcard round at /studiesett/{id}/kort.

const PASSWORD = "hemmelig1";
const NOTES = readFileSync("/sample-notes/notat-nb.txt", "utf-8");

async function logIn(page: Page, name: string) {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
}

/** Make a set through the API with the page's own session; returns its id and card count. */
async function makeSet(page: Page, setName: string): Promise<{ id: string; count: number }> {
  const response = await page.request.post("/api/study-sets", {
    multipart: { name: setName, lang: "nb", text: NOTES },
  });
  expect(response.status()).toBe(202);
  const { id } = (await response.json()) as { id: string };
  await expect
    .poll(
      async () => (await (await page.request.get(`/api/study-sets/${id}/status`)).json()).status,
    )
    .toBe("ready");
  const detail = (await (await page.request.get(`/api/study-sets/${id}`)).json()) as {
    item_count: number;
  };
  return { id, count: detail.item_count };
}

/** Axe, no sideways scroll and a screenshot at 360 and 1280 px; ends at the width it began. */
async function checkLayout(page: Page, shot: string) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectMainFitsWidth(page, width);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/3-1-${shot}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize(start);
}

test("FR-21, FR-22, FR-26, NFR-9: a whole round by keyboard, with the end screen and a reload", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, count } = await makeSet(page, "Kortrunde-notater");

  // The entry points: the «Kort» button on home and the tile on the set page.
  await page.reload();
  const kort = page.getByRole("link", { name: "Kort: Kortrunde-notater" });
  await expect(kort).toHaveAttribute("href", `/studiesett/${id}/kort`);
  await page.goto(`/studiesett/${id}`);
  const tile = page.getByRole("link", { name: /Start kortrunde/ });
  await expect(tile).toContainText(`${count} kort · teller for rekken`);
  await checkLayout(page, "studiesett-med-flis");
  await tile.click();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}/kort$`));
  await expect(page).toHaveTitle("Kortrunde-notater – AI Study Buddy");

  // The first card: the front is one button, focused, and «Neste kort» is not in the page.
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(page.locator("p", { hasText: `Kort 1 av ${count}` })).toBeVisible();
  const front = page.locator("main button[aria-describedby]");
  await expect(front).toBeFocused();
  await expect(page.getByRole("button", { name: "Neste kort" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Avslutt runden" })).toBeVisible();
  await expect(page.getByText("Neste kommer når du har sett svaret.")).toBeVisible();
  await expect(page.locator("main button[aria-describedby] [lang]").first()).toHaveAttribute(
    "lang",
    "nb",
  );
  await checkLayout(page, "kort-forside");

  for (let i = 1; i <= count; i += 1) {
    await expect(page.locator("p", { hasText: `Kort ${i} av ${count}` })).toBeVisible();
    await expect(front).toBeFocused();
    await page.keyboard.press("Space");
    // After the turn focus is on the answer; Tab reaches «Neste kort» / «Fullfør runden».
    const answer = page.locator("main div[tabindex='-1'][lang='nb']");
    await expect(answer).toBeFocused();
    await expect(page.getByText("Sitat fra notatene dine")).toBeVisible();
    if (i === 1) await checkLayout(page, "kort-bakside");
    await page.keyboard.press("Tab");
    const forward = page.getByRole("button", {
      name: i === count ? "Fullfør runden" : "Neste kort",
    });
    await expect(forward).toBeFocused();
    if (i < count) await page.keyboard.press("Enter");
  }

  // The last card: one completion request, then the end screen with the URL flag.
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/completions")) posts.push(r.postData() ?? "");
  });
  await page.keyboard.press("Enter");
  const heading = page.getByRole("heading", { level: 1, name: "Runden er ferdig!" });
  await expect(heading).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}/kort\\?fullfort=1$`));
  expect(posts).toHaveLength(1);
  await expect(page.getByText("Sjekkpunkt nådd: i dag teller for rekken.")).toBeVisible();
  await expect(
    page.getByText("Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene."),
  ).toBeVisible();
  await expect(page.getByText("Laget uten KI")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Til hjem" })).toBeVisible();
  await checkLayout(page, "kort-ferdig");

  // A reload opens the set page and stores nothing new.
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kortrunde-notater");
  expect(posts).toHaveLength(1);
});

test("FR-21, UX-DR51: the leave dialog keeps «Fortsett» safe, and a reload starts at card 1", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, count } = await makeSet(page, "Avbrutt runde");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(`/studiesett/${id}/kort`);
  await expect(page.locator("p", { hasText: `Kort 1 av ${count}` })).toBeVisible();

  // Esc with no dialog open does nothing.
  await page.keyboard.press("Escape");
  await expect(page.locator("p", { hasText: `Kort 1 av ${count}` })).toBeVisible();

  // Go to card 2, then press ✕.
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Neste kort" }).click();
  await expect(page.locator("p", { hasText: `Kort 2 av ${count}` })).toBeVisible();
  const close = page.getByRole("button", { name: "Avslutt runden" });
  await close.click();
  const dialog = page.getByRole("dialog", { name: "Avslutte runden?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Ingenting blir lagret. Neste gang starter du på kort 1.");
  await expect(dialog.getByRole("button", { name: "Fortsett" })).toBeFocused();
  await expectNoAxeViolations(page);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    await page.screenshot({ path: `${screenshotDir}/3-1-avslutt-dialog-${width}.png` });
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(close).toBeFocused();
  await expect(page.locator("p", { hasText: `Kort 2 av ${count}` })).toBeVisible();

  // A reload leaves the round with no dialog; the next load starts at card 1.
  await page.reload();
  await expect(page.locator("p", { hasText: `Kort 1 av ${count}` })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // «Avslutt» leaves to the set page.
  await close.click();
  await dialog.getByRole("button", { name: "Avslutt", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
});

test("FR-26, NFR-11: a lost connection keeps the card and «Prøv igjen» sends the same attempt_id", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, count } = await makeSet(page, "Mistet nett");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(`/studiesett/${id}/kort`);

  const bodies: string[] = [];
  let fail = true;
  await page.route("**/api/study-sets/*/completions", async (route) => {
    bodies.push(route.request().postData() ?? "");
    if (fail) await route.abort("failed");
    else await route.continue();
  });

  for (let i = 1; i <= count; i += 1) {
    await expect(page.locator("main button[aria-describedby]")).toBeFocused();
    await page.keyboard.press("Space");
    const forward = page.getByRole("button", {
      name: i === count ? "Fullfør runden" : "Neste kort",
    });
    await forward.click();
  }
  const alert = page.getByRole("alert").filter({ hasText: "Fikk ikke kontakt med nettstedet." });
  await expect(alert).toHaveText("Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.");
  const retry = page.getByRole("button", { name: "Prøv igjen" });
  await expect(retry).toBeFocused();
  // The last card stays on screen.
  await expect(page.getByText("Sitat fra notatene dine")).toBeVisible();
  await checkLayout(page, "kort-ingen-kontakt");

  fail = false;
  await retry.click();
  await expect(page.getByRole("heading", { level: 1, name: "Runden er ferdig!" })).toBeVisible();
  expect(bodies).toHaveLength(2);
  expect(JSON.parse(bodies[0]).attempt_id).toBe(JSON.parse(bodies[1]).attempt_id);
  expect(JSON.parse(bodies[1]).kind).toBe("round");
});

test("FR-4, AD-5: another student's round is not found", async ({ page, request }) => {
  const a = newUsername();
  const b = newUsername();
  await createAccount(request, a, PASSWORD);
  await createAccount(request, b, PASSWORD);
  await logIn(page, a);
  const { id } = await makeSet(page, "Bare for A");
  const completion = {
    data: { attempt_id: "6f0c7c0e-52d2-4a43-9f2d-3c0b6b1e8a11", kind: "round" },
  };
  expect((await page.request.post(`/api/study-sets/${id}/completions`, completion)).status()).toBe(
    200,
  );

  await page.context().clearCookies();
  await logIn(page, b);
  await page.goto(`/studiesett/${id}/kort`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
  expect((await page.request.post(`/api/study-sets/${id}/completions`, completion)).status()).toBe(
    404,
  );
});

test("FR-4: a deleted set's round address gives not found, and a retry of a stored round still works", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id } = await makeSet(page, "Snart borte");
  const completion = {
    data: { attempt_id: "0b7d6c1e-3a9f-4c55-8f0e-5d2a7b9c1e22", kind: "round" },
  };
  const first = await page.request.post(`/api/study-sets/${id}/completions`, completion);
  expect(first.status()).toBe(200);
  expect((await page.request.delete(`/api/study-sets/${id}`)).status()).toBe(204);
  // The same round sent again after the delete returns the stored result.
  const again = await page.request.post(`/api/study-sets/${id}/completions`, completion);
  expect(again.status()).toBe(200);
  expect(await again.json()).toEqual(await first.json());

  await page.goto(`/studiesett/${id}/kort`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
});

test("AD-5: a set still being made sends the round address to the making screen", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id } = await makeSet(page, "Lages fortsatt");
  await page.route(`**/api/study-sets/${id}/status`, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        id,
        name: "Lages fortsatt",
        status: "making",
        ai_mode: false,
        created_at: new Date().toISOString(),
      }),
    }),
  );
  await page.route(`**/api/study-sets/${id}`, (route) =>
    route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "set_not_ready", field: null, params: null } }),
    }),
  );
  await page.goto(`/studiesett/${id}/kort`);
  await expect(page).toHaveURL(new RegExp(`/lager/${id}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
});
