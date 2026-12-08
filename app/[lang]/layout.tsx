import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { I18nProvider } from "@/components/I18n";

import { ICON_SIZES } from "@/lib/brand/icon";
import { SPLASH_SCREENS } from "@/lib/brand/splash";
import { getProfile } from "@/lib/discogs";
import { LOCALES, isLocale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

import "@/app/globals.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [profile, { locale, t, intl }] = await Promise.all([
    getProfile().catch(() => null),
    getI18n(),
  ]);
  const title = t.site.title(profile?.name || undefined);
  const description = t.site.description(profile?.name || undefined);

  return {
    metadataBase: process.env.SITE_URL
      ? new URL(process.env.SITE_URL)
      : undefined,
    title: {
      default: title,
      template: "%s | discos.",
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
      siteName: "discos.",
      type: "website",
      locale: intl.replace("-", "_"),
      images: [
        {
          url: `/${locale}/images/opengraph-image`,
          width: 1200,
          height: 630,
          alt: "discos.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
    appleWebApp: {
      capable: true,
      title: "discos.",
      statusBarStyle: "black-translucent",
      startupImage: SPLASH_SCREENS.map(({ size, media }) => ({
        url: `/images/splash/${size}`,
        media,
      })),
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
  root.dataset.theme = read("theme") === "light" ? "light" : "dark";
  if (read("sidebar") === "hidden") root.dataset.sidebar = "hidden";
  if (read("layout") === "full") root.dataset.layout = "full";
  if (read("view") === "list") root.dataset.view = "list";
  if (read("welcome") === "hidden") root.dataset.welcome = "hidden";
})();`;

export default async function RootLayout(props: LayoutProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();

  const { intl } = await getI18n();

  return (
    <html lang={intl} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body>
        <I18nProvider locale={lang}>
          {props.modal}
          {props.children}
        </I18nProvider>
      </body>
    </html>
  );
}
