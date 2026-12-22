import { NextResponse, type NextRequest } from "next/server";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  matchLocale,
} from "@/lib/i18n/config";

function locale(request: NextRequest) {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;

  return isLocale(saved)
    ? saved
    : matchLocale(request.headers.get("accept-language"));
}

function rewrite(request: NextRequest, lang: string, path: string) {
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${path}`;

  return NextResponse.rewrite(url);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, first, second] = pathname.split("/");
  const hidden = process.env.DEPLOY_WEBHOOK_ROUTE;

  if (first === "refresh" || (isLocale(first) && second === "refresh")) {
    return rewrite(request, isLocale(first) ? first : locale(request), "/404");
  }

  if (hidden && pathname === `/${hidden}`) {
    return rewrite(request, locale(request), "/refresh");
  }

  if (isLocale(first)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${first === "images" ? DEFAULT_LOCALE : locale(request)}${pathname === "/" ? "" : pathname}`;

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/|.*\\.(?:ico|png|jpe?g|svg|webp|webmanifest|txt|xml)$).*)",
  ],
};
