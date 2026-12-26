import type { MetadataRoute } from "next";

import { APP_NAME } from "@/lib/brand/app";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: getDictionary(DEFAULT_LOCALE).appDescription,
    lang: "en",
    start_url: "/",
    display: "standalone",
    background_color: "#1c1c1e",
    theme_color: "#1c1c1e",
    icons: [
      { src: "/images/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/images/icon/512", sizes: "512x512", type: "image/png" },
      {
        src: "/images/maskable-icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Random record", url: "/random" },
      { name: "Recently Added", url: "/collection/recent" },
      { name: "Wishlist", url: "/wishlist" },
    ],
  };
}
