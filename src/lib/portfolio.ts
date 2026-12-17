import { cache } from "react";
import rawPortfolio from "@/config/portfolio.json";
import { getApiUrl, getPortfolioSlug } from "@/lib/api-url";
import { parsePortfolio } from "@/lib/schema";
import type { NavigationItem, Portfolio } from "@/types/portfolio";

export const getPortfolio = cache((): Portfolio => parsePortfolio(rawPortfolio));

export function selectPortfolio(fallback: Portfolio, remote: unknown): Portfolio {
  if (remote == null) {
    return fallback;
  }
  try {
    return parsePortfolio(remote);
  } catch {
    return fallback;
  }
}

export const loadPortfolio = cache(async (): Promise<Portfolio> => {
  const fallback = getPortfolio();
  const apiUrl = getApiUrl();
  const slug = getPortfolioSlug();
  if (!apiUrl || !slug) {
    return fallback;
  }

  try {
    const response = await fetch(`${apiUrl}/api/v1/public/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!response.ok) {
      return fallback;
    }
    return selectPortfolio(fallback, await response.json());
  } catch {
    return fallback;
  }
});

export function getNavigation(portfolio: Portfolio): NavigationItem[] {
  return portfolio.sectionOrder
    .filter((id) => portfolio.sections[id].enabled)
    .map((id) => ({
      id,
      label: portfolio.sections[id].label,
    }));
}

export function getSiteUrl(portfolio: Portfolio): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const candidate = configured && isAbsoluteHttpUrl(configured) ? configured : portfolio.site.url;
  return candidate.replace(/\/+$/, "");
}

function isAbsoluteHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
