import { notFound } from "next/navigation";

import { createListStory } from "@/lib/brand/stories";
import { FILTERS, getFilteredList } from "@/lib/filters";
import { RETRY } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, INTL_LOCALES, isLocale } from "@/lib/i18n/config";
import { slug } from "@/lib/utils";

export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; filter: string; value: string }> },
) {
  const { lang, filter, value } = await props.params;
  if (!FILTERS.includes(filter)) notFound();

  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const getList = (maxAge: number) =>
    getFilteredList(
      filter,
      value,
      getDictionary(locale),
      INTL_LOCALES[locale],
      maxAge,
    );
  const filtered = (await getList(revalidate)) ?? (await getList(RETRY));
  if (!filtered) return new Response(null, { status: 404 });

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
