import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { loadPortfolio } from "@/lib/portfolio";

export const instant = false;

export default async function HomePage() {
  const portfolio = await loadPortfolio();

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <PortfolioView portfolio={portfolio} />
    </main>
  );
}
