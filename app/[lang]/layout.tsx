import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { I18nProvider } from "@/components/I18n";

import { SPLASH_SCREENS } from "@/lib/brand/splash";
import { getProfile } from "@/lib/discogs";
import { LOCALES, isLocale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

import "@/app/globals.css";

// Each page is built once per language; proxy.ts picks which one to serve.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [profile, { t, intl }] = await Promise.all([getProfile(), getI18n()]);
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
    openGraph: {
      title,
      description,
      siteName: "discos.",
      type: "website",
      locale: intl.replace("-", "_"),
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
      startupImage: SPLASH_SCREENS.map(({ size, media }) => ({
        url: `/splash/${size}`,
        media,
      })),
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
