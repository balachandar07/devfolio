import { PortfolioImage } from "@/components/portfolio/PortfolioImage";

type LogoProps = {
  brand: string;
  src: string;
  href: string;
};

export function Logo({ brand, src, href }: LogoProps) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <PortfolioImage src={src} alt="" width={32} height={32} sizes="2rem" className="size-8" />
      <span className="text-sm font-semibold tracking-tight whitespace-nowrap text-foreground">{brand}</span>
    </a>
  );
}
