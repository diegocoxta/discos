import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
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
  async redirects() {
    return [
      { source: "/recentes", destination: "/recent", permanent: true },
      { source: "/recientes", destination: "/recent", permanent: true },
      { source: "/sobre", destination: "/about", permanent: true },
      { source: "/acerca", destination: "/about", permanent: true },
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
