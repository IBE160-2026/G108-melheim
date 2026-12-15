import { readFileSync } from "node:fs";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import {
  createAccount,
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 3.3: the quiz result, XP and /api/progress.

const PASSWORD = "hemmelig1";
const NOTES = readFileSync("/sample-notes/notat-nb.txt", "utf-8");

type Item = { id: string; question: string; options: string[]; correct_index: number };

async function logIn(page: Page, name: string) {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
}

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

/** Answer every question through the page: the first `right` correctly, the rest wrongly. */
async function answerAll(page: Page, items: Item[], right: number, finish = true) {
  const options = page.getByRole("group").getByRole("button");
  for (let i = 0; i < items.length; i += 1) {
    await expect(page.locator("main h2")).toContainText(`Spørsmål ${i + 1} av ${items.length}`);
    const pick = i < right ? items[i].correct_index : (items[i].correct_index + 1) % 3;
    await options.nth(pick).click();
    const last = i === items.length - 1;
    const forward = page.getByRole("button", { name: last ? "Se resultatet" : "Neste spørsmål" });
    if (last && !finish) return;
    await forward.click();
  }
}

async function checkLayout(page: Page, shot: string) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectMainFitsWidth(page, width);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/3-3-${shot}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize(start);
}

async function totalXp(page: Page): Promise<number> {
  return ((await (await page.request.get("/api/progress")).json()) as { total_xp: number })
    .total_xp;
}

async function start(page: Page, request: APIRequestContext, setName: string) {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await page.setViewportSize({ width: 360, height: 780 });
  await logIn(page, name);
  const set = await makeSet(page, setName);
  await page.goto(`/studiesett/${set.id}/quiz`);
  return set;
}

test("FR-24, FR-25: a finished quiz shows score, XP and total; a reload gives no XP again", async ({
  page,
  request,
}) => {
  const { id, items } = await start(page, request, "Resultat");
  const n = items.length;
  const right = n - 1;
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/completions")) posts.push(r.url());
  });
  await answerAll(page, items, right);

  const heading = page.getByRole("heading", { level: 1, name: "Quiz fullført!" });
  await expect(heading).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}/quiz\\?fullfort=1$`));
  await expect(page.getByText(`${right} av ${n}`, { exact: true })).toBeVisible();
  await expect(page.getByText(`+${right * 10} XP`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${right} riktige × 10 XP · totalt ${right * 10} XP`)).toBeVisible();
  await expect(page.getByText("Sjekkpunkt nådd")).toBeVisible();
  await expect(page.getByRole("link", { name: "Til hjem" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ta quizen igjen" })).toBeVisible();
  expect(posts).toHaveLength(1);
  expect(await totalXp(page)).toBe(right * 10);
  await checkLayout(page, "resultat");

  // Reloading the finished URL opens the set page and gives no XP again.
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
  expect(posts).toHaveLength(1);
  expect(await totalXp(page)).toBe(right * 10);
});

test("FR-24: «Ta quizen igjen» starts at question 1 and gives XP again; 0 correct is +0 XP", async ({
  page,
  request,
}) => {
  const { items } = await start(page, request, "Igjen");
  const n = items.length;
  await answerAll(page, items, 2);
  await expect(page.getByText("+20 XP", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Ta quizen igjen" }).click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.locator("main h2")).toContainText(`Spørsmål 1 av ${n}`);
  await answerAll(page, items, 0);
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeFocused();
  await expect(page.getByText(`0 av ${n}`, { exact: true })).toBeVisible();
  await expect(page.getByText("+0 XP", { exact: true })).toBeVisible();
  await expect(page.getByText("0 riktige × 10 XP · totalt 20 XP")).toBeVisible();
  await checkLayout(page, "null-riktige");
  expect(await totalXp(page)).toBe(20);
});

test("NFR-11: a double click on «Se resultatet» sends one POST", async ({ page, request }) => {
  const { items } = await start(page, request, "Dobbelklikk");
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/completions")) posts.push(r.url());
  });
  await answerAll(page, items, 1, false);
  await page.getByRole("button", { name: "Se resultatet" }).dblclick();
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeVisible();
  expect(posts).toHaveLength(1);
  expect(await totalXp(page)).toBe(10);
});

test("NFR-11: a lost connection keeps the answers; «Prøv igjen» never gives XP twice", async ({
  page,
  request,
}) => {
  const { items } = await start(page, request, "Nettfeil");
  const bodies: string[] = [];
  let first = true;
  await page.route("**/api/study-sets/*/completions", async (route) => {
    bodies.push(route.request().postData() ?? "");
    if (first) {
      first = false;
      // The server stores the quiz but the answer is lost on the way.
      await route.fetch();
      await route.abort("connectionfailed");
      return;
    }
    await route.continue();
  });
  await answerAll(page, items, 3, false);
  await page.getByRole("button", { name: "Se resultatet" }).click();
  const alert = page.locator("main [role=alert]").last();
  await expect(alert).toHaveText("Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.");
  const retry = page.getByRole("button", { name: "Prøv igjen" });
  await expect(retry).toBeFocused();
  await checkLayout(page, "nettfeil");
  await retry.click();
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeVisible();
  await expect(page.getByText("+30 XP", { exact: true })).toBeVisible();
  expect(bodies).toHaveLength(2);
  expect(bodies[1]).toBe(bodies[0]);
  expect(await totalXp(page)).toBe(30);
});

test("FR-24: answers_mismatch shows the text and «Ta quizen igjen»", async ({ page, request }) => {
  const { items } = await start(page, request, "Feil svar");
  await page.route("**/api/study-sets/*/completions", (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "answers_mismatch", field: null, params: null } }),
    }),
  );
  await answerAll(page, items, 1, false);
  await page.getByRole("button", { name: "Se resultatet" }).click();
  await expect(page.locator("main [role=alert]").last()).toHaveText(
    "Vi fikk ikke med alle svarene dine. Ta quizen på nytt fra spørsmål 1.",
  );
  const again = page.getByRole("button", { name: "Ta quizen igjen" });
  await expect(again).toBeFocused();
  await checkLayout(page, "svar-mangler");
  await page.unroute("**/api/study-sets/*/completions");
  await again.click();
  await expect(page.locator("main h2")).toContainText(`Spørsmål 1 av ${items.length}`);
  expect(await totalXp(page)).toBe(0);
});

test("FR-24: the fourth quiz of a set in one day shows the note and gives no XP", async ({
  page,
  request,
}) => {
  const { id, items } = await start(page, request, "Tak");
  // Three quizzes through the API with all answers right: 10 XP each per right answer.
  const answers = items.map((it) => ({ item_id: it.id, picked_index: it.correct_index }));
  for (let i = 0; i < 3; i += 1) {
    const response = await page.request.post(`/api/study-sets/${id}/completions`, {
      data: { attempt_id: crypto.randomUUID(), kind: "quiz", answers },
    });
    expect(response.status()).toBe(200);
  }
  const before = await totalXp(page);
  expect(before).toBe(3 * items.length * 10);
  await page.reload();
  await answerAll(page, items, 2);
  await expect(page.getByText("+0 XP", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      "Du har allerede fått XP for denne quizen tre ganger i dag. Ny XP fra i morgen.",
    ),
  ).toBeVisible();
  await expect(page.getByText(`totalt ${before} XP`)).toBeVisible();
  await checkLayout(page, "xp-tak");
  expect(await totalXp(page)).toBe(before);
});

test("NFR-9: «Se resultatet» and the end screen work by keyboard", async ({ page, request }) => {
  const { items } = await start(page, request, "Tastatur");
  await answerAll(page, items, items.length - 1, false);
  const done = page.getByRole("button", { name: "Se resultatet" });
  await done.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Ta quizen igjen" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Til hjem" })).toBeFocused();
});

test("NFR-7: the browser cannot set score or XP", async ({ page, request }) => {
  const { id, items } = await start(page, request, "Juks");
  const answers = items.map((it) => ({
    item_id: it.id,
    picked_index: (it.correct_index + 1) % 3,
  }));
  const response = await page.request.post(`/api/study-sets/${id}/completions`, {
    data: { attempt_id: crypto.randomUUID(), kind: "quiz", answers, correct: 99, xp: 999 },
  });
  expect(await response.json()).toMatchObject({ correct: 0, xp_earned: 0 });
  const bad = await page.request.post(`/api/study-sets/${id}/completions`, {
    data: { attempt_id: crypto.randomUUID(), kind: "quiz", answers: answers.slice(1) },
  });
  expect(bad.status()).toBe(400);
  expect(await totalXp(page)).toBe(0);
});
