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
  async headers() {
    return getSiteOrigin() ? [] : [{
      source: "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },
};

export default createNextIntlPlugin()(nextConfig);
