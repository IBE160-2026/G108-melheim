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

// Story 3.4: the HUD on home, the streak and «+1» on the end screens.
// An e2e run cannot cross midnight, so «first today» against a later completion the same day
// is tested here; multi-day streaks are in the backend tests with a frozen clock.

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

async function checkLayout(page: Page, shot: string) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectMainFitsWidth(page, width);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/3-4-${shot}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize(start);
}

async function playRound(page: Page, id: string, count: number) {
  await page.goto(`/studiesett/${id}/kort`);
  for (let i = 1; i <= count; i += 1) {
    await expect(page.locator("main button[aria-describedby]")).toBeFocused();
    await page.keyboard.press("Space");
    await page.getByRole("button", { name: i === count ? "Fullfør runden" : "Neste kort" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Runden er ferdig!" })).toBeFocused();
}

async function playQuiz(page: Page, id: string, items: Item[], right: number) {
  await page.goto(`/studiesett/${id}/quiz`);
  const options = page.getByRole("group").getByRole("button");
  for (let i = 0; i < items.length; i += 1) {
    await expect(page.locator("main h2")).toContainText(`Spørsmål ${i + 1} av ${items.length}`);
    const pick = i < right ? items[i].correct_index : (items[i].correct_index + 1) % 3;
    await options.nth(pick).click();
    const last = i === items.length - 1;
    await page.getByRole("button", { name: last ? "Se resultatet" : "Neste spørsmål" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Quiz fullført!" })).toBeFocused();
}

async function newStudent(page: Page, request: Parameters<typeof createAccount>[0]) {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await page.setViewportSize({ width: 360, height: 780 });
  await logIn(page, name);
}

test("FR-28: a new student sees 0 XP, 0 days and the first-step line on home", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const hud = page.getByRole("complementary", { name: "Din fremgang" });
  await expect(hud).toContainText("0 XP. 0 dager på rad. Dagens sjekkpunkt er ikke nådd.");
  await expect(hud).toContainText(
    "Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde starter en ny rekke.",
  );
  await expect(hud).toContainText("Lag ditt første studiesett for å starte.");
  await checkLayout(page, "hjem-tom");
});

test("FR-26, FR-27: the streak rises after a round, «+1» shows only for the first of the day", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id, items } = await makeSet(page, "Rekke");
  await page.goto("/");
  const hud = page.getByRole("complementary", { name: "Din fremgang" });
  await expect(hud).toContainText("0 dager på rad");
  await expect(hud).not.toContainText("Lag ditt første studiesett");
  await expect(hud).toContainText("starter en ny rekke");

  // First completion of the day: a round. «+1» and the streak 1.
  await playRound(page, id, items.length);
  const streak = page.getByRole("region", { name: "Rekke", exact: true });
  await expect(streak).toContainText("1 dag på rad");
  await expect(streak).toContainText("+1");
  await expect(streak).toContainText("Kom tilbake i morgen for dag 2.");
  await checkLayout(page, "kort-ferdig");

  await page.goto("/");
  await expect(hud).toContainText("0 XP. 1 dag på rad.");
  await expect(hud).toContainText("Dagens sjekkpunkt: nådd · I dag teller for rekken.");
  await checkLayout(page, "hjem-nadd");

  // A second completion the same day: the streak stays 1 and there is no «+1».
  await playQuiz(page, id, items, 4);
  const quizStreak = page.getByRole("region", { name: "Rekke", exact: true });
  await expect(quizStreak).toContainText("1 dag på rad");
  await expect(quizStreak).not.toContainText("+1");
  await expect(page.getByText("+40 XP", { exact: true })).toBeVisible();
  await checkLayout(page, "quiz-ferdig");

  // Reloading the end screen sends the student to the set page and changes nothing.
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`));
  const progress = (await (await page.request.get("/api/progress")).json()) as {
    streak: number;
    total_xp: number;
    today_counted: boolean;
  };
  expect(progress).toMatchObject({ streak: 1, total_xp: 40, today_counted: true });
});

test("FR-24, FR-26: the first completion of the day is a quiz, so the quiz end screen has «+1»", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id, items } = await makeSet(page, "Quiz først");
  await playQuiz(page, id, items, 2);
  const streak = page.getByRole("region", { name: "Rekke", exact: true });
  await expect(streak).toContainText("1 dag på rad");
  await expect(streak).toContainText("+1");
  await expect(page.getByText("+20 XP", { exact: true })).toBeVisible();
});

test("FR-29: deleting the last set keeps XP, streak and the normal status line", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id, items } = await makeSet(page, "Slettes");
  await playQuiz(page, id, items, 3);
  expect((await page.request.delete(`/api/study-sets/${id}`)).status()).toBe(204);
  await page.goto("/");
  const hud = page.getByRole("complementary", { name: "Din fremgang" });
  await expect(hud).toContainText("30 XP. 1 dag på rad. Dagens sjekkpunkt er nådd.");
  await expect(hud).toContainText("nådd · I dag teller for rekken.");
  await expect(hud).not.toContainText("Lag ditt første studiesett");
  await expect(page.getByRole("heading", { name: "Første steg: notatene dine" })).toBeVisible();
  await checkLayout(page, "hjem-etter-sletting");
});

test("NFR-11: if the progress call fails the end screen and home still show", async ({
  page,
  request,
}) => {
  await newStudent(page, request);
  const { id, items } = await makeSet(page, "Uten fremgang");
  await page.route("**/api/progress", (route) => route.abort("failed"));
  await playRound(page, id, items.length);
  await expect(page.getByText("Sjekkpunkt nådd: i dag teller for rekken.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Rekke", exact: true })).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Din fremgang" })).toHaveCount(0);
});
