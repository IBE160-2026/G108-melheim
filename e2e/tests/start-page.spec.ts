import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Screenshots go to the repo's gitignored .screenshots/ folder (bind mount).
const screenshotDir = process.env.SCREENSHOT_DIR ?? "/screenshots";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/** Width of content that sticks out past the viewport, in CSS px (0 = no sideways scroll). */
async function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  // Print the rule ids and targets so a failure says what to fix.
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`);
  expect(summary).toEqual([]);
}

for (const width of [360, 1280]) {
  test(`NFR-9, UX-DR65: start page at ${width} px has 0 axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveTitle("Start – AI Study Buddy");
    await expect(page.locator("html")).toHaveAttribute("lang", "nb");
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("AI Study Buddy");
    expect(await sidewaysOverflow(page)).toBe(0);

    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${screenshotDir}/1-2-start-${width}.png`, fullPage: true });
  });
}

test("UX-DR1, NFR-12: start page uses the tokens on bg with ink text", async ({ page }) => {
  await page.goto("/");
  const body = page.locator("body");
  await expect(body).toHaveCSS("background-color", "rgb(16, 20, 25)");
  await expect(body).toHaveCSS("color", "rgb(246, 241, 231)");
  await expect(
    page.getByText("Notatene dine blir kort og quiz. Øv fem minutter, samle XP."),
  ).toBeVisible();
});

/** Every block in <main> ends inside the viewport, so no text is cut off at the right. */
async function expectMainFitsWidth(page: Page, width: number) {
  const rightEdges = await page
    .locator("main > *")
    .evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().right));
  expect(rightEdges.length).toBeGreaterThan(0);
  for (const right of rightEdges) expect(right).toBeLessThanOrEqual(width);
}

test("NFR-8: reflows at 320 CSS px with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, 320);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-2-start-320.png`, fullPage: true });
});

test("NFR-8: works at 200% zoom (1280 px window) with no sideways scroll", async ({ browser }) => {
  // Browser zoom at 200 % in a 1280 px window lays the page out in 640 CSS px
  // at device scale 2, which is what this context emulates.
  const context = await browser.newContext({
    viewport: { width: 640, height: 450 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto("/");
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, 640);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/1-2-start-zoom200.png`, fullPage: true });
  await context.close();
});

test("UX-DR58: keyboard focus shows the 3 px focus ring with a 4 px gap", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "AI Study Buddy" });
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-style", "solid");
  await expect(link).toHaveCSS("outline-width", "3px");
  await expect(link).toHaveCSS("outline-color", "rgb(143, 211, 255)");
  await expect(link).toHaveCSS("outline-offset", "4px");
});

test("UX-DR2, NFR-6: fonts load from the site itself, with no outside requests", async ({
  page,
  baseURL,
}) => {
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).origin));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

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
