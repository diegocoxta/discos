import { getCollection, getCustomFields, getWishlist } from "@/lib/discogs";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import {
  createVinylLink,
  getCountry,
  getCountryField,
  getStatusField,
  isInTransit,
} from "@/lib/utils";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: DEFAULT_LOCALE }];
}

export async function GET() {
  const [collection, customFields, wishlist] = await Promise.all([
    getCollection("0", revalidate),
    getCustomFields(revalidate),
    getWishlist(revalidate),
  ]);
  const statusField = getStatusField(customFields.fields);
  const countryField = getCountryField(customFields.fields);
  const records = collection.releases.filter(
    (release) => !isInTransit(release, statusField),
  );
  const countries: Record<string, string[]> = {};

  for (const release of records) {
    const code = getCountry(release, countryField)?.toLowerCase();
    if (code) (countries[code] ??= []).push(createVinylLink(release));
  }

  return Response.json({
    collection: records.map(createVinylLink),
    countries,
    wishlist: wishlist.wants.map(createVinylLink),
  });
}
