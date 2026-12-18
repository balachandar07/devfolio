import { expect, test } from "@playwright/test";
import { createAccount, formAlert, openPanel } from "./builder";
import { requiredEnv } from "./env";

const oversized = Buffer.alloc(2 * 1024 * 1024 + 1);
oversized[0] = 0xff;
oversized[1] = 0xd8;
oversized[2] = 0xff;

const password = requiredEnv("E2E_PASSWORD");

test("an empty profile cannot be saved", async ({ page }) => {
  await createAccount(page, `e2e-empty-${Date.now()}@example.com`, password);
  await openPanel(page, "Profile");
  await page.getByRole("button", { name: "Save profile" }).click();
  const name = page.getByLabel("Name");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAttribute("aria-required", "true");
  const describedBy = await name.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  await expect(page.locator(`[id="${describedBy}"]`)).toHaveText("Enter a value");
  await expect(formAlert(page)).toHaveText("Enter a value");
});

test("whitespace in a required profile field is rejected", async ({ page }) => {
  await createAccount(page, `e2e-space-${Date.now()}@example.com`, password);
  await openPanel(page, "Profile");
  await page.getByLabel("Name").fill("   ");
  await page.getByLabel("Designation").fill("Engineer");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(formAlert(page)).toContainText("Enter a value");
  await expect(page.getByRole("button", { name: "Save profile" })).toBeEnabled();
});

test("an image larger than 2 MB is rejected", async ({ page }) => {
  await createAccount(page, `e2e-size-${Date.now()}@example.com`, password);
  await openPanel(page, "Uploads");
  await page.getByLabel("Image or resume").setInputFiles({
    name: "big.jpg",
    mimeType: "image/jpeg",
    buffer: oversized,
  });
  await page.getByRole("button", { name: "Upload file" }).click();
  await expect(formAlert(page)).toContainText("2 MB");
});

test("an invalid email is not accepted as an account", async ({ page }) => {
  await page.goto("/builder");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("Password").fill(password);
  await expect(page.getByLabel("Email")).toHaveAttribute("autocomplete", "email");
  await expect(page.getByLabel("Password")).toHaveAttribute("autocomplete", "current-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByLabel("Email")).toHaveJSProperty("validity.valid", false);
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await expect(formAlert(page)).toHaveText("Enter an email address");
  await expect(page.getByRole("button", { name: "Publish" })).toHaveCount(0);
});
