import type { RecordData } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { INTL_LOCALES, type Locale } from "@/lib/i18n/config";
import {
  cleanName,
  formatAddedDate,
  getAddedDate,
  getCountry,
  getCountryField,
  getCountryName,
  getMedia,
  getVisibleFields,
  mergeNoteData,
} from "@/lib/utils";

import { loadImage, type RecordImageProps } from "./images";

export async function getRecordImageProps(
  data: RecordData,
  locale: Locale,
): Promise<RecordImageProps> {
  const item = data.record;
  const record = item.basic_information;
  const color =
    "instance_id" in item
      ? mergeNoteData(item.notes, data.customFields)?.find(
          (note) => note.name === "Media Color",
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
    media: getMedia(item),
  };
}

export function getStoryProps(
  props: RecordImageProps,
  data: RecordData,
  locale: Locale,
  detailed?: boolean,
  month?: "long" | "short",
): RecordImageProps {
  const item = data.record;
  if (!("instance_id" in item)) return props;

  const t = getDictionary(locale);
  const intl = INTL_LOCALES[locale];
  const notes = mergeNoteData(item.notes, data.customFields) ?? [];
  const date = formatAddedDate(
    getAddedDate(item, data.customFields),
    t,
    intl,
    month,
  );

  if (!detailed) return { ...props, date };

  const country = getCountry(item, getCountryField(data.customFields));

  return {
    ...props,
    meta: [props.meta, country && getCountryName(country, intl)]
      .filter(Boolean)
      .join(" · "),
    date,
    fields: getVisibleFields(notes, t, intl),
  };
}
