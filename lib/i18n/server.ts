import { lang } from "next/root-params";

import { DEFAULT_LOCALE, INTL_LOCALES, isLocale } from "./config";
import { getDictionary } from ".";

export async function getI18n() {
  const value = await lang();
  const locale = isLocale(value) ? value : DEFAULT_LOCALE;

  return { locale, t: getDictionary(locale), intl: INTL_LOCALES[locale] };
}
