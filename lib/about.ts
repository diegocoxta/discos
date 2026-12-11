import {
  getCollection,
  getCustomFields,
  getFolders,
  getWishlist,
} from "@/lib/discogs";
import type { Dictionary } from "@/lib/i18n";
import {
  getCollectionGrowth,
  getCollectionStats,
  sortByAcquisition,
} from "@/lib/utils";
import { getCountries } from "@/lib/world";

export type About = Awaited<ReturnType<typeof getAbout>>;

export async function getAbout() {
  const [collection, wishlist, customFields, folders] = await Promise.all([
    getCollection("0"),
    getWishlist(),
    getCustomFields(),
    getFolders(),
  ]);

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const acquired = sortByAcquisition(collection.releases, customFieldDateId);
  const oldest = acquired.at(-1);
  const countries = getCountries(folders.folders);

  return {
    ...getCollectionStats(collection.releases),
    since: oldest && new Date(oldest.date_added).getUTCFullYear(),
    wishlistCount: wishlist.pagination.items,
    growth: getCollectionGrowth(acquired),
    countries,
    countryRecords: countries.reduce(
      (sum, country) => sum + country.folder.count,
      0,
    ),
  };
}

export function getSummary(about: About, t: Dictionary) {
  return [
    { label: t.total, value: about.total },
    { label: t.differentArtists, value: about.artistCount },
    { label: t.onWishlist, value: about.wishlistCount },
    ...(about.topDecade
      ? [{ label: t.favoriteDecade, value: t.decade(about.topDecade.decade) }]
      : []),
    ...(about.since ? [{ label: t.since, value: about.since }] : []),
  ];
}
