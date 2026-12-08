import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.discogs.com",
      },
      // Discogs profiles without an uploaded photo use a Gravatar avatar.
      {
        protocol: "https",
        hostname: "gravatar.com",
      },
    ],
  },
  // The pages had Portuguese paths before the site was translated, and old
  // links and home-screen shortcuts still point to them. The Spanish ones are
  // there for visitors who guess the path in their language.
  async redirects() {
    return [
      { source: "/recentes", destination: "/recent", permanent: true },
      { source: "/recientes", destination: "/recent", permanent: true },
      { source: "/sobre", destination: "/about", permanent: true },
      { source: "/acerca", destination: "/about", permanent: true },
      // The icon is drawn by app/icon.tsx; some browsers still ask here.
      { source: "/favicon.ico", destination: "/icon/32", permanent: false },
    ];
  },
};

export default nextConfig;
