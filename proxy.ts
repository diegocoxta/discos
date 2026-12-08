import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_COOKIE, isLocale, matchLocale } from "@/lib/i18n/config";

// Icons, the manifest and the files in public/. Not every dot: record and
// artist slugs can have one ("vol.-2").
const STATIC_FILE = /\.(?:ico|png|jpe?g|svg|webp|webmanifest|txt|xml)$/;

// Pages live under app/[lang], but their URLs have no language in them, so
// links, shared pages and printed QR codes keep working. Each request is
// rewritten to the visitor's language: the one picked on the site, else the
// first supported one the browser asks for, else English.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

  // Already in a language, like the share images Next links to.
  if (isLocale(first) || STATIC_FILE.test(pathname)) {
    return NextResponse.next();
  }

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved)
    ? saved
    : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Everything but Next's own files and the routes outside app/[lang]:
    // the random record, the cache purge, the icons and the splash images.
    "/((?!_next/|random|wishlist/random|rebuild|icon/|apple-icon|maskable-icon|splash/).*)",
  ],
};
