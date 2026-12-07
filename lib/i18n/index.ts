import en from "./dictionaries/en";
import es from "./dictionaries/es";
import pt from "./dictionaries/pt";
import type { Locale } from "./config";

export type { Dictionary } from "./dictionaries/en";

export const DICTIONARIES = { en, pt, es } satisfies Record<Locale, unknown>;

export function getDictionary(locale: Locale) {
  return DICTIONARIES[locale];
}
