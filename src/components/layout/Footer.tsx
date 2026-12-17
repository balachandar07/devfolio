import { Container } from "@/components/layout/Container";

type FooterProps = {
  name: string;
  brand: string;
  copyrightYear: string;
  homeHref: string;
  sampleNotice?: string;
};

export function Footer({ name, brand, copyrightYear, homeHref, sampleNotice }: FooterProps) {
  return (
    <footer className="border-t border-border">
      <Container className="flex flex-col gap-3 py-8 text-sm text-muted">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {copyrightYear} {name}
          </p>
          <p>
            Built with{" "}
            <a href={homeHref} className="font-semibold text-foreground hover:text-accent-text">
              {brand}
            </a>
          </p>
        </div>
        {sampleNotice ? <p>{sampleNotice}</p> : null}
      </Container>
    </footer>
  );
}
