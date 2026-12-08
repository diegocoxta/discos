import { ImageResponse } from "next/og";

import { getCollection, getCustomFields, getProfile } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import {
  loadFonts,
  loadImage,
  SHARE_SIZE,
  SiteShareImage,
} from "@/lib/brand/images";
import { sortByAcquisition } from "@/lib/utils";

export const alt = "discos.";
export const size = SHARE_SIZE;
export const contentType = "image/png";
// Hourly, so the newest covers show up and a build that hit the Discogs
// rate limit heals.
export const revalidate = 3600;

export default async function Image(props: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await props.params;
  const t = getDictionary(isLocale(lang) ? lang : DEFAULT_LOCALE);
  const [profile, collection, customFields] = await Promise.all([
    getProfile(),
    getCollection("0"),
    getCustomFields(),
  ]);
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
      subtitle={t.site.shareImage(profile?.name || undefined)}
      count={t.records(releases.length)}
      avatar={avatar}
      covers={covers.filter((cover): cover is string => cover !== undefined)}
    />,
    { ...size, fonts },
  );
}
