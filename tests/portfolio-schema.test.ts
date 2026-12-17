import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import rawPortfolio from "@/config/portfolio.json";
import { createMetadata } from "@/lib/metadata";
import { getNavigation, getSiteUrl } from "@/lib/portfolio";
import { PortfolioConfigError, parsePortfolio } from "@/lib/schema";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/structured-data";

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
    expect(portfolio.socials.additional).toEqual([]);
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
    expect(data.image).toBe("http://localhost:3000/images/balachandar.jpg");
    expect(data.sameAs).toEqual(["https://github.com/balachandar07"]);
  });

  it("adds a real extra social link to structured data and skips example.com", () => {
    const draft = clonePortfolio();
    (draft.socials as { additional: Array<{ label: string; href: string }> }).additional = [
      { label: "Website", href: "https://example.com" },
      { label: "Mastodon", href: "https://example.org/profile" },
      { label: "GitHub again", href: "https://github.com/balachandar07" },
    ];

    expect(buildPersonJsonLd(parsePortfolio(draft), "http://localhost:3000").sameAs).toEqual([
      "https://github.com/balachandar07",
      "https://example.org/profile",
    ]);
  });

  it("uses an absolute portrait URL in structured data", () => {
    const draft = clonePortfolio();
    (draft.profile as { image: string }).image = "https://cdn.example.org/portrait.jpg";

    expect(buildPersonJsonLd(parsePortfolio(draft), "http://localhost:3000").image).toBe(
      "https://cdn.example.org/portrait.jpg",
    );
  });

  it("escapes structured data so a value cannot close the script tag", () => {
    expect(serializeJsonLd({ name: "</script><script>" })).toBe('{"name":"\\u003c/script>\\u003cscript>"}');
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
      images: [{ url: "/images/balachandar.jpg", alt: "Portrait of Balachandar S" }],
    });

    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("fills omitted optional fields without changing the Balachandar profile", () => {
    const draft = clonePortfolio();
    delete draft.theme;
    delete draft.sectionOrder;
    delete (draft.site as { url?: string }).url;
    delete (draft.site as { locale?: string }).locale;
    delete (draft.sections as { home: { enabled?: boolean } }).home.enabled;
    const experience = draft.experience as Array<{ highlights?: string[] }>;
    delete experience[0]?.highlights;
    delete draft.skills;

    const portfolio = parsePortfolio(draft);

    expect(portfolio.profile.name).toBe("Balachandar S");
    expect(portfolio.site.url).toBe("http://localhost:3000");
    expect(portfolio.site.locale).toBe("en");
    expect(portfolio.theme).toEqual({ defaultMode: "system", preset: "indigo" });
    expect(portfolio.sectionOrder).toEqual([
      "home",
      "about",
      "skills",
      "projects",
      "experience",
      "education",
      "contact",
    ]);
    expect(portfolio.sections.home.enabled).toBe(true);
    expect(portfolio.experience[0]?.highlights).toEqual([]);
    expect(portfolio.skills).toEqual([]);
    expect(portfolio.socials.additional).toEqual([]);
  });

  it("rejects an empty project URL and accepts a missing one", () => {
    const emptyUrl = clonePortfolio();
    (emptyUrl.projects as Array<{ liveUrl?: string }>)[0]!.liveUrl = "";
    expect(() => parsePortfolio(emptyUrl)).toThrow(/projects\.0\.liveUrl/);

    const missingUrl = clonePortfolio();
    delete (missingUrl.projects as Array<{ liveUrl?: string }>)[0]?.liveUrl;
    expect(parsePortfolio(missingUrl).projects[0]?.liveUrl).toBeUndefined();
  });

  it("rejects an unsupported URL scheme with a field path", () => {
    const draft = clonePortfolio();
    (draft.socials as { github: string }).github = "ftp://example.com/repo";

    expect(() => parsePortfolio(draft)).toThrow(/socials\.github/);
    expect(() => parsePortfolio(draft)).toThrow(/http or https URL/);
  });

  it("follows a reordered section list", () => {
    const draft = clonePortfolio();
    draft.sectionOrder = ["contact", "home", "about", "skills", "projects", "experience", "education"];

    expect(getNavigation(parsePortfolio(draft)).map((item) => item.id)[0]).toBe("contact");
  });

  it("accepts the example configuration", () => {
    const example = JSON.parse(
      readFileSync(path.join(process.cwd(), "examples/portfolio.example.json"), "utf8"),
    ) as unknown;
    const portfolio = parsePortfolio(example);

    expect(portfolio.profile.name).toBe("Example Developer");
    expect(portfolio.site.url).toBe("http://localhost:3000");
    expect(portfolio.theme.preset).toBe("indigo");
    expect(portfolio.experience[0]?.highlights).toEqual([]);
    expect(portfolio.socials.additional).toEqual([
      { label: "Website", href: "https://example.com" },
    ]);
  });
});
