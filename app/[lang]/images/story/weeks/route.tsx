import { createListStory } from "@/lib/brand/stories";
import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { sortByAcquisition, WEEKS_FOLDER_ID } from "@/lib/utils";

const WEEKS = 52;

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
  const [{ folders }, collection, customFields] = await Promise.all([
    getFolders(revalidate),
    getCollection(WEEKS_FOLDER_ID, revalidate),
    getCustomFields(revalidate),
  ]);
  const folder = folders.find((item) => String(item.id) === WEEKS_FOLDER_ID);
  if (!folder) return new Response(null, { status: 404 });

  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  );

  return createListStory({
    title: folder.name,
    note: getDictionary(locale).recordsOf(releases.length, WEEKS),
    locale,
    covers: releases
      .toReversed()
      .map((release) => release.basic_information.thumb),
    weeks: WEEKS,
    filename: "weeks",
  });
}
