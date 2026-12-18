import { expect, test } from "@playwright/test";
import { requiredEnv } from "./env";

const apiUrl = requiredEnv("PLAYWRIGHT_PRODUCTION_API_URL");

test("the live site and API respond to read-only checks", async ({ page, request }) => {
  const health = await request.get(`${apiUrl}/api/v1/health`, { timeout: 90_000 });
  expect(health.ok()).toBeTruthy();
  expect(await health.json()).toEqual({ status: "ok" });

  const ready = await request.get(`${apiUrl}/api/v1/ready`, { timeout: 90_000 });
  expect([200, 503]).toContain(ready.status());
  expect(await ready.text()).not.toContain("postgres");

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.goto("/builder");
  await expect(page.getByRole("heading", { name: "Builder" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Disallow: /builder");

  const missing = await page.goto("/not-a-real-production-page");
  expect(missing?.status()).toBe(404);
});
