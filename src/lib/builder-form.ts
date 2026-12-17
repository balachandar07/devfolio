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
    site: draft.site ?? undefined,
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
