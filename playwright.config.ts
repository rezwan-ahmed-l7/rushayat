import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright config for Rushayat frontend regression tests.
 *
 * - Boots Next.js dev server automatically before the suite.
 * - Each test gets a fresh browser context (clean localStorage).
 * - Tests do not run in parallel because the mock layer shares
 *   localStorage-state semantics across tabs (we want one
 *   mock customer at a time).
 * - Browser cache is reused via PLAYWRIGHT_BROWSERS_PATH so
 *   no `npx playwright install` step is required on this
 *   machine.
 */

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? "list" : "list",
  outputDir: "./.qa/playwright-output",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    actionTimeout: 8_000,
    navigationTimeout: 15_000,
  },
  expect: {
    timeout: 5_000,
  },
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    stdout: "ignore",
    stderr: "pipe",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile-390",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "mobile-320",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 320, height: 720 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});