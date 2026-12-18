import { defineConfig, devices } from "@playwright/test";
import { requiredEnv } from "./e2e/env";

const siteUrl = requiredEnv("PLAYWRIGHT_PRODUCTION_BASE_URL");
process.env.PLAYWRIGHT_PRODUCTION_API_URL = requiredEnv("PLAYWRIGHT_PRODUCTION_API_URL");

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/production-smoke.spec.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report-production" }]],
  use: {
    baseURL: siteUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    navigationTimeout: 90_000,
    ...devices["Desktop Chrome"],
  },
});
