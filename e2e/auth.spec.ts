import { expect, test } from "@playwright/test";
import { createAccount, formAlert, signIn } from "./builder";
import { requiredEnv } from "./env";

const password = requiredEnv("E2E_PASSWORD");

test("registration, refresh, sign-out, and sign-in keep the session in this browser", async ({ page }) => {
  const email = `e2e-auth-${Date.now()}@example.com`;
  await createAccount(page, email, password);
  await page.reload();
  await expect(page.getByRole("button", { name: "Publish" })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();

  await signIn(page, email, password);
  await expect(page.getByText(/Not published/)).toBeVisible();
});

test("a short password is rejected before the API is called", async ({ page }) => {
  await page.goto("/builder");
  await page.getByLabel("Email").fill("short-password@example.com");
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Sign in" }).click();
  const passwordField = page.getByLabel("Password");
  await expect(passwordField).toHaveAttribute("aria-invalid", "true");
  const describedBy = await passwordField.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  await expect(page.locator(`[id="${describedBy}"]`)).toHaveText("Use at least 8 characters");
  await expect(formAlert(page)).toHaveText("Use at least 8 characters");
});

test("the password field is reached from the email field with the keyboard", async ({ page }) => {
  await page.goto("/builder");
  await page.getByLabel("Email").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password")).toBeFocused();
});
