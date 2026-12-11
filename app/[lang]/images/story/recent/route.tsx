import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { loadAvatar } from "@/lib/brand/avatar";
import {
  loadFonts,
  RECENT_STORY_RECORDS,
  RecentStoryImage,
  STORY_SIZE,
} from "@/lib/brand/images";
import { getRecordImageProps } from "@/lib/brand/record";
import { getCollection, getCustomFields } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, INTL_LOCALES, isLocale } from "@/lib/i18n/config";
import type { Instance } from "@/lib/types";
import { formatDate, sortByAcquisition } from "@/lib/utils";

function getSkip(value: string | null) {
  return value && /^\d{1,6}$/.test(value) ? Number(value) : 0;
}

export async function GET(
  request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const skip = getSkip(new URL(request.url).searchParams.get("skip"));
  const data = await Promise.all([getCollection("0"), getCustomFields()]).catch(
    (error) => {
      console.error(error);
      return null;
    },
  );

  if (!data) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  const [collection, customFields] = data;
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  ).slice(skip, skip + RECENT_STORY_RECORDS);
  if (releases.length === 0) notFound();

  const getProps = async (release: Instance) => ({
    ...(await getRecordImageProps(
      { record: release, customFields: customFields.fields },
      locale,
    )),
    date: Number.isNaN(Date.parse(release.date_added))
      ? t.undated
      : formatDate(release.date_added, INTL_LOCALES[locale]),
  });

  const [fonts, avatar, record, ...previous] = await Promise.all([
    loadFonts(),
    loadAvatar(),
    getProps(releases[0]),
    ...releases.slice(1).map(getProps),
  ]);

  return new ImageResponse(
    <RecentStoryImage
      title={t.recent}
      record={record}
      previous={previous}
      avatar={avatar}
    />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Cache-Control": "public, max-age=900, s-maxage=900",
        "Content-Disposition": `inline; filename="recent-story.png"`,
      },
    },
  );
}
