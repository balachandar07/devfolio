import type { ReactNode } from "react";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Reveal } from "@/components/ui/Reveal";
import type { PortfolioSource } from "@/lib/portfolio";
import type { Portfolio, SectionId } from "@/types/portfolio";

export function PortfolioView({
  portfolio,
  source = "file",
}: {
  portfolio: Portfolio;
  source?: PortfolioSource;
}) {
  const renderSection = (id: SectionId): ReactNode => {
    switch (id) {
      case "home":
        return (
          <Hero
            id={portfolio.sections.home.id}
            profile={portfolio.profile}
            socials={portfolio.socials}
            projectsHref={`#${portfolio.sections.projects.id}`}
          />
        );
      case "about":
        return <About section={portfolio.sections.about} paragraphs={portfolio.profile.about} />;
      case "skills":
        return <Skills section={portfolio.sections.skills} skills={portfolio.skills} source={source} />;
      case "projects":
        return <Projects section={portfolio.sections.projects} projects={portfolio.projects} source={source} />;
      case "experience":
        return <Experience section={portfolio.sections.experience} experience={portfolio.experience} source={source} />;
      case "education":
        return <Education section={portfolio.sections.education} education={portfolio.education} source={source} />;
      case "contact":
        return <Contact section={portfolio.sections.contact} profile={portfolio.profile} socials={portfolio.socials} />;
      default: {
        const unreachable: never = id;
        return unreachable;
      }
    }
  };

  return (
    <>
      {portfolio.sectionOrder.map((id) =>
        portfolio.sections[id].enabled ? <Reveal key={id}>{renderSection(id)}</Reveal> : null,
      )}
    </>
  );
}
