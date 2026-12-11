import { notFound } from "next/navigation";

import { findRecord, type RecordData } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { cleanName, isCollectionSlug, mergeNoteData } from "@/lib/utils";

import { loadFonts, loadImage, type RecordImageProps } from "./images";

export async function getRecordImageProps(
  data: RecordData,
  locale: Locale,
): Promise<RecordImageProps> {
  const item = data.record;
  const record = item.basic_information;
  const color =
    "instance_id" in item
      ? mergeNoteData(item.notes, data.customFields)?.find(
          (note) => note.name === "Color",
        )?.value
      : undefined;

  return {
    title: record.title,
    artist: cleanName(record.artists[0].name),
    meta: [record.year || null, record.styles?.slice(0, 2).join(", ")]
      .filter(Boolean)
      .join(" · "),
    footer: getDictionary(locale).appDescription,
    cover: await loadImage(record.cover_image),
    color,
  };
}

export async function getRecordImage(slug: string[], locale: Locale) {
  const [id, instanceid] = slug;
  const found = await findRecord(
    id,
    isCollectionSlug(slug) ? instanceid : undefined,
  ).catch((error) => {
    console.error(error);
    return undefined;
  });
  if (found === undefined) return null;
  if (!found) notFound();

  const [fonts, props] = await Promise.all([
    loadFonts(),
    getRecordImageProps(found, locale),
  ]);

  return { props, fonts };
}

export const RECORD_IMAGE_CACHE =
  "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";
