import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "discos.",
    short_name: "discos.",
    description: "A vinyl record collection.",
    lang: "en",
    start_url: "/",
    display: "standalone",
    background_color: "#1c1c1e",
    theme_color: "#1c1c1e",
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
