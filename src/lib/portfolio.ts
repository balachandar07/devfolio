import { cache } from "react";
import rawPortfolio from "@/config/portfolio.json";
import { getApiUrl, getPortfolioSlug } from "@/lib/api-url";
import { parsePortfolio } from "@/lib/schema";
import type { NavigationItem, Portfolio } from "@/types/portfolio";

export type PortfolioSource = "file" | "api";

export type PortfolioLoad = {
  portfolio: Portfolio;
  source: PortfolioSource;
};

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

export const loadPortfolioResult = cache(async (): Promise<PortfolioLoad> => {
  const fallback = getPortfolio();
  const apiUrl = getApiUrl();
  const slug = getPortfolioSlug();
  if (!apiUrl || !slug) {
    return { portfolio: fallback, source: "file" };
  }

  try {
    const response = await fetch(`${apiUrl}/api/v1/public/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!response.ok) {
      return { portfolio: fallback, source: "file" };
    }
    return { portfolio: parsePortfolio(await response.json()), source: "api" };
  } catch {
    return { portfolio: fallback, source: "file" };
  }
});

export const loadPortfolio = cache(async (): Promise<Portfolio> => {
  return (await loadPortfolioResult()).portfolio;
});

export function emptySectionMessage(
  source: PortfolioSource,
  kind: "skills" | "projects" | "experience" | "education",
): string {
  const place = source === "api" ? "the builder" : "portfolio.json";
  switch (kind) {
    case "skills":
      return `Add skill groups in ${place} to show them here.`;
    case "projects":
      return `Add projects in ${place} to show them here.`;
    case "experience":
      return `Add experience in ${place} to show it here.`;
    case "education":
      return `Add education in ${place} to show it here.`;
  }
}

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
