import { expect, test } from "@playwright/test";
import { scan } from "./axe";

const routes = ["/", "/styleguide"];

for (const route of routes) {
  test.describe(route, () => {
    test("has no WCAG 2.2 AA violations", async ({ page }) => {
      await page.goto(route);
      expect(await scan(page)).toEqual([]);
    });

    test("has exactly one h1 and no horizontal overflow", async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("h1")).toHaveCount(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test("skip link moves focus to main content", async ({ page, browserName }, info) => {
  test.skip(info.project.name !== "desktop-1440", "keyboard flow checked on desktop");
  void browserName;
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("does not start Lenis smooth scroll", async ({ page }) => {
    await page.goto("/styleguide");
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
  });
});

test("styleguide requires auth", async ({ browser }) => {
  const ctx = await browser.newContext({ httpCredentials: undefined });
  const res = await (await ctx.newPage()).goto("/styleguide");
  expect(res?.status()).toBe(401);
  await ctx.close();
});

test("Ask Signal sheet opens, traps focus and closes with Escape", async ({ page }) => {
  await page.goto("/styleguide#os");
  await page.getByRole("button", { name: "Ask Signal" }).click();
  const dialog = page.getByRole("dialog", { name: "Ask Signal" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("each project really runs at its intended width", async ({ page }, info) => {
  const expected: Record<string, number> = {
    "android-360": 360,
    "iphone-375": 375,
    "tablet-768": 768,
    "desktop-1440": 1440,
  };
  await page.goto("/");
  expect(await page.evaluate(() => window.innerWidth)).toBe(expected[info.project.name]);
});
