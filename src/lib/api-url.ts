export function getApiUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export function getPortfolioSlug(): string | null {
  const value = process.env.NEXT_PUBLIC_PORTFOLIO_SLUG?.trim();
  if (!value || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    return null;
  }
  return value;
}
