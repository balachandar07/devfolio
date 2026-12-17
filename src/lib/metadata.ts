import type { Metadata } from "next";
import { resolveAssetUrl } from "@/lib/assets";
import { getSiteUrl } from "@/lib/portfolio";
import type { Portfolio } from "@/types/portfolio";

export function createMetadata(portfolio: Portfolio): Metadata {
  const siteUrl = getSiteUrl(portfolio);
  const image = resolveAssetUrl(portfolio.profile.image);

  return {
    metadataBase: new URL(siteUrl),
    title: portfolio.site.title,
    description: portfolio.site.description,
    applicationName: portfolio.site.brand,
    keywords: portfolio.site.keywords,
    authors: [{ name: portfolio.profile.name }],
    creator: portfolio.profile.name,
    alternates: { canonical: siteUrl },
    openGraph: {
      type: "website",
      url: siteUrl,
      title: portfolio.site.title,
      description: portfolio.site.description,
      siteName: portfolio.site.brand,
      locale: portfolio.site.locale,
      images: [
        {
          url: image,
          alt: portfolio.profile.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: portfolio.site.title,
      description: portfolio.site.description,
      images: [{ url: image, alt: portfolio.profile.imageAlt }],
    },
    robots: { index: true, follow: true },
  };
}
