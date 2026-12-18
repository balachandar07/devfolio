import { defineConfig, devices } from "@playwright/test";

const appUrl = "http://127.0.0.1:3001";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/fallback.spec.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report-fallback" }]],
  use: {
    baseURL: appUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3001",
    url: appUrl,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: "",
      NEXT_PUBLIC_PORTFOLIO_SLUG: "",
      NEXT_PUBLIC_SITE_URL: appUrl,
    },
  },
});
