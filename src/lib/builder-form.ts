import type { DraftRecord } from "@/lib/builder-draft";
import { sectionIds, type Project, type SectionId, type SocialLink } from "@/types/portfolio";

export function splitList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function joinList(values: readonly string[] | null | undefined): string {
  return (values ?? []).join("\n");
}

export function parseAdditional(value: string): SocialLink[] {
  return splitList(value).map((line) => {
    const separator = line.indexOf("|");
    if (separator === -1) {
      return { label: line.trim(), href: "" };
    }
    return {
      label: line.slice(0, separator).trim(),
      href: line.slice(separator + 1).trim(),
    };
  });
}

export function formatAdditional(links: readonly SocialLink[] | null | undefined): string {
  return (links ?? []).map((link) => `${link.label} | ${link.href}`).join("\n");
}

export function isSectionOrder(values: readonly string[]): values is SectionId[] {
  return values.length === sectionIds.length && sectionIds.every((id) => values.includes(id));
}

export function projectPayload(input: {
  name: string;
  summary: string;
  technologies: string;
  image: string;
  imageAlt: string;
  liveUrl: string;
  repositoryUrl: string;
}): Project {
  const payload: Project = {
    name: input.name.trim(),
    summary: input.summary.trim(),
    technologies: splitList(input.technologies),
    image: input.image.trim(),
    imageAlt: input.imageAlt.trim(),
  };
  const liveUrl = input.liveUrl.trim();
  const repositoryUrl = input.repositoryUrl.trim();
  if (liveUrl) {
    payload.liveUrl = liveUrl;
  }
  if (repositoryUrl) {
    payload.repositoryUrl = repositoryUrl;
  }
  return payload;
}

function withoutId<T extends { id: string }>(item: T): Omit<T, "id"> {
  return Object.fromEntries(Object.entries(item).filter(([key]) => key !== "id")) as Omit<T, "id">;
}

export function draftToPortfolioInput(draft: DraftRecord): unknown {
  return {
    site: draft.site ? withoutBlankSampleNotice(draft.site) : undefined,
    profile: draft.profile ?? undefined,
    socials: draft.socials ?? undefined,
    theme: draft.theme ?? undefined,
    sectionOrder: draft.sectionOrder ?? undefined,
    sections: draft.sections ?? undefined,
    skills: draft.skills.map(withoutId),
    projects: draft.projects.map((project) => {
      const rest = withoutId(project);
      if (!rest.liveUrl) {
        delete rest.liveUrl;
      }
      if (!rest.repositoryUrl) {
        delete rest.repositoryUrl;
      }
      return rest;
    }),
    experience: draft.experience.map(withoutId),
    education: draft.education.map(withoutId),
  };
}

export function requiredTextError(value: string): string | undefined {
  return value.trim() ? undefined : "Enter a value";
}

export function httpUrlError(value: string): string | undefined {
  const missing = requiredTextError(value);
  if (missing) {
    return missing;
  }
  return isHttpUrl(value.trim()) ? undefined : "Enter an http or https URL";
}

export function optionalHttpUrlError(value: string): string | undefined {
  return value.trim() ? httpUrlError(value) : undefined;
}

export function assetPathError(value: string): string | undefined {
  const missing = requiredTextError(value);
  if (missing) {
    return missing;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("..")) {
    return undefined;
  }
  return isHttpUrl(trimmed) ? undefined : "Use a root-relative path or an http or https URL";
}

export function emailAddressError(value: string): string | undefined {
  const missing = requiredTextError(value);
  if (missing) {
    return missing;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : "Enter an email address";
}

export function passwordError(value: string): string | undefined {
  return value.length >= 8 ? undefined : "Use at least 8 characters";
}

export function localeError(value: string): string | undefined {
  const missing = requiredTextError(value);
  if (missing) {
    return missing;
  }
  return /^[a-z]{2}(?:-[A-Z]{2})?$/.test(value.trim()) ? undefined : "Use a locale such as en or en-US";
}

export function copyrightYearError(value: string): string | undefined {
  const missing = requiredTextError(value);
  if (missing) {
    return missing;
  }
  return /^\d{4}$/.test(value.trim()) ? undefined : "Enter a four-digit year";
}

export function listError(value: string, message: string): string | undefined {
  return splitList(value).length > 0 ? undefined : message;
}

export function additionalLinksError(value: string): string | undefined {
  for (const link of parseAdditional(value)) {
    if (!link.label.trim() || !link.href.trim()) {
      return "Enter a label and an http or https URL";
    }
    if (!isHttpUrl(link.href)) {
      return "Enter an http or https URL";
    }
  }
  return undefined;
}

const IMAGE_BYTE_LIMIT = 2 * 1024 * 1024;
const RESUME_BYTE_LIMIT = 5 * 1024 * 1024;

export function uploadSizeError(file: { name: string; type: string; size: number }): string | undefined {
  const pdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (pdf) {
    return file.size > RESUME_BYTE_LIMIT ? "Resume files must be 5 MB or smaller" : undefined;
  }
  return file.size > IMAGE_BYTE_LIMIT ? "Image files must be 2 MB or smaller" : undefined;
}

export function firstError(errors: Record<string, string | undefined>): string {
  for (const message of Object.values(errors)) {
    if (message) {
      return message;
    }
  }
  return "";
}

export function withoutBlankSampleNotice<T extends { sampleNotice?: string | null }>(
  site: T,
): Omit<T, "sampleNotice"> & { sampleNotice?: string } {
  const { sampleNotice, ...rest } = site;
  if (typeof sampleNotice === "string" && sampleNotice.trim()) {
    return { ...rest, sampleNotice: sampleNotice.trim() };
  }
  return rest;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function errorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object" || !("detail" in body)) {
    return fallback;
  }
  const detail = body.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (!Array.isArray(detail)) {
    return fallback;
  }
  const messages = detail
    .map((item) => {
      if (!item || typeof item !== "object" || !("msg" in item) || typeof item.msg !== "string") {
        return "";
      }
      return item.msg.replace(/^Value error,\s*/, "").trim();
    })
    .filter(Boolean);
  return messages.length > 0 ? messages.join(" ") : fallback;
}
