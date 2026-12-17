import { isConfiguredLinkedInUrl, isReservedExampleUrl } from "@/lib/links";
import type { Portfolio } from "@/types/portfolio";

export function buildPersonJsonLd(portfolio: Portfolio, siteUrl: string) {
  const sameAs = [
    ...(!isReservedExampleUrl(portfolio.socials.github) ? [portfolio.socials.github] : []),
    ...(isConfiguredLinkedInUrl(portfolio.socials.linkedin) ? [portfolio.socials.linkedin] : []),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolio.profile.name,
    jobTitle: portfolio.profile.designation,
    description: portfolio.profile.introduction,
    email: portfolio.socials.email,
    url: siteUrl,
    address: {
      "@type": "Place",
      name: portfolio.profile.location,
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
