import type { MetadataRoute } from "next";

import { LOCALES } from "@/lib/i18n/config";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.SITE_URL;

  return {
    rules: {
      userAgent: "*",
      disallow: [
        "/random",
        "/images/story",
        ...LOCALES.map((locale) => `/${locale}/images/story`),
      ],
    },
    sitemap: siteUrl ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}
