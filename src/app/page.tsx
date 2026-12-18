import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { loadPortfolioResult } from "@/lib/portfolio";

export const instant = false;

export default async function HomePage() {
  const { portfolio, source } = await loadPortfolioResult();

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <PortfolioView portfolio={portfolio} source={source} />
    </main>
  );
}
