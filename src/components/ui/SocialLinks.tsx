import { Github, Link2, Linkedin, Mail } from "lucide-react";
import { externalLinkProps, isConfiguredLinkedInUrl, isReservedExampleUrl, mailtoHref } from "@/lib/links";
import { cn } from "@/lib/utils";
import type { Socials } from "@/types/portfolio";

type SocialLinksProps = {
  socials: Socials;
  className?: string;
};

const linkClass =
  "inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-accent/40 hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SocialLinks({ socials, className }: SocialLinksProps) {
  const items = [
    { href: socials.github, label: "GitHub", icon: Github },
    ...(isConfiguredLinkedInUrl(socials.linkedin)
      ? [{ href: socials.linkedin, label: "LinkedIn", icon: Linkedin }]
      : []),
    { href: mailtoHref(socials.email), label: "Email", icon: Mail },
    ...(socials.additional ?? [])
      .filter((link) => !isReservedExampleUrl(link.href))
      .map((link) => ({ href: link.href, label: link.label, icon: Link2 })),
  ];

  return (
    <ul className={cn("flex flex-wrap items-center gap-3", className)}>
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <li key={item.label}>
            <a href={item.href} className={linkClass} aria-label={item.label} {...externalLinkProps(item.href)}>
              <Icon className="size-4" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
