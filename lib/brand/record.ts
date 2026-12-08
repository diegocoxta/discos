import { notFound } from "next/navigation";

import {
  getCollection,
  getCustomFields,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { cleanName, mergeNoteData } from "@/lib/utils";

import { loadFonts, loadImage, type RecordImageProps } from "./images";

export async function getRecordImage(locale: Locale, slug: string[]) {
  const t = getDictionary(locale);
  const [id, instanceid] = slug;
  const isCollection = slug.length > 2;
  const data = await Promise.all([
    isCollection
      ? getCollection("0").then((collection) => collection.releases)
      : getWishlist().then((wishlist) => wishlist.wants),
    isCollection ? getCustomFields() : undefined,
    getProfile(),
  ]).catch((error) => {
    console.error(error);
    return null;
  });
  if (!data) return null;

  const [items, customFields, profile] = data;

  const item = items.find((item) =>
    isCollection && "instance_id" in item
      ? String(item.instance_id) === instanceid
      : String(item.id) === id,
  );
  if (!item) notFound();

  const record = item.basic_information;
  const color =
    "instance_id" in item
      ? mergeNoteData(item.notes, customFields?.fields)?.find(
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
    footer: t.site.shareImage(profile?.name || undefined),
    cover,
    color,
  };

  return { props, fonts };
}

export const RECORD_IMAGE_CACHE = "public, max-age=86400, s-maxage=86400";
