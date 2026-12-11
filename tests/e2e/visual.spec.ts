import { expect, test } from "@playwright/test";

/** Visual regression at 375 / 768 / 1440 (brief §12 Phase 8). Motion off, live clocks masked. */
test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("beazyn-consent-v1", "denied"));
});

for (const route of ["/", "/work", "/work/hallelujah-challenge", "/services/make", "/start"]) {
  test(`visual ${route}`, async ({ page }, info) => {
    test.skip(info.project.name === "android-360", "375/768/1440 per brief");
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveScreenshot(`${route.replace(/\W+/g, "_") || "home"}.png`, {
      mask: [page.locator("time")],
      animations: "disabled",
    });
  });
}
