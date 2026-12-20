import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end, screenshot and accessibility tests (e2e/). They run against a production build of the site
 * with frozen fixture data (e2e/fixtures/data) and a fixed "today", so results never change with the weekly
 * data updates. Run them in the Playwright Docker image (npm run test:e2e) so screenshots match CI exactly.
 */
const PORT = 3100;
const env = { TOURNAMENT_DATA_DIR: "e2e/fixtures/data", FIXED_TODAY: "2026-12-20", NEXT_DIST_DIR: ".next-e2e" };

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" } },
  use: { baseURL: `http://localhost:${PORT}`, locale: "fi-FI", timezoneId: "Europe/Helsinki", trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
    env,
  },
});
