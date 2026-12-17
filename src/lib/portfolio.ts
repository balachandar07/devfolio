import { cache } from "react";
import rawPortfolio from "@/config/portfolio.json";
import { parsePortfolio } from "@/lib/schema";
import type { NavigationItem, Portfolio } from "@/types/portfolio";

export const getPortfolio = cache((): Portfolio => parsePortfolio(rawPortfolio));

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
