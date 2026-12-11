import { notFound } from "next/navigation";

import { createListStory, storyUnavailable } from "@/lib/brand/stories";
import { getWishlist } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const wishlist = await getWishlist().catch((error) => {
    console.error(error);
    return null;
  });

  if (!wishlist) return storyUnavailable();

  const { wants } = wishlist;
  if (wants.length === 0) notFound();

  return createListStory({
    title: t.wishlist,
    note: t.wishlistSubtitle(wants.length),
    locale,
    covers: wants.map((want) => want.basic_information.cover_image),
    filename: "wishlist",
  });
}
