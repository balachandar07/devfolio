import { Code2, Compass, LayoutTemplate, Server } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { emptySectionMessage, type PortfolioSource } from "@/lib/portfolio";
import type { ContentSection, SkillGroup, SkillIconName } from "@/types/portfolio";

const skillIcons: Record<SkillIconName, LucideIcon> = {
  code: Code2,
  layout: LayoutTemplate,
  server: Server,
  compass: Compass,
};

type SkillsProps = {
  section: ContentSection;
  skills: SkillGroup[];
  source?: PortfolioSource;
};

export function Skills({ section, skills, source = "file" }: SkillsProps) {
  return (
    <Section id={section.id}>
      <Container>
        <SectionHeading
          id={`${section.id}-heading`}
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />
        {skills.length === 0 ? (
          <EmptyState>{emptySectionMessage(source, "skills")}</EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {skills.map((group) => {
              const Icon = skillIcons[group.icon];

              return (
                <li key={group.name} className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-surface text-accent-text">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-semibold text-foreground">{group.name}</h3>
                  </div>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={`${group.name}-${item}`}
                        className="rounded-full border border-border bg-surface px-3 py-1 text-sm leading-5 whitespace-nowrap text-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </Section>
  );
}
