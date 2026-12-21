import { createListStory } from "@/lib/brand/stories";
import { getWishlist } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const { wants } = await getWishlist(revalidate);
  if (wants.length === 0) return new Response(null, { status: 404 });

  return createListStory({
    title: t.wishlist,
    note: t.records(wants.length),
    locale,
    covers: wants.map((want) => want.basic_information.cover_image),
    filename: "wishlist",
  });
}
