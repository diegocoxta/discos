import { notFound } from "next/navigation";

import { findRecord } from "@/lib/discogs";
import { cleanName, isCollectionSlug, mergeNoteData } from "@/lib/utils";

import { APP_DESCRIPTION } from "./app";
import { loadFonts, loadImage, type RecordImageProps } from "./images";

export async function getRecordImage(slug: string[]) {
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

  const item = found.record;
  const record = item.basic_information;
  const color =
    "instance_id" in item
      ? mergeNoteData(item.notes, found.customFields)?.find(
          (note) => note.name === "Color",
        )?.value
      : undefined;
  const [fonts, cover] = await Promise.all([
    loadFonts(),
    loadImage(record.cover_image),
  ]);

  const props: RecordImageProps = {
    title: record.title,
    artist: cleanName(record.artists[0].name),
    meta: [record.year || null, record.styles?.slice(0, 2).join(", ")]
      .filter(Boolean)
      .join(" · "),
    footer: APP_DESCRIPTION,
    cover,
    color,
  };

  return { props, fonts };
}

export const RECORD_IMAGE_CACHE = "public, max-age=86400, s-maxage=86400";
