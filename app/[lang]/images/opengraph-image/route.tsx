import { notFound } from "next/navigation";

import { getCollection, getCustomFields, getProfile } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { isLocale, DEFAULT_LOCALE } from "@/lib/i18n/config";
import {
  createCachedImage,
  loadFonts,
  loadImage,
  SHARE_SIZE,
  SiteShareImage,
} from "@/lib/brand/images";
import { sortByAcquisition } from "@/lib/utils";

export const revalidate = 86400;

export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();

  const t = getDictionary(lang);
  const [profile, collection, customFields] = await Promise.all([
    getProfile(revalidate),
    getCollection("0", revalidate),
    getCustomFields(revalidate),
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

  return createCachedImage(
    <SiteShareImage
      subtitle={t.appDescription}
      count={t.records(releases.length)}
      avatar={avatar}
      covers={covers.filter((cover): cover is string => cover !== undefined)}
    />,
    { ...SHARE_SIZE, fonts },
  );
}
