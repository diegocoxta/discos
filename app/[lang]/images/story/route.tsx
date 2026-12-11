import { notFound } from "next/navigation";

import { createListStory, storyUnavailable } from "@/lib/brand/stories";
import { getCollection, getCustomFields } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { sortByAcquisition } from "@/lib/utils";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const data = await Promise.all([getCollection("0"), getCustomFields()]).catch(
    (error) => {
      console.error(error);
      return null;
    },
  );

  if (!data) return storyUnavailable();

  const [collection, customFields] = data;
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  );
  if (releases.length === 0) notFound();

  return createListStory({
    title: t.collection,
    note: t.collectionSubtitle(releases.length),
    locale,
    covers: releases.map((release) => release.basic_information.cover_image),
    filename: "collection",
  });
}
