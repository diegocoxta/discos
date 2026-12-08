import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { getCollection, getCustomFields, getProfile } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { APP_DESCRIPTION } from "@/lib/brand/app";
import {
  loadFonts,
  loadImage,
  SHARE_SIZE,
  SiteShareImage,
} from "@/lib/brand/images";
import { sortByAcquisition } from "@/lib/utils";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();

  const t = getDictionary(lang);
  const data = await Promise.all([
    getProfile(),
    getCollection("0"),
    getCustomFields(),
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

  const [profile, collection, customFields] = data;
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  );
  const [fonts, avatar, ...covers] = await Promise.all([
    loadFonts(),
    loadImage(profile?.avatar_url),
    ...releases
      .slice(0, 5)
      .map((release) => loadImage(release.basic_information.cover_image)),
  ]);

  return new ImageResponse(
    <SiteShareImage
      subtitle={APP_DESCRIPTION}
      count={t.records(releases.length)}
      avatar={avatar}
      covers={covers.filter((cover): cover is string => cover !== undefined)}
    />,
    {
      ...SHARE_SIZE,
      fonts,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    },
  );
}
