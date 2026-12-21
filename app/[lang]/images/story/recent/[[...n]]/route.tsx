import { notFound } from "next/navigation";

import { loadAvatar } from "@/lib/brand/avatar";
import {
  createCachedImage,
  loadFonts,
  RecentStoryImage,
  STORY_SIZE,
} from "@/lib/brand/images";
import { getRecordImageProps, getStoryProps } from "@/lib/brand/record";
import { getCollection, getCustomFields } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import type { Instance } from "@/lib/types";
import { sortByAcquisition } from "@/lib/utils";

const MAX_LIMIT = 9;
const SPELLED_OUT_LIMIT = 4;

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].flatMap((lang) => [
    { lang, n: [] },
    ...Array.from({ length: MAX_LIMIT }, (_, index) => ({
      lang,
      n: [String(index + 1)],
    })),
  ]);
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; n?: string[] }> },
) {
  const { lang, n } = await props.params;
  if (n && (n.length > 1 || !/^[1-9]$/.test(n[0]))) notFound();
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const limit = n ? Number(n[0]) : MAX_LIMIT;
  const [collection, customFields, avatar] = await Promise.all([
    getCollection("0", revalidate),
    getCustomFields(revalidate),
    loadAvatar(),
  ]);
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  ).slice(0, limit);
  if (releases.length === 0) notFound();

  const getProps = async (release: Instance) => {
    const record = { record: release, customFields: customFields.fields };

    return getStoryProps(
      await getRecordImageProps(record, locale),
      record,
      locale,
      limit === 1,
      limit > SPELLED_OUT_LIMIT ? "short" : "long",
    );
  };

  const [fonts, records] = await Promise.all([
    loadFonts(),
    Promise.all(releases.map(getProps)),
  ]);

  return createCachedImage(
    <RecentStoryImage title={t.recent} records={records} avatar={avatar} />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Content-Disposition": `inline; filename="recent-story.png"`,
      },
    },
  );
}
