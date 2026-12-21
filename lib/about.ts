import {
  getCollection,
  getCollectionValue,
  getCustomFields,
  getWishlist,
} from "@/lib/discogs";
import type { Dictionary } from "@/lib/i18n";
import type { Instance } from "@/lib/types";
import {
  getAcquisitionMonth,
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
  const [collection, wishlist, customFields, value] = await Promise.all([
    getCollection("0", revalidate),
    getWishlist(revalidate),
    getCustomFields(revalidate),
    getCollectionValue(revalidate),
  ]);

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const acquired = sortByAcquisition(collection.releases, customFieldDateId);
  const oldest = acquired.at(-1);
  const countries = getCountries(collection.releases, customFields.fields);

  return {
    ...getCollectionStats(collection.releases),
    since: oldest && new Date(oldest.date_added).getUTCFullYear(),
    wishlistCount: wishlist.pagination.items,
    growth: getCollectionGrowth(acquired),
    countries,
    countryRecords: countries.reduce((sum, country) => sum + country.count, 0),
    value,
  };
}

export async function getYears() {
  const [collection, customFields] = await Promise.all([
    getCollection("0", false),
    getCustomFields(false),
  ]);

  return [
    ...new Set(
      sortByAcquisition(
        collection.releases,
        customFields.fields.find((field) => field.name === "Acquisition Date")
          ?.id,
      ).flatMap((release) => getAcquisitionMonth(release)?.slice(0, 4) ?? []),
    ),
  ];
}

export type Changes = NonNullable<Awaited<ReturnType<typeof getChanges>>>;

export async function getChanges(year: string) {
  const [collection, customFields] = await Promise.all([
    getCollection("0", false),
    getCustomFields(false),
  ]);

  const previous = String(Number(year) - 1);
  const getPeriod = (release: Instance) =>
    getAcquisitionMonth(release)?.slice(0, 4) ?? "";

  const acquired = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  ).filter((release) => getPeriod(release) && getPeriod(release) <= year);
  const added = acquired.filter((release) => getPeriod(release) === year);
  if (added.length === 0) return null;

  const before = acquired.filter((release) => getPeriod(release) < year);
  const { total, artistCount, topDecade } = getCollectionStats(acquired);
  const addedStats = getCollectionStats(added);
  const countries = getCountries(added, customFields.fields);

  return {
    year,
    previous,
    total,
    artistCount,
    topDecade,
    addedTotal: added.length,
    addedArtists: artistCount - getCollectionStats(before).artistCount,
    addedInTopDecade: addedStats.decades.find(
      ({ decade }) => decade === topDecade?.decade,
    )?.count,
    previousTotal:
      before.length > 0
        ? before.filter((release) => getPeriod(release) === previous).length
        : undefined,
    growth: getCollectionGrowth(acquired),
    topStyles: addedStats.topStyles,
    topArtists: addedStats.topArtists,
    countries,
    countryRecords: countries.reduce((sum, country) => sum + country.count, 0),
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

export type Figure = { label: string; value: string | number; gain?: number };

export function getChangesSummary(changes: Changes, t: Dictionary): Figure[] {
  const { topDecade, previous, previousTotal } = changes;

  return [
    { label: t.total, value: changes.total, gain: changes.addedTotal },
    {
      label: t.differentArtists,
      value: changes.artistCount,
      gain: changes.addedArtists,
    },
    ...(topDecade
      ? [
          {
            label: t.favoriteDecade,
            value: t.decade(topDecade.decade),
            gain: changes.addedInTopDecade,
          },
        ]
      : []),
    ...(previousTotal !== undefined
      ? [
          {
            label: t.acquiredIn(previous),
            value: previousTotal,
          },
        ]
      : []),
  ];
}

export function getSummary(about: About, t: Dictionary): Figure[] {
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
