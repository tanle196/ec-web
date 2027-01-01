import { defineConfig, devices } from "@playwright/test";

const webUrl = process.env.E2E_WEB_URL ?? "http://localhost:3000";

/**
 * Buying-flow tests against a built storefront and a running, seeded ec-api
 * with VNPay test credentials. See e2e/README.md.
 */
export default defineConfig({
  testDir: "./e2e",
  // The tests share the seeded customer, so they run one at a time.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: webUrl,
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run start",
    url: `${webUrl}/en`,
    reuseExistingServer: true,
  },
});
