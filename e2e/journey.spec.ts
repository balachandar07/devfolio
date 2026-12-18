import { expect, test } from "@playwright/test";
import { addForm, createAccount, formAlert, formStatus, openPanel, saveProfile, saveSite, saveSocials } from "./builder";
import { requiredEnv } from "./env";

const email = requiredEnv("E2E_EMAIL");
const password = requiredEnv("E2E_PASSWORD");
const apiUrl = requiredEnv("E2E_API_URL");

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const pdf = Buffer.from("%PDF-1.7\nend\n");

test("the owner can edit, upload, preview, publish, and restore the sample page", async ({ page }) => {
  await createAccount(page, email, password);
  await saveProfile(page);
  await page.reload();
  await expect(page.getByLabel("Name")).toHaveValue("Example Owner");

  await saveSite(page);
  await saveSocials(page, "owner@example.com");

  await openPanel(page, "Skills");
  const skillForm = addForm(page, "Add skill");
  await skillForm.getByLabel("Skill group").fill("Languages");
  await skillForm.getByLabel("Items").fill("Python");
  await skillForm.getByRole("button", { name: "Add skill" }).click();
  await expect(formStatus(page)).toHaveText("Skill added.");
  const savedSkill = page.locator("form").filter({ has: page.getByRole("button", { name: "Delete skill" }) });
  await savedSkill.getByLabel("Skill group").fill("Languages updated");
  await savedSkill.getByRole("button", { name: "Save skill" }).click();
  await expect(savedSkill.getByLabel("Skill group")).toHaveValue("Languages updated");
  await savedSkill.getByRole("button", { name: "Delete skill" }).click();
  await expect(page.getByRole("button", { name: "Delete skill" })).toHaveCount(0);

  await openPanel(page, "Projects");
  const projectForm = addForm(page, "Add project");
  await projectForm.getByLabel("Project name").fill("Sample Project");
  await projectForm.getByLabel("Summary").fill("A sample project.");
  await projectForm.getByLabel("Technologies").fill("Python");
  await projectForm.getByLabel("Image path or URL").fill("/images/projects/cloud-protect.svg");
  await projectForm.getByLabel("Image description").fill("Diagram");
  await projectForm.getByRole("button", { name: "Add project" }).click();
  await expect(formStatus(page)).toHaveText("Project added.");
  await page.locator("form").filter({ has: page.getByRole("button", { name: "Delete project" }) }).getByRole("button", { name: "Delete project" }).click();
  await expect(page.getByRole("button", { name: "Delete project" })).toHaveCount(0);

  await openPanel(page, "Experience");
  const experienceForm = addForm(page, "Add experience");
  await experienceForm.getByLabel("Role").fill("Tester");
  await experienceForm.getByLabel("Organization").fill("Example Org");
  await experienceForm.getByLabel("Location").fill("Remote");
  await experienceForm.getByLabel("Start").fill("2024");
  await experienceForm.getByLabel("End").fill("2026");
  await experienceForm.getByLabel("Summary").fill("Wrote tests.");
  await experienceForm.getByRole("button", { name: "Add experience" }).click();
  await expect(formStatus(page)).toHaveText("Experience added.");
  await page.locator("form").filter({ has: page.getByRole("button", { name: "Delete experience" }) }).getByRole("button", { name: "Delete experience" }).click();
  await expect(page.getByRole("button", { name: "Delete experience" })).toHaveCount(0);

  await openPanel(page, "Education");
  const educationForm = addForm(page, "Add education");
  await educationForm.getByLabel("Credential").fill("Test credential");
  await educationForm.getByLabel("Organization").fill("Example School");
  await educationForm.getByLabel("Location").fill("Remote");
  await educationForm.getByLabel("Start").fill("2020");
  await educationForm.getByLabel("End").fill("2022");
  await educationForm.getByLabel("Summary").fill("Studied testing.");
  await educationForm.getByRole("button", { name: "Add education" }).click();
  await expect(formStatus(page)).toHaveText("Education added.");
  await page.locator("form").filter({ has: page.getByRole("button", { name: "Delete education" }) }).getByRole("button", { name: "Delete education" }).click();
  await expect(page.getByRole("button", { name: "Delete education" })).toHaveCount(0);

  await openPanel(page, "Uploads");
  await page.getByLabel("Image or resume").setInputFiles({
    name: "notes.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>"),
  });
  await page.getByRole("button", { name: "Upload file" }).click();
  await expect(formAlert(page)).toContainText("Choose a JPEG, PNG, WebP, or PDF file");

  await page.getByLabel("Image or resume").setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: png,
  });
  await page.getByRole("button", { name: "Upload file" }).click();
  await expect(formStatus(page)).toContainText("File uploaded.");
  const uploadedUrl = await page.getByLabel("Uploaded file URL").inputValue();
  expect(uploadedUrl).toMatch(/^\/api\/v1\/uploads\/[0-9a-f-]+\.png$/);
  const draftDownload = await page.request.get(`${apiUrl}${uploadedUrl}`);
  expect(draftDownload.status()).toBe(404);
  await openPanel(page, "Profile");
  await page.getByLabel("Portrait path or URL").fill(uploadedUrl);
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(formStatus(page)).toHaveText("Profile saved.");

  await openPanel(page, "Uploads");
  await page.getByLabel("Image or resume").setInputFiles({
    name: "resume.pdf",
    mimeType: "application/pdf",
    buffer: pdf,
  });
  await page.getByRole("button", { name: "Upload file" }).click();
  await expect(formStatus(page)).toContainText("File uploaded.");

  await openPanel(page, "Preview");
  await expect(page.getByRole("heading", { name: "Example Owner" })).toBeVisible();

  await page.getByRole("button", { name: "Publish" }).click();
  await expect(formStatus(page)).toHaveText("Published.");
  const publishedDownload = await page.request.get(`${apiUrl}${uploadedUrl}`);
  expect(publishedDownload.status()).toBe(200);

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Example Owner" })).toBeVisible();
  await expect(page.getByText("Add skill groups in the builder to show them here.")).toBeVisible();
  await expect(page.getByText("Add projects in the builder to show them here.")).toBeVisible();
  await expect(page.getByText("Add experience in the builder to show it here.")).toBeVisible();
  await expect(page.getByText("Add education in the builder to show it here.")).toBeVisible();

  await page.goto("/builder");
  await page.getByRole("button", { name: "Unpublish" }).click();
  await expect(formStatus(page)).toHaveText("Unpublished.");
  const hiddenDownload = await page.request.get(`${apiUrl}${uploadedUrl}`);
  expect(hiddenDownload.status()).toBe(404);

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Balachandar S" })).toBeVisible();
});
