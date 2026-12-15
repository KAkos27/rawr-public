import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const sitemap = absoluteSiteUrl("/sitemap.xml");
  return {
    // Crawlers must be allowed to see the noindex directive on staging pages.
    rules: { userAgent: "*", allow: "/" },
    ...(sitemap ? { sitemap } : {}),
  };
}
