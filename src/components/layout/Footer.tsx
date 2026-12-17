"use client";

import { useSyncExternalStore } from "react";
import { Container } from "@/components/layout/Container";

type FooterProps = {
  name: string;
  brand: string;
  copyrightYear: string;
  homeHref: string;
  sampleNotice?: string;
};

function subscribe(): () => void {
  return () => undefined;
}

export function formatCopyrightYear(configuredYear: string, now: Date): string {
  const current = now.getFullYear();
  const configured = Number(configuredYear);

  if (!Number.isInteger(configured) || configured >= current) {
    return String(current);
  }

  return `${configured}–${current}`;
}

function useCopyrightYear(configuredYear: string): string {
  return useSyncExternalStore(
    subscribe,
    () => formatCopyrightYear(configuredYear, new Date()),
    () => configuredYear,
  );
}

export function Footer({ name, brand, copyrightYear, homeHref, sampleNotice }: FooterProps) {
  const yearLabel = useCopyrightYear(copyrightYear);

  return (
    <footer className="border-t border-border">
      <Container className="flex flex-col gap-3 py-8 text-sm text-muted">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {yearLabel} {name}
          </p>
          <p>
            Built with{" "}
            <a
              href={homeHref}
              className="rounded-sm font-semibold text-foreground hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {brand}
            </a>
          </p>
        </div>
        {sampleNotice ? <p>{sampleNotice}</p> : null}
      </Container>
    </footer>
  );
}
