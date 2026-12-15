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

// Story 3.5: desktop home with the HUD column and the flame strip, the HUD pods on inner pages,
// and the numbers in the delete dialog. Multi-day states of the strip are in the Vitest tests;
// an e2e run cannot cross midnight.

const PASSWORD = "hemmelig1";
const NOTES = readFileSync("/sample-notes/notat-nb.txt", "utf-8");

type Item = { id: string; correct_index: number };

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

async function newStudent(page: Page, request: Parameters<typeof createAccount>[0]) {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await page.setViewportSize({ width: 360, height: 780 });
  await logIn(page, name);
}

/** The student has practised today: one flashcard round stored through the API. */
async function countToday(page: Page, id: string) {
  const response = await page.request.post(`/api/study-sets/${id}/completions`, {
    data: { attempt_id: crypto.randomUUID(), kind: "round" },
  });
  expect(response.status()).toBe(200);
}

async function checkWidths(page: Page, shot: string, widths: number[]) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 768 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectMainFitsWidth(page, width);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/3-5-${shot}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize(start);
}

test("FR-28, UX-DR7: desktop home has the HUD column left, the list right and the flame strip", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id } = await makeSet(page, "Kolonner A");
  await makeSet(page, "Kolonner B");
  await countToday(page, id);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const aside = page.getByRole("complementary", { name: "Din fremgang" });
  await expect(aside).toBeVisible();
  const asideBox = (await aside.boundingBox())!;
  expect(Math.round(asideBox.width)).toBe(360);
  const list = page.getByRole("heading", { level: 2, name: /Studiesettene dine/ });
  await expect(list).toContainText("2 studiesett. Nyeste først.");
  const listBox = (await page.locator("ul[role='list']").first().boundingBox())!;
  // 48 px gap, then the 792 px list.
  expect(Math.round(listBox.x - (asideBox.x + asideBox.width))).toBe(48);
  expect(Math.round(listBox.width)).toBe(792);

  await expect(aside).toContainText("XP totalt. 10 XP per riktig quizsvar.");
  const strip = aside.getByRole("img", { name: /^Siste sju dager: .*, i dag teller\.$/ });
  await expect(strip).toBeVisible();
  await expect(aside).toContainText("Siste sju dager. Flamme = dagen teller.");
  // Seven circles, today last and counted.
  await expect(strip.locator("> [aria-hidden='true']")).toHaveCount(7);

  // Each card: the name does not wrap letter by letter, both buttons are 130 px wide.
  const quiz = page.getByRole("link", { name: "Quiz: Kolonner A" });
  const kort = page.getByRole("link", { name: "Kort: Kolonner A" });
  expect(Math.round((await quiz.boundingBox())!.width)).toBe(130);
  expect(Math.round((await kort.boundingBox())!.width)).toBe(130);
  const name = (await page.getByRole("link", { name: "Kolonner A", exact: true }).boundingBox())!;
  expect(name.height).toBeLessThan(80);

  await checkWidths(page, "hjem-desktop", [1024, 1280, 1440]);

  // Tablet and phone: one column and no strip.
  await page.setViewportSize({ width: 800, height: 900 });
  await expect(strip).toBeHidden();
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(strip).toBeHidden();
  await expect(page.getByRole("complementary", { name: "Din fremgang" })).toBeVisible();
  await checkWidths(page, "hjem-telefon", [360, 800]);
});

test("FR-28, UX-DR12: pods on add notes, the study set page and the rounds, none on end screens", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id, items } = await makeSet(page, "Pods");
  await countToday(page, id);
  const pods = page.getByTestId("hud-pods");
  const all = "0 XP. 1 dag på rad. Dagens sjekkpunkt er nådd.";

  await page.goto("/legg-til");
  await expect(pods).toContainText(all);
  await checkWidths(page, "legg-til-pods", [360, 1280]);

  await page.goto(`/studiesett/${id}`);
  await expect(pods).toContainText(all);
  // Top right: the pods end at the right edge of the 640 px column.
  const podBox = (await pods.boundingBox())!;
  const mainBox = (await page.locator("main").boundingBox())!;
  expect(podBox.x + podBox.width).toBeGreaterThan(mainBox.x + mainBox.width / 2);
  await checkWidths(page, "studiesett-pods", [360, 1280]);

  // A round shows the streak pod only.
  await page.goto(`/studiesett/${id}/kort`);
  await expect(pods).toHaveCount(1);
  await expect(pods).toContainText("1 dag på rad.");
  await expect(pods).not.toContainText("XP");
  await expect(pods).not.toContainText("sjekkpunkt");
  await checkWidths(page, "kort-pod", [360, 1280]);

  // A quiz shows the XP pod only, frozen at the start, and none on the end screen.
  await page.goto(`/studiesett/${id}/quiz`);
  await expect(pods.locator("p")).toHaveText("0 XP.");
  await checkWidths(page, "quiz-pod", [360, 1280]);
  const options = page.getByRole("group").getByRole("button");
  for (let i = 0; i < items.length; i += 1) {
    await expect(page.locator("main h2")).toContainText(`Spørsmål ${i + 1} av ${items.length}`);
    await options.nth(items[i].correct_index).click();
    await expect(pods.locator("p")).toHaveText("0 XP.");
    const last = i === items.length - 1;
    await page.getByRole("button", { name: last ? "Se resultatet" : "Neste spørsmål" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeFocused();
  await expect(pods).toHaveCount(0);
});

test("FR-29: the delete dialog names the XP and the streak, and they do not change", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id } = await makeSet(page, "Slettes med tall");
  await countToday(page, id);
  await page.goto(`/studiesett/${id}`);
  await page.getByRole("button", { name: "Slett studiesett" }).click();
  const dialog = page.getByRole("dialog", { name: "Slette studiesettet?" });
  await expect(dialog).toContainText("Du beholder XP og rekken. 0 XP og 1 dag på rad endres ikke.");
  await expectNoAxeViolations(page);
  await dialog.getByRole("button", { name: "Slett", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  const aside = page.getByRole("complementary", { name: "Din fremgang" });
  await expect(aside).toContainText("0 XP. 1 dag på rad.");
});

test("FR-28, UX-DR12: the making screen shows the three pods", async ({ page, request }) => {
  await newStudent(page, request);
  const { id } = await makeSet(page, "Lager pods");
  // Keep the page on the making screen: the status answer says «making».
  await page.route(`**/api/study-sets/${id}/status`, (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        id,
        name: "Lager pods",
        status: "making",
        ai_mode: false,
        created_at: new Date().toISOString(),
      }),
    }),
  );
  await page.goto(`/lager/${id}`);
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
  await expect(page.getByTestId("hud-pods")).toContainText(
    "0 XP. 0 dager på rad. Dagens sjekkpunkt er ikke nådd.",
  );
});
