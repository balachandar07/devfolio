import { ExternalLink, Github } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PortfolioImage } from "@/components/portfolio/PortfolioImage";
import { Section } from "@/components/layout/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { emptySectionMessage, type PortfolioSource } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import type { ContentSection, Project } from "@/types/portfolio";

type ProjectsProps = {
  section: ContentSection;
  projects: Project[];
  source?: PortfolioSource;
};

export function Projects({ section, projects, source = "file" }: ProjectsProps) {
  return (
    <Section id={section.id}>
      <Container>
        <SectionHeading
          id={`${section.id}-heading`}
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />
        {projects.length === 0 ? (
          <EmptyState>{emptySectionMessage(source, "projects")}</EmptyState>
        ) : (
          <div className="space-y-6">
            {projects.map((project, index) => (
              <article
                key={`${project.name}-${index}`}
                className="grid items-center gap-6 rounded-3xl border border-border bg-card p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-accent/30 sm:p-6 lg:grid-cols-2 lg:gap-10 motion-reduce:hover:translate-y-0"
              >
                <div className={cn("min-w-0 overflow-hidden rounded-2xl bg-surface", index % 2 === 1 && "lg:order-2")}>
                  <PortfolioImage
                    src={project.image}
                    alt={project.imageAlt}
                    width={800}
                    height={500}
                    className="h-auto w-full"
                    sizes="(min-width: 1024px) 480px, 100vw"
                  />
                </div>
                <div className={cn("min-w-0", index % 2 === 1 && "lg:order-1")}>
                  <h3 className="text-balance text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                    {project.name}
                  </h3>
                  <p className="mt-3 max-w-prose text-pretty text-base leading-7 text-muted">{project.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.map((technology) => (
                      <li
                        key={`${project.name}-${technology}`}
                        className="rounded-full border border-border bg-surface px-3 py-1 text-sm leading-5 whitespace-nowrap text-foreground"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                  {project.liveUrl || project.repositoryUrl ? (
                    <div className="mt-6 flex flex-wrap gap-3">
                      {project.liveUrl ? (
                        <SecondaryButton href={project.liveUrl}>
                          <ExternalLink className="size-4" aria-hidden="true" />
                          Live site
                        </SecondaryButton>
                      ) : null}
                      {project.repositoryUrl ? (
                        <SecondaryButton href={project.repositoryUrl}>
                          <Github className="size-4" aria-hidden="true" />
                          Source
                        </SecondaryButton>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
}
