import { afterEach, describe, expect, it } from "vitest";
import { getApiUrl, getPortfolioSlug } from "@/lib/api-url";
import { isUploadPath, resolveAssetUrl } from "@/lib/assets";
import {
  additionalLinksError,
  assetPathError,
  copyrightYearError,
  draftToPortfolioInput,
  emailAddressError,
  errorMessage,
  isSectionOrder,
  localeError,
  parseAdditional,
  passwordError,
  projectPayload,
  requiredTextError,
  splitList,
  uploadSizeError,
  withoutBlankSampleNotice,
} from "@/lib/builder-form";

describe("builder helpers", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_API_URL;
    delete process.env.NEXT_PUBLIC_PORTFOLIO_SLUG;
  });

  it("ignores a missing or invalid API URL", () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    expect(getApiUrl()).toBeNull();

    process.env.NEXT_PUBLIC_API_URL = "not a url";
    expect(getApiUrl()).toBeNull();

    process.env.NEXT_PUBLIC_API_URL = "http://127.0.0.1:8000/";
    expect(getApiUrl()).toBe("http://127.0.0.1:8000");
    expect(getPortfolioSlug()).toBeNull();
    process.env.NEXT_PUBLIC_PORTFOLIO_SLUG = "Ada";
    expect(getPortfolioSlug()).toBeNull();
    process.env.NEXT_PUBLIC_PORTFOLIO_SLUG = "ada-smith";
    expect(getPortfolioSlug()).toBe("ada-smith");

    const upload = "/api/v1/uploads/11111111-1111-4111-8111-111111111111.png";
    expect(isUploadPath(upload)).toBe(true);
    expect(isUploadPath("/images/portrait.jpg")).toBe(false);
    expect(resolveAssetUrl("/images/portrait.jpg", "http://127.0.0.1:8000")).toBe("/images/portrait.jpg");
    expect(resolveAssetUrl(upload, null)).toBe(upload);
    expect(resolveAssetUrl(upload, "http://127.0.0.1:8000")).toBe(`http://127.0.0.1:8000${upload}`);
  });

  it("keeps list items and drops blank optional project URLs", () => {
    expect(splitList(" Python \n\n Flask ")).toEqual(["Python", "Flask"]);
    expect(parseAdditional("Website | https://example.org")).toEqual([
      { label: "Website", href: "https://example.org" },
    ]);
    expect(isSectionOrder(["contact", "home", "about", "skills", "projects", "experience", "education"])).toBe(true);
    expect(isSectionOrder(["home", "home"])).toBe(false);

    const project = projectPayload({
      name: "Widget",
      summary: "A widget.",
      technologies: "Python",
      image: "/images/widget.png",
      imageAlt: "Widget",
      liveUrl: "  ",
      repositoryUrl: "",
    });

    expect(project.liveUrl).toBeUndefined();
    expect(project.repositoryUrl).toBeUndefined();
    expect(errorMessage({ detail: [{ msg: "Value error, Enter a value" }] }, "failed")).toBe("Enter a value");
  });

  it("checks required text, email, password, and file size before a request", () => {
    expect(requiredTextError("  ")).toBe("Enter a value");
    expect(requiredTextError("Ada")).toBeUndefined();
    expect(emailAddressError("not-an-email")).toBe("Enter an email address");
    expect(emailAddressError("ada@example.com")).toBeUndefined();
    expect(passwordError("short")).toBe("Use at least 8 characters");
    expect(passwordError("correct-horse")).toBeUndefined();
    expect(localeError("english")).toBe("Use a locale such as en or en-US");
    expect(copyrightYearError("26")).toBe("Enter a four-digit year");
    expect(assetPathError("portrait.jpg")).toBe("Use a root-relative path or an http or https URL");
    expect(assetPathError("/images/portrait.jpg")).toBeUndefined();
    expect(additionalLinksError("Website | notes")).toBe("Enter an http or https URL");
    expect(additionalLinksError("")).toBeUndefined();
    expect(uploadSizeError({ name: "big.jpg", type: "image/jpeg", size: 2 * 1024 * 1024 + 1 })).toBe(
      "Image files must be 2 MB or smaller",
    );
    expect(uploadSizeError({ name: "resume.pdf", type: "application/pdf", size: 5 * 1024 * 1024 + 1 })).toBe(
      "Resume files must be 5 MB or smaller",
    );
    expect(uploadSizeError({ name: "portrait.png", type: "image/png", size: 8 })).toBeUndefined();
  });

  it("omits a blank sample notice so preview can parse the draft", () => {
    const site = withoutBlankSampleNotice({
      brand: "DevFolio",
      sampleNotice: null,
    });
    expect(site.sampleNotice).toBeUndefined();
    expect("sampleNotice" in site).toBe(false);

    const draft = {
      id: "portfolio-1",
      published: false,
      publicSlug: "ada",
      site: {
        brand: "DevFolio",
        title: "Example",
        description: "A portfolio.",
        url: "http://127.0.0.1:3000",
        locale: "en",
        keywords: ["testing"],
        copyrightYear: "2026",
        logo: "/icons/logo.svg",
        sampleNotice: null,
      },
      profile: null,
      socials: null,
      theme: null,
      sectionOrder: null,
      sections: null,
      skills: [],
      projects: [],
      experience: [],
      education: [],
    };

    const input = draftToPortfolioInput(draft) as { site: { sampleNotice?: string } };
    expect(input.site.sampleNotice).toBeUndefined();
    expect("sampleNotice" in input.site).toBe(false);
  });
});
