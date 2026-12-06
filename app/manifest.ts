import type { MetadataRoute } from "next";

// Lets the site be installed as an app, opening without the browser around
// it. The shortcuts show on Android; iOS ignores them.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "discos.",
    short_name: "discos.",
    description: "Uma coleção de discos de vinil.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    // The site is dark until the visitor picks light (see app/layout.tsx).
    background_color: "#1c1c1e",
    theme_color: "#1c1c1e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcuts: [
      { name: "Disco aleatório", url: "/random" },
      { name: "Adicionados recentemente", url: "/recentes" },
      { name: "Lista de desejos", url: "/wishlist" },
    ],
  };
}
