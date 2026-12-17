import { resolveAssetUrl } from "@/lib/assets";
import { isConfiguredLinkedInUrl, isExternalHref, isReservedExampleUrl } from "@/lib/links";
import type { Portfolio } from "@/types/portfolio";

function absoluteAssetUrl(siteUrl: string, asset: string): string {
  if (isExternalHref(asset)) {
    return asset;
  }

  return asset.startsWith("/") ? `${siteUrl}${asset}` : asset;
}

export function buildPersonJsonLd(portfolio: Portfolio, siteUrl: string) {
  const sameAs = [
    ...(!isReservedExampleUrl(portfolio.socials.github) ? [portfolio.socials.github] : []),
    ...(isConfiguredLinkedInUrl(portfolio.socials.linkedin) ? [portfolio.socials.linkedin] : []),
  ];

  for (const link of portfolio.socials.additional ?? []) {
    if (!isReservedExampleUrl(link.href) && isExternalHref(link.href) && !sameAs.includes(link.href)) {
      sameAs.push(link.href);
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolio.profile.name,
    jobTitle: portfolio.profile.designation,
    description: portfolio.profile.introduction,
    email: portfolio.socials.email,
    image: absoluteAssetUrl(siteUrl, resolveAssetUrl(portfolio.profile.image)),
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
