import { expect, test } from "@playwright/test";

test("the public page uses the sample portfolio when the API is unset", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Balachandar S" })).toBeVisible();
  await expect(page).toHaveTitle(/Balachandar S/);
});

test("desktop navigation is visible and a phone uses the menu button", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Contact" })).toBeVisible();
});

test("an unknown path shows the portfolio 404 page", async ({ page }) => {
  await page.goto("/not-a-real-page");
  await expect(page.getByRole("heading", { name: "This page is not part of the portfolio." })).toBeVisible();
});
