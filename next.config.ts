import type { NextConfig } from "next";
import { getSiteOrigin } from "./lib/site";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Keep canonical and social metadata in the initial head for all crawlers.
  htmlLimitedBots: /.*/,
  async headers() {
    return getSiteOrigin() ? [] : [{
      source: "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },
};

export default nextConfig;
