import { afterEach, describe, expect, it } from "vitest";
import { getApiUrl, getPortfolioSlug } from "@/lib/api-url";
import { isUploadPath, resolveAssetUrl } from "@/lib/assets";
import { errorMessage, isSectionOrder, parseAdditional, projectPayload, splitList } from "@/lib/builder-form";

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
});
