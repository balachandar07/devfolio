import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { emptySectionMessage, type PortfolioSource } from "@/lib/portfolio";
import type { ContentSection, EducationItem } from "@/types/portfolio";

type EducationProps = {
  section: ContentSection;
  education: EducationItem[];
  source?: PortfolioSource;
};

export function Education({ section, education, source = "file" }: EducationProps) {
  return (
    <Section id={section.id}>
      <Container>
        <SectionHeading
          id={`${section.id}-heading`}
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />
        {education.length === 0 ? (
          <EmptyState>{emptySectionMessage(source, "education")}</EmptyState>
        ) : (
          <ul
            className={
              education.length > 1 ? "grid gap-4 md:grid-cols-2" : "mx-auto grid max-w-xl gap-4"
            }
          >
            {education.map((item, index) => (
              <li key={`${item.credential}-${index}`} className="rounded-3xl border border-border bg-card p-6 shadow-card">
                {item.start === "Not listed" && item.end === "Not listed" ? null : (
                  <p className="text-sm text-muted">
                    {item.start} – {item.end}
                  </p>
                )}
                <h3
                  className={
                    item.start === "Not listed" && item.end === "Not listed"
                      ? "text-balance text-xl font-semibold text-foreground"
                      : "mt-2 text-balance text-xl font-semibold text-foreground"
                  }
                >
                  {item.credential}
                </h3>
                <p className="mt-1 text-sm font-medium text-accent-text">
                  {item.organization} · {item.location}
                </p>
                <p className="mt-3 text-pretty leading-7 text-muted">{item.summary}</p>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Section>
  );
}
