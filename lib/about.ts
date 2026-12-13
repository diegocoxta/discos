import {
  getCollection,
  getCollectionValue,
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

export const CHARTS = [
  "summary",
  "value",
  "growth",
  "styles",
  "decades",
  "artists",
  "countries",
] as const;

export type Chart = (typeof CHARTS)[number];

export type About = Awaited<ReturnType<typeof getAbout>>;

export async function getAbout(revalidate?: false) {
  const [collection, wishlist, customFields, folders, value] =
    await Promise.all([
      getCollection("0", revalidate),
      getWishlist(revalidate),
      getCustomFields(revalidate),
      getFolders(revalidate),
      getCollectionValue(revalidate),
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
    value,
  };
}

export function getCharts(about: About): Chart[] {
  const available: Record<Chart, boolean> = {
    summary: true,
    value: about.value !== null,
    growth: about.growth.length > 1,
    styles: about.topStyles.length > 0,
    decades: about.topDecade !== undefined,
    artists: about.topArtists.length > 0,
    countries: about.countries.length > 0,
  };

  return CHARTS.filter((chart) => available[chart]);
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
