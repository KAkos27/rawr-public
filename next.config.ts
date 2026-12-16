import type { NextConfig } from "next";
import { getSiteOrigin } from "./lib/site";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Preserve the actual listening host for next-intl's internal rewrites.
  skipProxyUrlNormalize: true,
  // Keep canonical and social metadata in the initial head for all crawlers.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      { source: "/", destination: "/hu", permanent: true },
      { source: "/events", destination: "/hu/esemenyek", permanent: true },
      { source: "/events/:id/vote/:competitorId", destination: "/hu/esemenyek/:id/szavazas/:competitorId", permanent: true },
      { source: "/events/:id", destination: "/hu/esemenyek/:id", permanent: true },
      { source: "/gyik", destination: "/hu/gyik", permanent: true },
      { source: "/kapcsolat", destination: "/hu/kapcsolat", permanent: true },
      { source: "/jogi-informaciok", destination: "/hu/jogi-informaciok", permanent: true },
    ];
  },
  async headers() {
    return getSiteOrigin() ? [] : [{
      source: "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },
};

export default createNextIntlPlugin()(nextConfig);
