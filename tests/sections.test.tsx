import { createElement } from "react";
import { render, screen } from "@testing-library/react";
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

import rawPortfolio from "@/config/portfolio.json";
import { Footer, formatCopyrightYear } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { getNavigation } from "@/lib/portfolio";
import { parsePortfolio } from "@/lib/schema";

const portfolio = parsePortfolio(rawPortfolio);

describe("configured portfolio sections", () => {
  it("renders the about paragraphs from configuration", () => {
    render(<About section={portfolio.sections.about} paragraphs={portfolio.profile.about} />);

    expect(screen.getByRole("heading", { name: "Professional background" })).toBeInTheDocument();
    expect(screen.getByText(/Python Backend Developer with 4\+ years/)).toBeInTheDocument();
    expect(screen.getByText(/Softcell Technologies Global Pvt\. Ltd\./)).toBeInTheDocument();
    expect(screen.getByText(/Aionion Investment Services Pvt\. Ltd\./)).toBeInTheDocument();
    expect(screen.queryByText(/Jordan Hale/)).not.toBeInTheDocument();
  });

  it("renders every skill category and its items", () => {
    render(<Skills section={portfolio.sections.skills} skills={portfolio.skills} />);

    for (const group of portfolio.skills) {
      expect(screen.getByRole("heading", { name: group.name })).toBeInTheDocument();
      for (const item of group.items) {
        expect(screen.getByText(item)).toBeInTheDocument();
      }
    }
  });

  it("renders project cards and technology badges without invented links", () => {
    render(<Projects section={portfolio.sections.projects} projects={portfolio.projects} />);

    expect(screen.getByRole("heading", { name: "CloudProtect - Cloud Security Platform" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Firewall Audit Compliance" })).toBeInTheDocument();
    expect(screen.getByText("Boto3")).toBeInTheDocument();
    expect(screen.getByText("BeautifulSoup")).toBeInTheDocument();
    expect(screen.queryByText("CIS compliance")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Live site" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Source" })).not.toBeInTheDocument();
  });

  it("renders the experience timeline without invented Aionion duties", () => {
    render(<Experience section={portfolio.sections.experience} experience={portfolio.experience} />);

    expect(screen.getByRole("heading", { name: "Software Developer - Python Backend" })).toBeInTheDocument();
    expect(screen.getByText("April 2023 – Present")).toBeInTheDocument();
    expect(screen.getByText("CloudProtect cloud security product.")).toBeInTheDocument();
    expect(screen.getByText("PostgreSQL data management.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Executive - Portfolio Application Development" })).toBeInTheDocument();
    expect(screen.getByText("November 2022 – March 2023")).toBeInTheDocument();
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
  });

  it("renders education without unpublished dates", () => {
    render(<Education section={portfolio.sections.education} education={portfolio.education} />);

    expect(screen.getByRole("heading", { name: "Master of Computer Applications" })).toBeInTheDocument();
    expect(screen.getAllByText(/Periyar University/).length).toBeGreaterThan(0);
    expect(screen.queryByText("Not listed")).not.toBeInTheDocument();
  });

  it("renders contact with GitHub and email, and hides the LinkedIn placeholder", () => {
    render(
      <Contact
        section={portfolio.sections.contact}
        profile={portfolio.profile}
        socials={portfolio.socials}
      />,
    );

    expect(screen.getByRole("link", { name: "balaselvam0605@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:balaselvam0605@gmail.com",
    );
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/balachandar07",
    );
    expect(screen.queryByRole("link", { name: "LinkedIn" })).not.toBeInTheDocument();
    expect(screen.queryByText(/example\.com/)).not.toBeInTheDocument();
  });

  it("points the resume control at the configured PDF", () => {
    render(
      <Hero
        id="home"
        profile={portfolio.profile}
        socials={portfolio.socials}
        projectsHref="#projects"
      />,
    );

    const resume = screen.getByRole("link", { name: "Download Resume" });
    expect(resume).toHaveAttribute("href", "/resume/bala_resume_07.pdf");
    expect(resume).toHaveAttribute("download");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/balachandar07",
    );
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      "mailto:balaselvam0605@gmail.com",
    );
  });

  it("exposes the seven section hashes in navigation", () => {
    const items = getNavigation(portfolio);

    render(
      <ThemeProvider defaultMode="light">
        <Navbar
          brand={portfolio.site.brand}
          logoSrc={portfolio.site.logo}
          homeHref="#home"
          items={items}
        />
      </ThemeProvider>,
    );

    expect(items.map((item) => item.id)).toEqual([
      "home",
      "about",
      "skills",
      "projects",
      "experience",
      "education",
      "contact",
    ]);

    for (const item of items) {
      expect(screen.getByRole("link", { name: item.label })).toHaveAttribute("href", `/#${item.id}`);
    }
  });

  it("keeps the footer year current and credits the template separately from the owner", () => {
    render(
      <Footer
        name={portfolio.profile.name}
        brand={portfolio.site.brand}
        copyrightYear={portfolio.site.copyrightYear}
        homeHref="#home"
      />,
    );

    expect(
      screen.getByText(
        `© ${formatCopyrightYear(portfolio.site.copyrightYear, new Date())} ${portfolio.profile.name}`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "DevFolio" })).toHaveAttribute("href", "#home");
    expect(screen.queryByText(/example\.com/)).not.toBeInTheDocument();
  });
});

describe("formatCopyrightYear", () => {
  it("uses the current year and extends an earlier configured year", () => {
    const now = new Date("2028-06-01T00:00:00Z");

    expect(formatCopyrightYear("2026", now)).toBe("2026–2028");
    expect(formatCopyrightYear("2028", now)).toBe("2028");
    expect(formatCopyrightYear("2030", now)).toBe("2028");
  });
});
