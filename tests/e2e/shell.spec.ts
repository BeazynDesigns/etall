import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const isDesktop = (name: string) => name === "desktop-1440";
const isPhone = (name: string) => name === "android-360" || name === "iphone-375";

test("menu opens as a modal, lists every section, and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menu" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  for (const label of ["Work", "Services", "Studio", "Insights", "Make", "Contact"]) {
    await expect(
      menu
        .getByRole("link", { name: new RegExp(`^${label}`) })
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
  }
  const results = await new AxeBuilder({ page })
    .include("dialog.menu")
    .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("phones get the dock; desktop gets the floating Ask Signal pill", async ({ page }, info) => {
  await page.goto("/");
  const dock = page.getByRole("navigation", { name: "Quick actions" });
  if (isPhone(info.project.name)) {
    await expect(dock).toBeVisible();
    await expect(dock.getByRole("link", { name: "Start a project" })).toBeVisible();
    await dock.getByRole("button", { name: "Ask Signal" }).click();
  } else {
    await expect(dock).toBeHidden();
    if (!isDesktop(info.project.name)) return;
    await page
      .getByRole("button", { name: /Ask Signal/ })
      .last()
      .click();
  }
  const sheet = page.getByRole("dialog", { name: "Ask Signal" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: /Talk to a human/ }).click();
  await expect(sheet.getByRole("link", { name: "info@beazyn.com" })).toBeVisible();
});

test("Cmd/Ctrl+K opens Ask Signal and Escape closes it", async ({ page }, info) => {
  test.skip(!isDesktop(info.project.name), "keyboard shortcut is a desktop affordance");
  await page.goto("/");
  const sheet = page.getByRole("dialog", { name: "Ask Signal" });
  // The listener attaches on hydration; retry the shortcut until it lands (open-only, so retries are safe).
  await expect(async () => {
    await page.keyboard.press("ControlOrMeta+k");
    await expect(sheet).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("footer carries the real studio facts", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "info@beazyn.com" })).toBeVisible();
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Beazyn Agencies Limited`);
  await expect(footer.getByRole("link", { name: /Instagram/ })).toHaveAttribute(
    "href",
    "https://www.instagram.com/beazyn",
  );
  const beazify = footer.getByRole("link", { name: /Sister company/ });
  await expect(beazify).toHaveAttribute("href", /utm_source=beazyn&utm_medium=referral&utm_campaign=make/);
});

test("unknown routes get the branded 404", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lost the thread.");
});

test("studio route explains setup when Sanity isn't connected", async ({ page }, info) => {
  test.skip(!isDesktop(info.project.name), "one viewport is enough");
  await page.goto("/studio-admin");
  await expect(page.getByRole("heading", { name: /Studio isn.t connected yet/ })).toBeVisible();
});

test("revalidate webhook refuses unsigned requests", async ({ request }, info) => {
  test.skip(!isDesktop(info.project.name), "one viewport is enough");
  const res = await request.post("/api/revalidate", { data: { _type: "caseStudy" } });
  expect([401, 500]).toContain(res.status());
});

test("home intro plays once per session, never blocks input, and skips on reload", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("desktop"), "covered on desktop");
  await page.goto("/");
  const intro = page.locator(".intro");
  await expect(intro).toHaveAttribute("aria-hidden", "true");
  expect(await intro.getAttribute("data-skip")).toBeNull();
  // Decorative overlay: clicks pass straight through while it plays.
  expect(await intro.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
  await page.getByRole("link", { name: "See the work" }).first().click();
  await expect(page).toHaveURL(/\/work$/);
  await page.goto("/");
  await expect(page.locator(".intro")).toHaveAttribute("data-skip", "");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("home intro is skipped", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".intro")).toBeHidden();
  });
});
