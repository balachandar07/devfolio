import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ContentSection } from "@/types/portfolio";

type AboutProps = {
  section: ContentSection;
  paragraphs: string[];
};

export function About({ section, paragraphs }: AboutProps) {
  return (
    <Section id={section.id}>
      <Container>
        <SectionHeading
          id={`${section.id}-heading`}
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />
        <div className="mx-auto max-w-3xl space-y-5 text-base leading-7 text-muted sm:text-lg">
          {paragraphs.map((paragraph, index) => (
            <p key={`${section.id}-${index}`} className="text-pretty">
              {paragraph}
            </p>
          ))}
        </div>
      </Container>
    </Section>
  );
}
