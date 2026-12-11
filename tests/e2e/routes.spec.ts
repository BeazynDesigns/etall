import { expect, test } from "@playwright/test";
import { scan } from "./axe";

/** Every template, every viewport: WCAG 2.2 AA, one h1, no horizontal overflow (brief §11, §12 Phase 8). */
const ROUTES = [
  "/work",
  "/work/hallelujah-challenge",
  "/services",
  "/services/brand",
  "/services/make",
  "/studio",
  "/studio/careers",
  "/insights",
  "/insights/designing-for-african-mobile-users",
  "/make",
  "/start",
  "/contact",
  "/legal/privacy",
  "/search?q=brand",
];

test.beforeEach(async ({ page }) => {
  // Hide the consent banner so it doesn't cover content under test.
  await page.addInitScript(() => localStorage.setItem("beazyn-consent-v1", "denied"));
});

for (const route of ROUTES) {
  test(`${route} is accessible and fits`, async ({ page }) => {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await scan(page)).toEqual([]);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
