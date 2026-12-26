import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ["192.168.*.*", "*.local"],
  env: {
    BUILD_ID: String(Date.now()),
  },
  experimental: {
    agentUpgrade: "security",
    cpus: 1,
  },
  images: {
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.discogs.com",
      },
      {
        protocol: "https",
        hostname: "gravatar.com",
      },
    ],
  },
  async headers() {
    const hidden = process.env.REFRESH_ROUTE;
    if (!hidden || !/^[\w-]+$/.test(hidden)) return [];

    return [
      {
        source: `/${hidden}`,
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet, noimageindex",
          },
          { key: "Cache-Control", value: "no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/recentes",
        destination: "/collection/recent",
        permanent: true,
      },
      {
        source: "/recientes",
        destination: "/collection/recent",
        permanent: true,
      },
      { source: "/sobre", destination: "/", permanent: true },
      { source: "/acerca", destination: "/", permanent: true },
      {
        source: "/wishlist/random",
        destination: "/random/wishlist",
        permanent: true,
      },
      {
        source: "/favicon.ico",
        destination: "/images/icon/32",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
