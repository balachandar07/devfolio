import type { MetadataRoute } from "next";
import { getPortfolio, getSiteUrl } from "@/lib/portfolio";

export default function robots(): MetadataRoute.Robots {
  const portfolio = getPortfolio();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/builder",
    },
    sitemap: `${getSiteUrl(portfolio)}/sitemap.xml`,
  };
}
