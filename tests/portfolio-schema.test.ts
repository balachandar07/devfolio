import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import rawPortfolio from "@/config/portfolio.json";
import { createMetadata } from "@/lib/metadata";
import { getNavigation, getSiteUrl } from "@/lib/portfolio";
import { PortfolioConfigError, parsePortfolio } from "@/lib/schema";
import { buildPersonJsonLd } from "@/lib/structured-data";

function clonePortfolio(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(rawPortfolio)) as Record<string, unknown>;
}

describe("portfolio configuration", () => {
  it("accepts the sample portfolio", () => {
    const portfolio = parsePortfolio(rawPortfolio);

    expect(portfolio.profile.name).toBe("Balachandar S");
    expect(portfolio.site.brand).toBe("DevFolio");
    expect(portfolio.socials.github).toBe("https://github.com/balachandar07");
    expect(portfolio.profile.resumeUrl).toBe("/resume/bala_resume_07.pdf");
    expect(portfolio.theme.defaultMode).toBe("system");
    expect(getNavigation(portfolio).map((item) => item.label)).toEqual([
      "Home",
      "About",
      "Skills",
      "Projects",
      "Experience",
      "Education",
      "Contact",
    ]);
  });

  it("points local assets at files that exist", () => {
    const portfolio = parsePortfolio(rawPortfolio);
    const files = [
      portfolio.site.logo,
      portfolio.profile.image,
      portfolio.profile.resumeUrl,
      ...portfolio.projects.map((project) => project.image),
    ];

    for (const file of files) {
      expect(file.startsWith("/")).toBe(true);
      expect(existsSync(path.join(process.cwd(), "public", file))).toBe(true);
    }
  });

  it("omits disabled sections from navigation", () => {
    const draft = clonePortfolio();
    const sections = draft.sections as { education: { enabled: boolean } };
    sections.education.enabled = false;

    const navigation = getNavigation(parsePortfolio(draft));

    expect(navigation.map((item) => item.id)).not.toContain("education");
  });

  it("rejects a missing name with the field path", () => {
    const draft = clonePortfolio();
    const profile = draft.profile as { name?: string };
    delete profile.name;

    expect(() => parsePortfolio(draft)).toThrow(PortfolioConfigError);
    expect(() => parsePortfolio(draft)).toThrow(/profile\.name/);
  });

  it("rejects an invalid email", () => {
    const draft = clonePortfolio();
    (draft.socials as { email: string }).email = "not-an-email";

    expect(() => parsePortfolio(draft)).toThrow(/socials\.email/);
  });

  it("rejects javascript URLs", () => {
    const draft = clonePortfolio();
    (draft.socials as { github: string }).github = "javascript:alert(1)";

    expect(() => parsePortfolio(draft)).toThrow(/socials\.github/);
  });

  it("rejects unknown personal fields", () => {
    const draft = clonePortfolio();
    (draft.profile as { nickname?: string }).nickname = "Jo";

    expect(() => parsePortfolio(draft)).toThrow(/profile/);
  });

  it("rejects a section order that repeats a section", () => {
    const draft = clonePortfolio();
    draft.sectionOrder = ["home", "home", "skills", "projects", "experience", "education", "contact"];

    expect(() => parsePortfolio(draft)).toThrow(/sectionOrder/);
  });

  it("prefers a valid public site URL and ignores an invalid one", () => {
    const portfolio = parsePortfolio(rawPortfolio);
    const previous = process.env.NEXT_PUBLIC_SITE_URL;

    process.env.NEXT_PUBLIC_SITE_URL = "https://portfolio.example.com/";
    expect(getSiteUrl(portfolio)).toBe("https://portfolio.example.com");

    process.env.NEXT_PUBLIC_SITE_URL = "not a url";
    expect(getSiteUrl(portfolio)).toBe(portfolio.site.url);

    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("includes the real GitHub profile and omits the LinkedIn placeholder", () => {
    const portfolio = parsePortfolio(rawPortfolio);
    const data = buildPersonJsonLd(portfolio, "http://localhost:3000");

    expect(data.name).toBe("Balachandar S");
    expect(data.sameAs).toEqual(["https://github.com/balachandar07"]);
  });

  it("includes a real profile URL in sameAs", () => {
    const draft = clonePortfolio();
    (draft.socials as { github: string }).github = "https://github.com/devfolio-sample";
    const portfolio = parsePortfolio(draft);

    expect(buildPersonJsonLd(portfolio, "http://localhost:3000").sameAs).toEqual([
      "https://github.com/devfolio-sample",
    ]);
  });

  it("adds a real LinkedIn profile to sameAs and omits one without a slug", () => {
    const withProfile = clonePortfolio();
    (withProfile.socials as { linkedin: string }).linkedin = "https://www.linkedin.com/in/balachandar";

    expect(buildPersonJsonLd(parsePortfolio(withProfile), "http://localhost:3000").sameAs).toEqual([
      "https://github.com/balachandar07",
      "https://www.linkedin.com/in/balachandar",
    ]);

    const withoutSlug = clonePortfolio();
    (withoutSlug.socials as { linkedin: string }).linkedin = "https://www.linkedin.com/in/";

    expect(buildPersonJsonLd(parsePortfolio(withoutSlug), "http://localhost:3000").sameAs).toEqual([
      "https://github.com/balachandar07",
    ]);
  });

  it("publishes the personal title, description, canonical URL, and Open Graph metadata", () => {
    const previous = process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.NEXT_PUBLIC_SITE_URL;

    const portfolio = parsePortfolio(rawPortfolio);
    const metadata = createMetadata(portfolio);

    expect(metadata.title).toBe("Balachandar S | Python Backend Developer");
    expect(metadata.description).toBe(portfolio.site.description);
    expect(metadata.applicationName).toBe("DevFolio");
    expect(metadata.alternates).toEqual({ canonical: "http://localhost:3000" });
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      url: "http://localhost:3000",
      title: "Balachandar S | Python Backend Developer",
      description: portfolio.site.description,
      siteName: "DevFolio",
      locale: "en",
      images: [{ url: "/images/balachandar.jpg", alt: "Portrait of Balachandar S" }],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Balachandar S | Python Backend Developer",
      description: portfolio.site.description,
      images: ["/images/balachandar.jpg"],
    });

    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });
});
