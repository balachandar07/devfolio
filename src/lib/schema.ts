import { z } from "zod";
import {
  sectionIds,
  skillIconNames,
  themeModes,
  themePresets,
  type Portfolio,
  type SectionId,
} from "@/types/portfolio";

const requiredText = z.string().trim().min(1, "Required");

const httpUrl = requiredText.refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}, "Must be an http(s) URL");

const assetPath = requiredText.refine((value) => {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("..")) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}, "Must be a root-relative path or an http(s) URL");

const email = requiredText.refine(
  (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  "Must be an email address",
);

const locale = requiredText.regex(/^[a-z]{2}(?:-[A-Z]{2})?$/, "Must be a locale such as en or en-US");

function contentSection<T extends Exclude<SectionId, "home">>(id: T) {
  return z
    .object({
      id: z.literal(id),
      label: requiredText,
      enabled: z.boolean(),
      eyebrow: requiredText,
      title: requiredText,
      description: requiredText,
    })
    .strict();
}

export interface PortfolioIssue {
  path: string;
  message: string;
}

export class PortfolioConfigError extends Error {
  readonly issues: PortfolioIssue[];

  constructor(issues: PortfolioIssue[]) {
    super(
      ["Invalid portfolio configuration.", ...issues.map((issue) => `- ${issue.path}: ${issue.message}`)].join(
        "\n",
      ),
    );
    this.name = "PortfolioConfigError";
    this.issues = issues;
  }
}

export const portfolioSchema = z
  .object({
    site: z
      .object({
        brand: requiredText,
        title: requiredText,
        description: requiredText,
        url: httpUrl,
        locale,
        keywords: z.array(requiredText).min(1),
        copyrightYear: requiredText.regex(/^\d{4}$/, "Must be a four-digit year"),
        logo: assetPath,
        sampleNotice: requiredText.optional(),
      })
      .strict(),
    profile: z
      .object({
        name: requiredText,
        designation: requiredText,
        introduction: requiredText,
        about: z.array(requiredText).min(1),
        location: requiredText,
        availableForOpportunities: z.boolean(),
        availabilityLabel: requiredText,
        unavailableLabel: requiredText,
        image: assetPath,
        imageAlt: requiredText,
        resumeUrl: assetPath,
        resumeLabel: requiredText,
        projectsLabel: requiredText,
      })
      .strict(),
    socials: z
      .object({
        github: httpUrl,
        linkedin: httpUrl,
        email,
      })
      .strict(),
    theme: z
      .object({
        defaultMode: z.enum(themeModes),
        preset: z.enum(themePresets),
      })
      .strict(),
    sectionOrder: z
      .array(z.enum(sectionIds))
      .length(sectionIds.length)
      .refine((order) => new Set(order).size === sectionIds.length, {
        message: "List each section exactly once",
      }),
    sections: z
      .object({
        home: z
          .object({
            id: z.literal("home"),
            label: requiredText,
            enabled: z.boolean(),
          })
          .strict(),
        about: contentSection("about"),
        skills: contentSection("skills"),
        projects: contentSection("projects"),
        experience: contentSection("experience"),
        education: contentSection("education"),
        contact: contentSection("contact"),
      })
      .strict(),
    skills: z.array(
      z
        .object({
          name: requiredText,
          icon: z.enum(skillIconNames),
          items: z.array(requiredText).min(1),
        })
        .strict(),
    ),
    projects: z.array(
      z
        .object({
          name: requiredText,
          summary: requiredText,
          technologies: z.array(requiredText).min(1),
          image: assetPath,
          imageAlt: requiredText,
          liveUrl: httpUrl.optional(),
          repositoryUrl: httpUrl.optional(),
        })
        .strict(),
    ),
    experience: z.array(
      z
        .object({
          role: requiredText,
          organization: requiredText,
          location: requiredText,
          start: requiredText,
          end: requiredText,
          summary: requiredText,
          highlights: z.array(requiredText),
        })
        .strict(),
    ),
    education: z.array(
      z
        .object({
          credential: requiredText,
          organization: requiredText,
          location: requiredText,
          start: requiredText,
          end: requiredText,
          summary: requiredText,
        })
        .strict(),
    ),
  })
  .strict();

export function parsePortfolio(input: unknown): Portfolio {
  const result = portfolioSchema.safeParse(input);

  if (!result.success) {
    throw new PortfolioConfigError(
      result.error.issues.map((issue) => ({
        path: issue.path.length > 0 ? issue.path.join(".") : "config",
        message: issue.message,
      })),
    );
  }

  return result.data;
}
