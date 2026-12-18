import { defineConfig, devices } from "@playwright/test";
import { portfolioSlug, requiredEnv } from "./e2e/env";

const email = requiredEnv("E2E_EMAIL");
const password = requiredEnv("E2E_PASSWORD");
const apiUrl = "http://127.0.0.1:8000";
const appUrl = "http://127.0.0.1:3000";

process.env.E2E_EMAIL = email;
process.env.E2E_PASSWORD = password;
process.env.E2E_API_URL = apiUrl;

export default defineConfig({
  testDir: "./e2e",
  testIgnore: ["**/fallback.spec.ts", "**/production-smoke.spec.ts"],
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: appUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "sh scripts/e2e-api.sh",
      url: `${apiUrl}/api/v1/health`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "npm run dev -- --hostname 127.0.0.1 --port 3000",
      url: appUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        NEXT_PUBLIC_API_URL: apiUrl,
        NEXT_PUBLIC_PORTFOLIO_SLUG: portfolioSlug(email),
        NEXT_PUBLIC_SITE_URL: appUrl,
      },
    },
  ],
});
