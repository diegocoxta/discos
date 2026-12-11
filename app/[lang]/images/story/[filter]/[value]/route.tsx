import { notFound } from "next/navigation";

import { createListStory, storyUnavailable } from "@/lib/brand/stories";
import { FILTERS, getFilteredList } from "@/lib/filters";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, INTL_LOCALES, isLocale } from "@/lib/i18n/config";
import { slug } from "@/lib/utils";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; filter: string; value: string }> },
) {
  const { lang, filter, value } = await props.params;
  if (!FILTERS.includes(filter)) notFound();

  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const filtered = await getFilteredList(
    filter,
    value,
    getDictionary(locale),
    INTL_LOCALES[locale],
  ).catch((error) => {
    console.error(error);
    return undefined;
  });

  if (filtered === undefined) return storyUnavailable();
  if (!filtered) notFound();

  return createListStory({
    title: filtered.title,
    note: filtered.subtitle,
    locale,
    covers: filtered.list.map(
      (release) => release.basic_information.cover_image,
    ),
    filename: `${filter}-${slug(value)}`,
  });
}
