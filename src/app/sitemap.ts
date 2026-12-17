import type { MetadataRoute } from "next";
import { getPortfolio, getSiteUrl } from "@/lib/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const portfolio = getPortfolio();

  return [
    {
      url: getSiteUrl(portfolio),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
