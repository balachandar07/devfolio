export function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Set ${name} before running end-to-end tests.`);
  }
  return value;
}

export function portfolioSlug(email: string): string {
  const local = email.split("@", 1)[0]?.toLowerCase() ?? "";
  const hyphenated = local.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const collapsed = hyphenated.replace(/-{2,}/g, "-").slice(0, 48);
  return collapsed || "user";
}
