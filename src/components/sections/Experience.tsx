import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { emptySectionMessage, type PortfolioSource } from "@/lib/portfolio";
import type { ContentSection, ExperienceItem } from "@/types/portfolio";

type ExperienceProps = {
  section: ContentSection;
  experience: ExperienceItem[];
  source?: PortfolioSource;
};

export function Experience({ section, experience, source = "file" }: ExperienceProps) {
  return (
    <Section id={section.id}>
      <Container>
        <SectionHeading
          id={`${section.id}-heading`}
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />
        {experience.length === 0 ? (
          <EmptyState>{emptySectionMessage(source, "experience")}</EmptyState>
        ) : (
          <ol className="mx-auto max-w-3xl space-y-10 border-l border-border pl-6 sm:pl-8">
            {experience.map((item, index) => (
              <li key={`${item.organization}-${item.role}-${index}`} className="relative min-w-0">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[30px] size-3 rounded-full border-2 border-accent bg-background sm:-left-[38px]"
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h3 className="text-balance text-lg font-semibold text-foreground sm:text-xl">{item.role}</h3>
                  <p className="text-sm text-muted">
                    {item.start} – {item.end}
                  </p>
                </div>
                <p className="mt-1 text-pretty text-sm font-medium text-accent-text">
                  {item.organization} · {item.location}
                </p>
                <p className="mt-3 text-pretty text-base leading-7 text-muted">{item.summary}</p>
                {item.highlights.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 leading-7 text-muted">
                    {item.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </Container>
    </Section>
  );
}
