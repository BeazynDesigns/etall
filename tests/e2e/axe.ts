import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/**
 * WCAG 2.2 AA scan of the page's settled state. Scroll-reveals and headline masks are
 * forced to their final state first, so axe audits what visitors read, not mid-animation frames.
 */
export async function scan(page: Page) {
  // A style override wins regardless of when the reveal scripts run.
  await page.addStyleTag({
    // The home intro is decorative and ends by itself after ~2s; audit the page behind it.
    content:
      ".reveal,.split-word{opacity:1!important;transform:none!important;transition:none!important}.intro{display:none!important}.marquee-viewport{animation:none!important}",
  });
  await page.waitForTimeout(300);
  const r = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return r.violations.map(
    (v) =>
      `${v.id}: ${v.nodes
        .map((n) => n.target.join(" "))
        .slice(0, 3)
        .join(" | ")}`,
  );
}
