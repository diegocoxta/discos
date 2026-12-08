import type { MetadataRoute } from "next";

// Lets the site be installed as an app, opening without the browser around
// it. The shortcuts show on Android; iOS ignores them. One file for every
// visitor, so it's in English, the default language; the pages it opens
// follow the visitor's (see proxy.ts).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "discos.",
    short_name: "discos.",
    description: "A vinyl record collection.",
    lang: "en",
    start_url: "/",
    display: "standalone",
    // The site is dark until the visitor picks light (see app/[lang]/layout.tsx).
    background_color: "#1c1c1e",
    theme_color: "#1c1c1e",
    // Drawn by app/icon.tsx and app/maskable-icon.
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
      {
        src: "/maskable-icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Random record", url: "/random" },
      { name: "Recently Added", url: "/recent" },
      { name: "Wishlist", url: "/wishlist" },
    ],
  };
}
