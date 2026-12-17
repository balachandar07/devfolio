import { Mail, MapPin } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { mailtoHref } from "@/lib/links";
import type { ContentSection, Profile, Socials } from "@/types/portfolio";

type ContactProps = {
  section: ContentSection;
  profile: Profile;
  socials: Socials;
};

export function Contact({ section, profile, socials }: ContactProps) {
  return (
    <Section id={section.id}>
      <Container>
        <SectionHeading
          id={`${section.id}-heading`}
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />
        <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card px-6 py-10 text-center shadow-card sm:px-10">
          <p className="inline-flex items-center gap-2 text-sm text-muted">
            <MapPin className="size-4" aria-hidden="true" />
            {profile.location}
          </p>
          <div className="mt-6 flex justify-center">
            <PrimaryButton href={mailtoHref(socials.email)} className="whitespace-normal px-4">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-all">{socials.email}</span>
            </PrimaryButton>
          </div>
          <SocialLinks socials={socials} className="mt-8 justify-center" />
        </div>
      </Container>
    </Section>
  );
}
