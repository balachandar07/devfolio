import type { Metadata } from "next";
import { Geist } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipLink } from "@/components/layout/SkipLink";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { createMetadata } from "@/lib/metadata";
import { getNavigation, getSiteUrl, loadPortfolio } from "@/lib/portfolio";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/structured-data";
import "./globals.css";

export const instant = false;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  return createMetadata(await loadPortfolio());
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const portfolio = await loadPortfolio();
  const navigation = getNavigation(portfolio);
  const homeHref = `/#${navigation[0]?.id ?? portfolio.sections.home.id}`;
  const jsonLd = serializeJsonLd(buildPersonJsonLd(portfolio, getSiteUrl(portfolio)));

  return (
    <html lang={portfolio.site.locale} data-preset={portfolio.theme.preset} suppressHydrationWarning>
      <body className={`${geistSans.variable} flex min-h-screen flex-col overflow-x-clip font-sans antialiased`}>
        <ThemeProvider defaultMode={portfolio.theme.defaultMode}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
          <SkipLink />
          <Navbar brand={portfolio.site.brand} logoSrc={portfolio.site.logo} homeHref={homeHref} items={navigation} />
          {children}
          <Footer
            name={portfolio.profile.name}
            brand={portfolio.site.brand}
            copyrightYear={portfolio.site.copyrightYear}
            homeHref={homeHref}
            sampleNotice={portfolio.site.sampleNotice}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
