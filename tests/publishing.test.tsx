import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const { priority, fill, ...rest } = props;
    return createElement("img", {
      ...rest,
      "data-priority": priority ? "true" : undefined,
      "data-fill": fill ? "true" : undefined,
    });
  },
}));

import rawPortfolio from "@/config/portfolio.json";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { getPortfolio, selectPortfolio } from "@/lib/portfolio";
import { parsePortfolio } from "@/lib/schema";

class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);

describe("published portfolio selection", () => {
  it("keeps the local portfolio when the API document is missing or invalid", () => {
    const fallback = getPortfolio();
    const published = parsePortfolio(rawPortfolio);
    published.profile.name = "Example Dev";

    expect(selectPortfolio(fallback, null).profile.name).toBe("Balachandar S");
    expect(selectPortfolio(fallback, { profile: { name: "Nope" } }).profile.name).toBe("Balachandar S");
    expect(selectPortfolio(fallback, published).profile.name).toBe("Example Dev");
  });

  it("renders a published document through the existing sections", () => {
    const portfolio = parsePortfolio(rawPortfolio);
    portfolio.profile.name = "Example Dev";
    portfolio.profile.designation = "Engineer";

    render(<PortfolioView portfolio={portfolio} />);

    expect(screen.getByRole("heading", { level: 1, name: "Example Dev" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: portfolio.sections.projects.title })).toBeInTheDocument();
  });
});
