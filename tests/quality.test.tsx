import { createElement, type ReactElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const { priority, fill, ...rest } = props;
    return createElement("img", {
      ...rest,
      "data-priority": priority ? "true" : undefined,
      "data-fill": fill ? "true" : undefined,
    });
  },
}));

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import rawPortfolio from "@/config/portfolio.json";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipLink } from "@/components/layout/SkipLink";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { getNavigation, getPortfolio, getSiteUrl } from "@/lib/portfolio";

function renderWithTheme(ui: ReactElement) {
  return render(<ThemeProvider defaultMode="light">{ui}</ThemeProvider>);
}

describe("quality checks", () => {
  it("exposes the skip link, hash links, and one heading outline", () => {
    const portfolio = getPortfolio();

    renderWithTheme(
      <>
        <SkipLink />
        <Navbar
          brand={portfolio.site.brand}
          logoSrc={portfolio.site.logo}
          homeHref="#home"
          items={getNavigation(portfolio)}
        />
        <main id="main">
          <Hero
            id="home"
            profile={portfolio.profile}
            socials={portfolio.socials}
            projectsHref="#projects"
          />
          <Projects section={portfolio.sections.projects} projects={portfolio.projects} />
          <Skills section={portfolio.sections.skills} skills={portfolio.skills} />
        </main>
        <Footer
          name={portfolio.profile.name}
          brand={portfolio.site.brand}
          copyrightYear={portfolio.site.copyrightYear}
          homeHref="#home"
        />
      </>,
    );

    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Balachandar S" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: portfolio.sections.projects.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: portfolio.skills[0]?.name })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary" }).querySelector('a[href="/#contact"]')).toHaveAttribute(
      "href",
      "/#contact",
    );
    expect(screen.getByRole("img", { name: portfolio.profile.imageAlt })).toHaveAttribute(
      "sizes",
      "(min-width: 640px) 24rem, 20rem",
    );
    expect(screen.getByRole("img", { name: portfolio.profile.imageAlt })).toHaveAttribute("data-priority", "true");
  });

  it("hides the page from the keyboard while the mobile menu is open", () => {
    const portfolio = getPortfolio();

    renderWithTheme(
      <>
        <Navbar
          brand={portfolio.site.brand}
          logoSrc={portfolio.site.logo}
          homeHref="#home"
          items={[{ id: "home", label: "Home" }]}
        />
        <main id="main">
          <a href="#home">Page content</a>
        </main>
        <Footer
          name={portfolio.profile.name}
          brand={portfolio.site.brand}
          copyrightYear={portfolio.site.copyrightYear}
          homeHref="#home"
        />
      </>,
    );

    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    const menuButton = screen.getByRole("button", { name: "Open menu" });

    fireEvent.click(menuButton);

    expect(main?.inert).toBe(true);
    expect(footer?.inert).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("navigation", { name: "Mobile" })).toHaveFocus();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(main?.inert).toBe(false);
    expect(footer?.inert).toBe(false);
    expect(document.body.style.overflow).toBe("");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
  });

  it("switches the theme from the toggle", () => {
    renderWithTheme(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));

    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeInTheDocument();
  });

  it("publishes the canonical origin in the sitemap and robots file", () => {
    const portfolio = getPortfolio();
    const siteUrl = getSiteUrl(portfolio);

    expect(sitemap()).toEqual([
      {
        url: siteUrl,
        changeFrequency: "monthly",
        priority: 1,
      },
    ]);
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/builder" },
      sitemap: `${siteUrl}/sitemap.xml`,
    });
    expect(rawPortfolio.profile.name).toBe("Balachandar S");
  });
});
