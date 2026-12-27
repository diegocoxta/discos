import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { I18nProvider } from "@/components/I18n";

import { BRAND, ICON_SIZES } from "@/lib/brand/icon";
import { APP_NAME } from "@/lib/brand/app";
import { LOCALES, isLocale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

import "@/app/globals.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t, intl } = await getI18n();
  const title = APP_NAME;
  const description = t.appDescription;

  return {
    metadataBase: process.env.SITE_URL
      ? new URL(process.env.SITE_URL)
      : undefined,
    title: {
      default: title,
      template: `%s | ${APP_NAME}`,
    },
    description,
    icons: {
      icon: ICON_SIZES.map((size) => ({
        url: `/images/icon/${size}`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
      apple: { url: "/images/apple-icon", sizes: "180x180", type: "image/png" },
    },
    openGraph: {
      title,
      description,
      siteName: APP_NAME,
      type: "website",
      locale: intl.replace("-", "_"),
      images: [
        {
          url: "/images/opengraph-image",
          width: 1200,
          height: 630,
          alt: APP_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
    appleWebApp: {
      capable: true,
      title: APP_NAME,
      statusBarStyle: "black-translucent",
    },
  };
}

export const viewport: Viewport = {
  viewportFit: "cover",
};

const PREFERENCES_SCRIPT = `(function () {
  var root = document.documentElement;
  function read(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
  var light = window.matchMedia("(prefers-color-scheme: light)");
  function applyTheme() {
    var saved = read("theme");
    root.dataset.theme = saved === "light" || saved === "dark" ? saved : light.matches ? "light" : "dark";
  }
  applyTheme();
  light.addEventListener("change", applyTheme);
  var crate = window.matchMedia("(orientation: portrait) and (width < 768px)");
  function applyShelf() {
    root.dataset.shelf = crate.matches ? "crate" : "row";
  }
  applyShelf();
  crate.addEventListener("change", applyShelf);
  var isShelf = location.pathname === "/collection/shelf";
  if (isShelf || read("sidebar") === "hidden") root.dataset.sidebar = "hidden";
  if (isShelf || read("layout") === "full") root.dataset.layout = "full";
  var view = isShelf ? "shelf" : read("view");
  if (view === "list" || view === "shelf") root.dataset.view = view;
  if (read("letters") === "grouped") root.dataset.letters = "grouped";
})();`;

export default async function RootLayout(props: LayoutProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();

  const { intl } = await getI18n();

  return (
    <html
      lang={intl}
      data-theme="dark"
      style={
        {
          "--accent-color": BRAND.accent,
          "--accent-on-dark": BRAND.accentOnDark,
          "--accent-on-light": BRAND.accentOnLight,
          "--on-accent-color": BRAND.onAccent,
        } as React.CSSProperties
      }
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body>
        <I18nProvider locale={lang}>{props.children}</I18nProvider>
      </body>
    </html>
  );
}
