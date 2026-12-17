import { ArrowRight, Download, MapPin } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PortfolioImage } from "@/components/portfolio/PortfolioImage";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { resolveAssetUrl } from "@/lib/assets";
import type { Profile, Socials } from "@/types/portfolio";

type HeroProps = {
  id: string;
  profile: Profile;
  socials: Socials;
  projectsHref: string;
};

export function Hero({ id, profile, socials, projectsHref }: HeroProps) {
  const availabilityLabel = profile.availableForOpportunities
    ? profile.availabilityLabel
    : profile.unavailableLabel;

  return (
    <section id={id} className="scroll-mt-24 overflow-x-clip py-16 sm:py-24 lg:py-28">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm text-foreground shadow-card">
              <span className="relative flex size-2" aria-hidden="true">
                {profile.availableForOpportunities ? (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
                ) : null}
                <span
                  className={
                    profile.availableForOpportunities
                      ? "relative inline-flex size-2 rounded-full bg-emerald-600"
                      : "relative inline-flex size-2 rounded-full bg-muted"
                  }
                />
              </span>
              {availabilityLabel}
            </p>
            <h1 className="mt-6 max-w-xl text-balance text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.05]">
              {profile.name}
            </h1>
            <p className="mt-4 text-balance text-lg font-medium text-accent-text sm:text-xl">{profile.designation}</p>
            <p className="mt-5 max-w-xl text-pretty text-base leading-7 text-muted sm:text-lg">{profile.introduction}</p>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted">
              <MapPin className="size-4" aria-hidden="true" />
              {profile.location}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <PrimaryButton href={resolveAssetUrl(profile.resumeUrl)} download>
                <Download className="size-4" aria-hidden="true" />
                {profile.resumeLabel}
              </PrimaryButton>
              <SecondaryButton href={projectsHref}>
                {profile.projectsLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </SecondaryButton>
            </div>
            <SocialLinks socials={socials} className="mt-8" />
          </div>
          <div className="order-1 lg:order-2">
            <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
              <div aria-hidden="true" className="portrait-glow absolute -inset-6 rounded-full opacity-25 blur-2xl" />
              <div className="relative rounded-full border border-border bg-card p-3 shadow-card">
                <PortfolioImage
                  src={profile.image}
                  alt={profile.imageAlt}
                  width={320}
                  height={320}
                  priority
                  sizes="(min-width: 640px) 24rem, 20rem"
                  className="aspect-square h-auto w-full rounded-full object-cover object-[center_20%]"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
