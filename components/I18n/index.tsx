"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";

import { getDictionary } from "@/lib/i18n";
import {
  DEFAULT_LOCALE,
  INTL_LOCALES,
  LOCALES,
  type Locale,
} from "@/lib/i18n/config";

const LOCALE_PREFIX = new RegExp(`^/(${LOCALES.join("|")})(?=/|$)`);

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

// Gives Client Components the page's language. The dictionaries have
// functions, so they can't be passed from the server; each one is imported
// here instead.
export function I18nProvider(
  props: React.PropsWithChildren<{ locale: Locale }>,
) {
  return (
    <LocaleContext.Provider value={props.locale}>
      {props.children}
    </LocaleContext.Provider>
  );
}

export function useI18n() {
  const locale = useContext(LocaleContext);

  return { locale, t: getDictionary(locale), intl: INTL_LOCALES[locale] };
}

// The path as the visitor sees it. Pages are rendered at /pt/about and
// served at /about (see proxy.ts), and usePathname can give either.
export function useLocalPathname() {
  return usePathname().replace(LOCALE_PREFIX, "") || "/";
}
