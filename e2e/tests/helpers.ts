import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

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
