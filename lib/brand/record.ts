import {
  findRecord,
  getFolders,
  type RecordData,
  RETRY,
  type Revalidate,
} from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { INTL_LOCALES, type Locale } from "@/lib/i18n/config";
import type { Folder } from "@/lib/types";
import {
  cleanName,
  formatAddedDate,
  getAddedDate,
  getFieldLabel,
  getFieldValue,
  getFolderTitle,
  isCollectionSlug,
  mergeNoteData,
} from "@/lib/utils";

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

const HIDDEN_FIELDS = ["Story", "Streaming", "Acquisition Date"];
const UNFILED_FOLDERS = [0, 1];

export function getStoryProps(
  props: RecordImageProps,
  data: RecordData,
  locale: Locale,
  folders?: Folder[],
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

  if (!folders) return { ...props, date };

  const folder = UNFILED_FOLDERS.includes(item.folder_id)
    ? undefined
    : folders.find((folder) => folder.id === item.folder_id);

  return {
    ...props,
    meta: [props.meta, folder && getFolderTitle(folder.name, t, intl)]
      .filter(Boolean)
      .join(" · "),
    date,
    fields: notes
      .filter(
        (field) =>
          field.public && field.value && !HIDDEN_FIELDS.includes(field.name!),
      )
      .sort((a, b) => a.position! - b.position!)
      .map((field) => ({
        label: getFieldLabel(field.name!, t),
        value: getFieldValue(field, t, intl),
      })),
  };
}

export async function getRecordImage(
  slug: string[],
  locale: Locale,
  revalidate: Revalidate,
  story = false,
) {
  const id = slug[0];
  const isCollection = isCollectionSlug(slug);
  const instanceid = isCollection ? slug[1] : undefined;
  const found =
    (await findRecord(id, instanceid, revalidate)) ??
    (await findRecord(id, instanceid, RETRY));
  if (!found) return null;

  const [fonts, props, folders] = await Promise.all([
    loadFonts(),
    getRecordImageProps(found, locale),
    story && isCollection ? getFolders(revalidate) : undefined,
  ]);

  return {
    props: story
      ? getStoryProps(props, found, locale, folders?.folders ?? [])
      : props,
    fonts,
  };
}
