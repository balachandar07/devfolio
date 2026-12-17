import { Container } from "@/components/layout/Container";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { getPortfolio } from "@/lib/portfolio";

export default function NotFound() {
  const brand = getPortfolio().site.brand;

  return (
    <main id="main" tabIndex={-1} className="flex flex-1 items-center py-24 outline-none">
      <Container>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-text">404</p>
        <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight text-foreground">
          This page is not part of the portfolio.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted">
          {brand} is a single-page site. Head back to the introduction.
        </p>
        <div className="mt-8">
          <PrimaryButton href="/">Back home</PrimaryButton>
        </div>
      </Container>
    </main>
  );
}
