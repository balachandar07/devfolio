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
import rawPortfolio from "@/config/portfolio.json";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/layout/Container";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { parsePortfolio } from "@/lib/schema";
import type { ContentSection, Profile, Socials } from "@/types/portfolio";

const socials: Socials = {
  github: "https://example.com/github",
  linkedin: "https://example.com/linkedin",
  email: "person@example.com",
};

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    name: "Test Person",
    designation: "Engineer",
    introduction: "Builds useful software.",
    about: ["About paragraph."],
    location: "Austin, Texas",
    availableForOpportunities: true,
    availabilityLabel: "Open to opportunities",
    unavailableLabel: "Not available",
    image: "/images/avatar.svg",
    imageAlt: "Portrait of Test Person",
    resumeUrl: "/resume/test.pdf",
    resumeLabel: "Download Resume",
    projectsLabel: "View Projects",
    ...overrides,
  };
}

const projectsSection: ContentSection = {
  id: "projects",
  label: "Projects",
  enabled: true,
  eyebrow: "Projects",
  title: "Selected work",
  description: "Work worth reading.",
};

function renderWithTheme(ui: ReactElement) {
  return render(<ThemeProvider defaultMode="light">{ui}</ThemeProvider>);
}

describe("core components", () => {
  it("renders the hero from props", () => {
    render(
      <Hero id="home" profile={makeProfile()} socials={socials} projectsHref="#projects" />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Test Person" })).toBeInTheDocument();
    expect(screen.getByText("Engineer")).toBeInTheDocument();
    expect(screen.getByText("Austin, Texas")).toBeInTheDocument();
    expect(screen.getByText("Open to opportunities")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Portrait of Test Person" })).toHaveAttribute(
      "src",
      "/images/avatar.svg",
    );
    expect(screen.getByRole("link", { name: "Download Resume" })).toHaveAttribute("href", "/resume/test.pdf");
    expect(screen.getByRole("link", { name: "Download Resume" })).toHaveAttribute("download");
    expect(screen.getByRole("link", { name: "View Projects" })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", socials.github);
    expect(screen.queryByRole("link", { name: "LinkedIn" })).not.toBeInTheDocument();
  });

  it("shows the unavailable label when opportunities are closed", () => {
    render(
      <Hero
        id="home"
        profile={makeProfile({ availableForOpportunities: false })}
        socials={socials}
        projectsHref="#projects"
      />,
    );

    expect(screen.getByText("Not available")).toBeInTheDocument();
    expect(screen.queryByText("Open to opportunities")).not.toBeInTheDocument();
  });

  it("renders primary and secondary actions with safe link attributes", () => {
    render(
      <div>
        <PrimaryButton href="https://example.com/resume.pdf">External resume</PrimaryButton>
        <PrimaryButton href="/resume/test.pdf" download>
          Download Resume
        </PrimaryButton>
        <SecondaryButton href="#projects">View Projects</SecondaryButton>
        <PrimaryButton onClick={() => undefined}>Save</PrimaryButton>
      </div>,
    );

    const external = screen.getByRole("link", { name: "External resume" });
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getByRole("link", { name: "Download Resume" })).toHaveAttribute("download");
    expect(screen.getByRole("link", { name: "View Projects" })).not.toHaveAttribute("target");
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
  });

  it("hides a placeholder LinkedIn URL and shows a real profile", () => {
    const { rerender } = render(<SocialLinks socials={socials} />);

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.queryByRole("link", { name: "LinkedIn" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:person@example.com");
    expect(screen.getByRole("link", { name: "Email" })).not.toHaveAttribute("target");

    rerender(
      <SocialLinks socials={{ ...socials, linkedin: "https://www.linkedin.com/in/balachandar" }} />,
    );

    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/balachandar",
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("rel", "noopener noreferrer");

    rerender(
      <SocialLinks
        socials={{
          ...socials,
          linkedin: "https://www.linkedin.com/in/balachandar",
          additional: [
            { label: "Website", href: "https://example.com" },
            { label: "Mastodon", href: "https://example.org/profile" },
          ],
        }}
      />,
    );

    expect(screen.queryByRole("link", { name: "Website" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mastodon" })).toHaveAttribute(
      "href",
      "https://example.org/profile",
    );
  });

  it("keeps the configured LinkedIn placeholder out of contact and the footer", () => {
    const portfolio = parsePortfolio(rawPortfolio);

    render(
      <div>
        <Contact
          section={portfolio.sections.contact}
          profile={portfolio.profile}
          socials={portfolio.socials}
        />
        <Footer
          name={portfolio.profile.name}
          brand={portfolio.site.brand}
          copyrightYear={portfolio.site.copyrightYear}
          homeHref="#home"
          sampleNotice={portfolio.site.sampleNotice}
        />
      </div>,
    );

    expect(screen.queryByRole("link", { name: "LinkedIn" })).not.toBeInTheDocument();
    expect(screen.queryByText(/example\.com/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: portfolio.socials.email })).toHaveAttribute(
      "href",
      `mailto:${portfolio.socials.email}`,
    );
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/balachandar07",
    );
    expect(screen.getByText(/© 2026 Balachandar S/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "DevFolio" })).toHaveAttribute("href", "#home");
  });

  it("renders a section heading", () => {
    render(
      <SectionHeading id="about-heading" eyebrow="About" title="A little context" description="Short description." />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "A little context" })).toHaveAttribute("id", "about-heading");
  });

  it("renders container content", () => {
    render(
      <Container>
        <p>Inside</p>
      </Container>,
    );

    expect(screen.getByText("Inside")).toBeInTheDocument();
  });

  it("exposes navigation, the theme toggle, and a collapsible menu", () => {
    renderWithTheme(
      <Navbar
        brand="DevFolio"
        logoSrc="/icons/logo.svg"
        homeHref="#home"
        items={[
          { id: "home", label: "Home" },
          { id: "about", label: "About" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "DevFolio" })).toHaveAttribute("href", "#home");
    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeInTheDocument();

    const menuButton = screen.getByRole("button", { name: "Open menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("link", { name: "About" })).toHaveLength(1);

    fireEvent.click(menuButton);

    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("link", { name: "About" })).toHaveLength(2);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });

  it("renders the theme toggle button", () => {
    renderWithTheme(<ThemeToggle />);

    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeEnabled();
  });

  it("shows an empty projects state without inventing links", () => {
    render(<Projects section={projectsSection} projects={[]} />);

    expect(screen.getByText("Add projects in portfolio.json to show them here.")).toBeInTheDocument();
    render(<Projects section={projectsSection} projects={[]} source="api" />);
    expect(screen.getByText("Add projects in the builder to show them here.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Live site" })).not.toBeInTheDocument();
  });

  it("renders the configured projects without live or source links", () => {
    const portfolio = parsePortfolio(rawPortfolio);

    render(<Projects section={portfolio.sections.projects} projects={portfolio.projects} />);

    expect(screen.getByRole("heading", { name: "CloudProtect - Cloud Security Platform" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Firewall Audit Compliance" })).toBeInTheDocument();
    expect(screen.getAllByText("Python").length).toBeGreaterThan(0);
    expect(screen.getByText("BeautifulSoup")).toBeInTheDocument();
    expect(screen.getByText(/AWS GuardDuty and Inspector findings/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Live site" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Source" })).not.toBeInTheDocument();
  });
});
