import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8069",
        pathname: "/web/image/**",
      },
    ],
    dangerouslyAllowLocalIP: true,
  },
};

export default nextConfig;
