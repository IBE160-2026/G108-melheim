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

// Story 3.2: the quiz at /studiesett/{id}/quiz.

const PASSWORD = "hemmelig1";
const NOTES = readFileSync("/sample-notes/notat-nb.txt", "utf-8");

type Item = { question: string; options: string[]; correct_index: number };

async function logIn(page: Page, name: string) {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
}

/** Make a set through the API with the page's own session; returns its id and items. */
async function makeSet(page: Page, setName: string): Promise<{ id: string; items: Item[] }> {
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
    items: Item[];
  };
  return { id, items: detail.items };
}

/** Axe, no sideways scroll and a screenshot at 360 and 1280 px; ends at the width it began. */
async function checkLayout(page: Page, shot: string) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectMainFitsWidth(page, width);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/3-2-${shot}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize(start);
}

test("FR-23, NFR-9: a whole quiz by keyboard, right and wrong, with the entry points", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, items } = await makeSet(page, "Quiz-notater");
  const count = items.length;

  // The entry points: «Quiz» on home and the tile on the set page.
  await page.reload();
  await expect(page.getByRole("link", { name: "Quiz: Quiz-notater" })).toHaveAttribute(
    "href",
    `/studiesett/${id}/quiz`,
  );
  await checkLayout(page, "hjem-med-quiz");
  await page.goto(`/studiesett/${id}`);
  const tile = page.getByRole("link", { name: /Start quiz/ });
  await expect(tile).toContainText(`${count} spørsmål · 10 XP per riktig svar`);
  await checkLayout(page, "studiesett-med-quiz");
  await tile.click();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}/quiz$`));
  await expect(page).toHaveTitle("Quiz-notater – AI Study Buddy");

  await page.setViewportSize({ width: 360, height: 780 });
  // The quiz stores nothing in this story: no completion request may be sent.
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/completions")) posts.push(r.url());
  });
  const question = page.locator("main h2[tabindex='-1']").first();
  const group = page.getByRole("group");
  const live = page.locator("[aria-live='polite']");
  const evidence = page.getByText("Sitat fra notatene dine");

  for (let i = 0; i < count; i += 1) {
    const item = items[i];
    // Focus is on the question; the three options come in the stored order.
    await expect(question).toBeFocused();
    await expect(question).toContainText(`Spørsmål ${i + 1} av ${count}:`);
    await expect(question).toContainText(item.question);
    await expect(page.getByText("Velg ett svar. Du kan ikke endre det etterpå.")).toBeVisible();
    const buttons = group.getByRole("button");
    await expect(buttons).toHaveCount(3);
    for (let o = 0; o < 3; o += 1) await expect(buttons.nth(o)).toContainText(item.options[o]);
    await expect(group.locator("[lang='nb']").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Neste spørsmål|Se resultatet/ })).toHaveCount(0);
    await expect(evidence).toHaveCount(0);
    if (i === 0) await checkLayout(page, "sporsmal");

    // Even questions: the right answer; odd: a wrong one. Tab to the option, press Enter.
    const wrong = (item.correct_index + 1) % 3;
    const target = i % 2 === 0 ? item.correct_index : wrong;
    for (let t = 0; t <= target + 1; t += 1) {
      await page.keyboard.press("Tab");
      // Skip the close button and the first stop; stop when the wanted option has focus.
      if (await buttons.nth(target).evaluate((el) => el === document.activeElement)) break;
    }
    await expect(buttons.nth(target)).toBeFocused();
    await page.keyboard.press("Enter");

    // Locked, never removed; focus stays on the picked option.
    await expect(buttons.nth(target)).toBeFocused();
    for (let o = 0; o < 3; o += 1)
      await expect(buttons.nth(o)).toHaveAttribute("aria-disabled", "true");
    await expect(buttons.nth(item.correct_index)).toContainText("Riktig");
    if (i % 2 === 0) {
      await expect(buttons.nth(target)).toContainText("Riktig – ditt svar");
      await expect(live).toHaveText("Riktig.");
    } else {
      await expect(buttons.nth(target)).toContainText("Feil – ditt svar");
      await expect(buttons.nth(item.correct_index)).toContainText("Riktig svar");
      await expect(live).toHaveText(`Feil. Riktig svar er: ${item.options[item.correct_index]}.`);
    }
    await expect(evidence).toBeVisible();
    // Later presses do nothing.
    await buttons.nth(wrong === target ? item.correct_index : wrong).click({ force: true });
    await expect(buttons.nth(target)).toContainText(
      i % 2 === 0 ? "Riktig – ditt svar" : "Feil – ditt svar",
    );
    if (i === 0) await checkLayout(page, "riktig");
    if (i === 1) await checkLayout(page, "feil");

    const forward = page.getByRole("button", {
      name: i === count - 1 ? "Se resultatet" : "Neste spørsmål",
    });
    // Tab reaches the button after the locked options, which stay focusable.
    for (let t = 0; t < 3; t += 1) {
      if (await forward.evaluate((el) => el === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    await expect(forward).toBeFocused();
    await page.keyboard.press("Enter");
  }

  // Story 3.3 adds the result: for now «Se resultatet» returns to the set page.
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiz-notater");
  expect(posts).toHaveLength(0);
});

test("FR-23, UX-DR26: the level track marks answered questions", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, items } = await makeSet(page, "Sporet");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(`/studiesett/${id}/quiz`);
  const track = page.locator("main div[aria-hidden='true']").filter({ has: page.locator("span") });
  await expect(page.getByRole("group").getByRole("button")).toHaveCount(3);
  await page.getByRole("group").getByRole("button").nth(items[0].correct_index).click();
  await page.getByRole("button", { name: "Neste spørsmål" }).click();
  const wrong = (items[1].correct_index + 1) % 3;
  await page.getByRole("group").getByRole("button").nth(wrong).click();
  // Two answered nodes with an icon each (check, X); the track is hidden from the accessibility tree.
  await expect(track.first().locator("svg")).toHaveCount(2);
  await expect(page.getByRole("img")).toHaveCount(0);
  await checkLayout(page, "sporet");
});

test("FR-23, UX-DR51: the leave dialog keeps «Fortsett» safe, and a reload starts at question 1", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, items } = await makeSet(page, "Avbrutt quiz");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(`/studiesett/${id}/quiz`);
  const options = page.getByRole("group").getByRole("button");
  await options.nth(items[0].correct_index).click();
  await page.getByRole("button", { name: "Neste spørsmål" }).click();
  await expect(page.locator("main h2")).toContainText("Spørsmål 2 av");

  // Esc with no dialog open does nothing.
  await page.keyboard.press("Escape");
  await expect(page.locator("main h2")).toContainText("Spørsmål 2 av");

  const close = page.getByRole("button", { name: "Avslutt runden" });
  await close.click();
  const dialog = page.getByRole("dialog", { name: "Avslutte runden?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    "Ingenting blir lagret. Neste gang starter du på spørsmål 1, og du får ingen XP for denne runden.",
  );
  await expect(dialog.getByRole("button", { name: "Fortsett" })).toBeFocused();
  await expectNoAxeViolations(page);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    await page.screenshot({ path: `${screenshotDir}/3-2-avslutt-dialog-${width}.png` });
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(close).toBeFocused();

  // A reload leaves the quiz with no dialog; the next load starts at question 1.
  await page.reload();
  await expect(page.locator("main h2")).toContainText("Spørsmål 1 av");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // «Avslutt» leaves to the set page, and browser back never shows a crash page.
  await close.click();
  await dialog.getByRole("button", { name: "Avslutt", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
  await page.goBack();
  await expect(page.getByText("Noe gikk galt")).toHaveCount(0);
});

test("FR-4, AD-5: another student's, a deleted and a being-made quiz address", async ({
  page,
  request,
}) => {
  const a = newUsername();
  const b = newUsername();
  await createAccount(request, a, PASSWORD);
  await createAccount(request, b, PASSWORD);
  await logIn(page, a);
  const { id } = await makeSet(page, "Bare for A");
  const gone = await makeSet(page, "Snart borte");
  expect((await page.request.delete(`/api/study-sets/${gone.id}`)).status()).toBe(204);
  await page.goto(`/studiesett/${gone.id}/quiz`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");

  await page.context().clearCookies();
  await logIn(page, b);
  await page.goto(`/studiesett/${id}/quiz`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");

  await logOutAndBackIn(page, a);
  await page.route(`**/api/study-sets/${id}`, (route) =>
    route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "set_not_ready", field: null, params: null } }),
    }),
  );
  await page.route(`**/api/study-sets/${id}/status`, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        id,
        name: "Bare for A",
        status: "making",
        ai_mode: false,
        created_at: new Date().toISOString(),
      }),
    }),
  );
  await page.goto(`/studiesett/${id}/quiz`);
  await expect(page).toHaveURL(new RegExp(`/lager/${id}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
});

async function logOutAndBackIn(page: Page, name: string) {
  await page.context().clearCookies();
  await logIn(page, name);
}

test("FR-21: the flashcard end screen offers «Ta quizen»", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const { id, items } = await makeSet(page, "Kort og quiz");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(`/studiesett/${id}/kort`);
  for (let i = 0; i < items.length; i += 1) {
    await page.locator("main button[aria-describedby]").click();
    await page
      .getByRole("button", { name: i === items.length - 1 ? "Fullfør runden" : "Neste kort" })
      .click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Runden er ferdig!" })).toBeFocused();
  await checkLayout(page, "kort-ferdig-med-quiz");
  await page.getByRole("link", { name: "Ta quizen" }).click();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}/quiz$`));
  await expect(page.locator("main h2")).toContainText(`Spørsmål 1 av ${items.length}`);
});
