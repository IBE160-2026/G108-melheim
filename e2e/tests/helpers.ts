import AxeBuilder from "@axe-core/playwright";
import { expect, type APIRequestContext, type Page } from "@playwright/test";

// Screenshots go to the repo's gitignored .screenshots/ folder (bind mount).
export const screenshotDir = process.env.SCREENSHOT_DIR ?? "/screenshots";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/** Width of content that sticks out past the viewport, in CSS px (0 = no sideways scroll). */
export async function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

export async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  // Print the rule ids and targets so a failure says what to fix.
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`);
  expect(summary).toEqual([]);
}

/** Every block in <main> ends inside the viewport, so no text is cut off at the right. */
export async function expectMainFitsWidth(page: Page, width: number) {
  const rightEdges = await page
    .locator("main *")
    .evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().right));
  expect(rightEdges.length).toBeGreaterThan(0);
  for (const right of rightEdges) expect(right).toBeLessThanOrEqual(width);
}

// The e2e database lives for one run, so every account name is unique per run.
const runId = Date.now().toString(36);
let accountCounter = 0;
export function newUsername(): string {
  accountCounter += 1;
  return `e2e_${runId}_${accountCounter}`;
}

/**
 * Create an account through the API with the test's own `request` fixture.
 * That context has its own cookies, so the browser page stays logged out.
 */
export async function createAccount(request: APIRequestContext, name: string, password: string) {
  const response = await request.post("/api/auth/register", {
    data: { username: name, password, confirm_password: password },
  });
  expect(response.status()).toBe(201);
}

/**
 * The checks every screen gets in the final-check test: no sideways scroll, nothing cut off at
 * the right and no axe violations, at 360 px and at 1280 px, with a screenshot of each. The
 * viewport is put back to what it was.
 */
export async function checkScreen(page: Page, shot: string) {
  const start = page.viewportSize() ?? { width: 360, height: 780 };
  await page.evaluate(() => document.fonts.ready);
  try {
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
      expect(await sidewaysOverflow(page)).toBe(0);
      await expectMainFitsWidth(page, width);
      await expectNoAxeViolations(page);
      await page.screenshot({
        path: `${screenshotDir}/final-${shot}-${width}.png`,
        fullPage: true,
      });
    }
  } finally {
    await page.setViewportSize(start);
  }
}
