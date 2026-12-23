import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide"
    }
  },
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }]
  ],
  outputDir: "test-results/playwright",
  use: {
    ...devices["Desktop Chrome"],
    browserName: "chromium",
    baseURL,
    headless: true,
    viewport: { width: 1440, height: 900 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    actionTimeout: 10_000,
    navigationTimeout: 15_000
  },
  projects: [
    {
      name: "web-chromium",
      testMatch: "**/*.web.spec.js"
    },
    {
      name: "standalone-chromium",
      testMatch: "**/*.standalone.spec.js"
    }
  ],
  webServer: {
    command: "node scripts/serve-test.mjs",
    url: baseURL + "/healthz",
    reuseExistingServer: !process.env.CI,
    timeout: 15_000
  }
});
