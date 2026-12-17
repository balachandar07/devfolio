const HTTP_URL = /^https?:\/\//i;

export function isExternalHref(href: string): boolean {
  return HTTP_URL.test(href);
}

export function externalLinkProps(href: string): { target?: "_blank"; rel?: string } {
  if (!isExternalHref(href)) {
    return {};
  }

  return { target: "_blank", rel: "noopener noreferrer" };
}

export function mailtoHref(email: string): string {
  return `mailto:${email.trim()}`;
}

export function isReservedExampleUrl(value: string): boolean {
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return hostname === "example.com" || hostname.endsWith(".example.com");
  } catch {
    return false;
  }
}

export function isConfiguredLinkedInUrl(value: string): boolean {
  if (isReservedExampleUrl(value)) {
    return false;
  }

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const onLinkedIn = hostname === "linkedin.com" || hostname.endsWith(".linkedin.com");

    if ((url.protocol !== "http:" && url.protocol !== "https:") || !onLinkedIn) {
      return false;
    }

    const segments = url.pathname.split("/").filter(Boolean);
    return segments[0]?.toLowerCase() === "in" && (segments[1]?.length ?? 0) > 0;
  } catch {
    return false;
  }
}
