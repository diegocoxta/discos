import type { Metadata } from "next";

import { getProfile } from "@/lib/discogs";

import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const title = profile?.name
    ? `discos. — a coleção de vinis de ${profile.name}`
    : "discos. — minha coleção de vinis";
  const description = profile?.name
    ? `A coleção pessoal de discos de vinil de ${profile.name}: o que está na estante e o que ainda está na lista de desejos.`
    : "Minha coleção pessoal de discos de vinil: o que está na estante e o que ainda está na lista de desejos.";

  return {
    metadataBase: process.env.SITE_URL
      ? new URL(process.env.SITE_URL)
      : undefined,
    title: {
      default: title,
      template: "%s | discos.",
    },
    description,
    openGraph: {
      title,
      description,
      siteName: "discos.",
      type: "website",
      locale: "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

// Runs before the first paint so the saved theme and sidebar state never
// flash. With no saved theme it follows the system, also when it changes.
const PREFERENCES_SCRIPT = `(function () {
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");
  function read(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
  function apply() {
    root.dataset.theme = read("theme") || (media.matches ? "dark" : "light");
  }
  apply();
  media.addEventListener("change", apply);
  if (read("sidebar") === "hidden") root.dataset.sidebar = "hidden";
})();`;

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body>
        {modal}
        {children}
      </body>
    </html>
  );
}
