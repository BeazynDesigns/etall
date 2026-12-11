import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * Viewports per brief §8 and §12 Phase 8: 360/375 (OS posture), 768 (tablet), 1440 (desktop).
 * Runs against a production build so we test what ships.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  // Visual baselines are written on first run per platform, then compared.
  updateSnapshots: "missing",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02 } },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    httpCredentials: { username: "beazyn", password: "e2e-only" },
  },
  projects: [
    { name: "android-360", use: { ...devices["Galaxy S9+"], viewport: { width: 360, height: 740 } } },
    // Device names are case-sensitive; an unknown name silently falls back to 1280px desktop,
    // so the viewport is pinned explicitly too.
    {
      name: "iphone-375",
      // Visual baselines are written on first run per platform, then compared.
      use: {
        ...devices["iPhone 13 Mini"],
        viewport: { width: 375, height: 629 },
        defaultBrowserType: "chromium",
      },
    },
    { name: "tablet-768", use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: "desktop-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: { STYLEGUIDE_PASSWORD: "e2e-only" },
  },
});
