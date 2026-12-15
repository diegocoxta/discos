import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { loadAvatar } from "@/lib/brand/avatar";
import { loadFonts, RecentStoryImage, STORY_SIZE } from "@/lib/brand/images";
import { getRecordImageProps, getStoryProps } from "@/lib/brand/record";
import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import type { Instance } from "@/lib/types";
import { sortByAcquisition } from "@/lib/utils";

const MAX_LIMIT = 9;
const SPELLED_OUT_LIMIT = 4;

function getSkip(value: string | null) {
  return value && /^\d{1,6}$/.test(value) ? Number(value) : 0;
}

function getLimit(value: string | null) {
  return value && /^\d{1,6}$/.test(value)
    ? Math.min(MAX_LIMIT, Math.max(1, Number(value)))
    : MAX_LIMIT;
}

export async function GET(
  request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const { searchParams } = new URL(request.url);
  const skip = getSkip(searchParams.get("skip"));
  const limit = getLimit(searchParams.get("limit"));
  const data = await Promise.all([
    getCollection("0"),
    getCustomFields(),
    limit === 1 ? getFolders() : undefined,
    loadAvatar(),
  ]).catch((error) => {
    console.error(error);
    return null;
  });

  if (!data) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  const [collection, customFields, folders, avatar] = data;
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  ).slice(skip, skip + limit);
  if (releases.length === 0) notFound();

  const getProps = async (release: Instance) => {
    const record = { record: release, customFields: customFields.fields };

    return getStoryProps(
      await getRecordImageProps(record, locale),
      record,
      locale,
      folders?.folders,
      limit > SPELLED_OUT_LIMIT ? "short" : "long",
    );
  };

  const [fonts, records] = await Promise.all([
    loadFonts(),
    Promise.all(releases.map(getProps)),
  ]);

  return new ImageResponse(
    <RecentStoryImage title={t.recent} records={records} avatar={avatar} />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        "Content-Disposition": `inline; filename="recent-story.png"`,
      },
    },
  );
}
