import { NextResponse } from "next/server";
import { ImageResponse } from "next/og";

import { getProfile, getRecordDetails } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import {
  loadFonts,
  loadImage,
  RecordShareImage,
  SHARE_SIZE,
} from "@/lib/brand/images";
import { cleanName, mergeNoteData } from "@/lib/utils";

export async function GET(
  request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const [id, instanceid] = slug;
  const [details, profile] = await Promise.all([
    getRecordDetails(id, slug.length > 2 ? instanceid : undefined),
    getProfile(),
  ]);
  const release = details?.release;

  if (!release) {
    const fallback = NextResponse.redirect(
      new URL(`/${locale}/opengraph-image`, request.url),
    );
    fallback.headers.set("Cache-Control", "no-store");
    return fallback;
  }

  const color = mergeNoteData(
    details?.instance?.notes,
    details?.customFields,
  )?.find((note) => note.name === "Color")?.value;
  const [fonts, cover] = await Promise.all([
    loadFonts(),
    loadImage(
      release.images?.find((image) => image.type === "primary")?.uri ??
        release.images?.[0]?.uri,
    ),
  ]);

  return new ImageResponse(
    <RecordShareImage
      title={release.title}
      artist={cleanName(release.artists[0].name)}
      meta={[release.year || null, release.styles?.slice(0, 2).join(", ")]
        .filter(Boolean)
        .join(" · ")}
      footer={t.site.shareImage(profile?.name || undefined)}
      cover={cover}
      color={color}
    />,
    {
      ...SHARE_SIZE,
      fonts,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    },
  );
}
