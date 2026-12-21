import { createListStory } from "@/lib/brand/stories";
import { getCollection, getCustomFields } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { sortByAcquisition } from "@/lib/utils";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const [collection, customFields] = await Promise.all([
    getCollection("0", revalidate),
    getCustomFields(revalidate),
  ]);
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  );
  if (releases.length === 0) return new Response(null, { status: 404 });

  return createListStory({
    title: t.collection,
    note: t.records(releases.length),
    locale,
    covers: releases.map((release) => release.basic_information.cover_image),
    filename: "collection",
  });
}
