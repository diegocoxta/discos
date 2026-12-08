import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_COOKIE, isLocale, matchLocale } from "@/lib/i18n/config";

const STATIC_FILE = /\.(?:ico|png|jpe?g|svg|webp|webmanifest|txt|xml)$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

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
    "/((?!_next/|random|wishlist/random|rebuild|icon/|apple-icon|maskable-icon|splash/).*)",
  ],
};
