export const LOCALES = ["en", "pt", "es"] as const;
export const DEFAULT_LOCALE = "en";
// Set by the language picker; it wins over the browser's languages.
export const LOCALE_COOKIE = "lang";

export type Locale = (typeof LOCALES)[number];

// The tag Intl formats dates, numbers and country names with.
export const INTL_LOCALES: Record<Locale, string> = {
  en: "en",
  pt: "pt-BR",
  es: "es",
};

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

// The first supported language in an Accept-Language header, by quality
// and then by order, by its primary subtag (pt-PT and pt-BR are both pt).
export function matchLocale(acceptLanguage: string | null): Locale {
  const languages = (acceptLanguage ?? "")
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const quality = params
        .map((param) => param.trim())
        .find((param) => param.startsWith("q="));

      return {
        language: tag.split("-")[0].toLowerCase(),
        quality: quality ? Number(quality.slice(2)) : 1,
        index,
      };
    })
    .filter(({ quality }) => quality > 0)
    .toSorted((a, b) => b.quality - a.quality || a.index - b.index);

  return (
    (languages.find(({ language }) => isLocale(language))?.language as
      Locale | undefined) ?? DEFAULT_LOCALE
  );
}
