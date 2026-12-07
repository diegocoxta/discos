import type { Metadata, Viewport } from "next";

import { getProfile } from "@/lib/discogs";

import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const title = profile?.name
    ? `discos. — a coleção de vinis de ${profile.name}`
    : "discos. — minha coleção de vinis";
  const description = profile?.name
    ? `A coleção pessoal de discos de vinil de ${profile.name}: o que está na Coleção e o que ainda está na lista de desejos.`
    : "Minha coleção pessoal de discos de vinil: o que está na Coleção e o que ainda está na lista de desejos.";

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
    // Added to the iPhone home screen, it opens full screen with the page
    // under the status bar (see the safe-area insets in the styles).
    appleWebApp: {
      capable: true,
      title: "discos.",
      statusBarStyle: "black-translucent",
    },
  };
}

export const viewport: Viewport = {
  viewportFit: "cover",
};

// Runs before the first paint so the saved theme and sidebar state never
// flash. The site is dark by default, whatever the system preference; light
// only when the visitor picks it with the toggle.
const PREFERENCES_SCRIPT = `(function () {
  var root = document.documentElement;
  function read(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
  root.dataset.theme = read("theme") === "light" ? "light" : "dark";
  if (read("sidebar") === "hidden") root.dataset.sidebar = "hidden";
  if (read("layout") === "full") root.dataset.layout = "full";
  if (read("view") === "list") root.dataset.view = "list";
  if (read("welcome") === "hidden") root.dataset.welcome = "hidden";
})();`;

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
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
