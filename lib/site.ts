export const SITE_NAME = "RawR Market";
export const SITE_DESCRIPTION =
  "A RawR Market budapesti vintage és Y2K ruhavásár: használt ruhák, resellerek és közösségi események.";
export const CONTACT_EMAIL = "rawrmarket24@gmail.com";
export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/rawr_market_/",
  facebook: "https://www.facebook.com/RawrMarket?locale=hu_HU",
} as const;

/** Indexing is opt-in and requires a real, explicitly configured HTTPS origin. */
export function getSiteOrigin(): string | null {
  if (process.env.SITE_INDEXABLE !== "true" || !process.env.SITE_URL) return null;

  try {
    const url = new URL(process.env.SITE_URL);
    const host = url.hostname.toLowerCase();
    if (
      url.protocol !== "https:" || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash ||
      host === "localhost" || host.endsWith(".localhost") ||
      host === "duckdns.org" || host.endsWith(".duckdns.org") ||
      /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith("[")
    ) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function absoluteSiteUrl(path: string): string | undefined {
  const origin = getSiteOrigin();
  if (!origin) return undefined;
  return path === "/" ? origin : new URL(path, origin).toString();
}
