import { expect, type Locator, type Page } from "@playwright/test";

const sections = ["about", "skills", "projects", "experience", "education", "contact"] as const;

export function formAlert(page: Page): Locator {
  return page.locator("main p[role='alert']");
}

export function formStatus(page: Page): Locator {
  return page.locator("main p[role='status']");
}

export async function createAccount(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/builder");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  const signedIn = page.getByRole("button", { name: "Publish" });
  const duplicate = formAlert(page).filter({ hasText: "already exists" });
  await Promise.race([signedIn.waitFor(), duplicate.waitFor()]);
  if (await duplicate.isVisible()) {
    await page.getByRole("button", { name: "Sign in" }).click();
  }
  await expect(signedIn).toBeVisible();
}

export async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/builder");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Publish" })).toBeVisible();
}

export async function openPanel(page: Page, name: string): Promise<void> {
  await page.getByRole("navigation", { name: "Builder sections" }).getByRole("button", { name }).click();
}

export async function saveProfile(page: Page): Promise<void> {
  await openPanel(page, "Profile");
  await page.getByLabel("Name").fill("Example Owner");
  await page.getByLabel("Designation").fill("Engineer");
  await page.getByLabel("Location").fill("Test City");
  await page.getByLabel("Projects link label").fill("Projects");
  await page.getByLabel("Introduction").fill("Builds test software.");
  await page.getByLabel("About paragraphs").fill("One paragraph.");
  await page.getByLabel("Available label", { exact: true }).fill("Open");
  await page.getByLabel("Unavailable label", { exact: true }).fill("Not listed");
  await page.getByLabel("Portrait path or URL").fill("/images/balachandar.jpg");
  await page.getByLabel("Portrait description").fill("Portrait");
  await page.getByLabel("Resume path or URL").fill("/resume/bala_resume_07.pdf");
  await page.getByLabel("Resume label").fill("Resume");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(formStatus(page)).toHaveText("Profile saved.");
}

export async function saveSite(page: Page): Promise<void> {
  await openPanel(page, "Site");
  await page.getByLabel("Brand").fill("E2E Folio");
  await page.getByLabel("Title", { exact: true }).first().fill("Example Owner | Engineer");
  await page.getByLabel("Site URL").fill("http://127.0.0.1:3000");
  await page.getByLabel("Locale").fill("en");
  await page.getByLabel("Copyright year").fill("2026");
  await page.getByLabel("Logo path or URL").fill("/icons/logo.svg");
  await page.getByRole("textbox", { name: "Description" }).first().fill("A portfolio built by the end-to-end test.");
  await page.getByLabel("Keywords").fill("testing");
  await page.getByLabel("Sample notice").fill("End-to-end sample.");
  const home = page.getByRole("group", { name: "home" });
  await home.getByLabel("Label").fill("Home");
  for (const id of sections) {
    const group = page.getByRole("group", { name: id });
    await group.getByLabel("Label").fill(id);
    await group.getByLabel("Eyebrow").fill("Eyebrow");
    await group.getByLabel("Title").fill("Title");
    await group.getByLabel("Description").fill("Description");
  }
  await page.getByRole("button", { name: "Save site" }).click();
  await expect(formStatus(page)).toHaveText("Site saved.");
}

export async function saveSocials(page: Page, email: string): Promise<void> {
  await openPanel(page, "Socials");
  await page.getByLabel("GitHub URL").fill("https://github.com/example");
  await page.getByLabel("LinkedIn URL").fill("https://www.linkedin.com/in/example");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Save social links" }).click();
  await expect(formStatus(page)).toHaveText("Social links saved.");
}

export function addForm(page: Page, buttonName: string): Locator {
  return page.locator("form").filter({ has: page.getByRole("button", { name: buttonName, exact: true }) });
}
