import slugify from "slugify";
import { Field, Folder, Instance, Note, Profile, Release, Want } from "./types";
import type { Dictionary } from "./i18n";

// The folders created by the owner: Discogs always has "All" and
// "Uncategorized", so they don't count.
export function getCustomFolders(folders: Folder[] = []) {
  return folders
    .filter(
      (folder) =>
        folder.count > 0 &&
        !["all", "uncategorized"].includes(folder.name.toLowerCase()),
    )
    .toSorted((a, b) => b.count - a.count);
}

export function cleanName(name: string) {
  return name.replace(/\s\(\d+\)$/, "").trim();
}

export function slug(name: string) {
  return slugify(name, { lower: true });
}

export function searchSlug(term: string) {
  return slugify(term, { lower: true, strict: true });
}

// Month and year, in the language of the page (an Intl tag).
export function formatDate(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale, {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
}

export function sortByAcquisition(
  releases: Instance[],
  acquisitionFieldId?: number,
): Instance[] {
  return releases
    .map((release) => ({
      ...release,
      date_added:
        release.notes?.find((note) => note.field_id === acquisitionFieldId)
          ?.value ?? release.date_added,
    }))
    .toSorted(
      (a, b) =>
        new Date(b.date_added).getTime() - new Date(a.date_added).getTime(),
    );
}

// Splits records by when they were acquired, as the Recently Added view of
// the Music app: this month, the last 3 and 6 months, the rest of this year,
// then each earlier year, newest first. Dates are read in UTC, like
// formatDate. The records must already carry the acquisition date
// (sortByAcquisition).
export function groupByAcquisition<T extends Want | Instance>(
  releases: T[],
  now: Date,
  labels: Dictionary["list"]["sections"],
): { title: string; records: T[] }[] {
  const groups = new Map<string, T[]>();
  const sorted = releases.toSorted(
    (a, b) =>
      new Date(b.date_added).getTime() - new Date(a.date_added).getTime(),
  );

  for (const release of sorted) {
    const date = new Date(release.date_added);
    const monthsAgo =
      (now.getUTCFullYear() - date.getUTCFullYear()) * 12 +
      now.getUTCMonth() -
      date.getUTCMonth();

    let title;
    if (Number.isNaN(monthsAgo)) title = labels.undated;
    else if (monthsAgo <= 0) title = labels.thisMonth;
    else if (monthsAgo < 3) title = labels.last3Months;
    else if (monthsAgo < 6) title = labels.last6Months;
    else if (date.getUTCFullYear() === now.getUTCFullYear()) {
      title = labels.thisYear;
    } else title = String(date.getUTCFullYear());

    groups.set(title, [...(groups.get(title) ?? []), release]);
  }

  return [...groups].map(([title, records]) => ({ title, records }));
}

const collator = new Intl.Collator("pt-BR", {
  sensitivity: "base",
  numeric: true,
});

// Leading punctuation is dropped so "¿Será Posible El Sur?" sorts under S.
function sortKey(value: string) {
  return value.replace(/^[^\p{L}\p{N}]+/u, "");
}

export type SortField = "artist" | "title" | "year" | "genre" | "date";
export type SortOrder = "asc" | "desc";

function compareText(a: string, b: string) {
  return collator.compare(sortKey(a), sortKey(b));
}

function compareBy(field: SortField, a: Want | Instance, b: Want | Instance) {
  const artist = compareText(
    cleanName(a.basic_information.artists[0].name),
    cleanName(b.basic_information.artists[0].name),
  );
  const title = compareText(
    a.basic_information.title,
    b.basic_information.title,
  );

  switch (field) {
    case "title":
      return title || artist;
    case "year":
      return (
        a.basic_information.year - b.basic_information.year || artist || title
      );
    case "genre":
      return (
        compareText(
          a.basic_information.genres[0] ?? "",
          b.basic_information.genres[0] ?? "",
        ) ||
        artist ||
        title
      );
    case "date":
      return (
        new Date(a.date_added).getTime() - new Date(b.date_added).getTime() ||
        title
      );
    default:
      return artist || title;
  }
}

export function sortRecords<T extends Want | Instance>(
  releases: T[],
  field: SortField = "artist",
  order: SortOrder = "asc",
): T[] {
  const direction = order === "desc" ? -1 : 1;

  return releases.toSorted((a, b) => direction * compareBy(field, a, b));
}

export function sortAlphabetically<T extends Want | Instance>(
  releases: T[],
): T[] {
  return sortRecords(releases);
}

export function mergeNoteData(notes?: Note[], customFields?: Field[]) {
  return (
    notes &&
    notes.map((note) => {
      const field = customFields?.find((field) => field.id === note.field_id);
      return { ...note, ...field };
    })
  );
}

export function createVinylLink(record: Want | Release) {
  return `/vinyl/${record.id}${"instance_id" in record ? `/${record.instance_id}` : ""}/${slug(record.basic_information.title)}-${slug(
    record.basic_information.artists[0].name,
  )}`;
}

function countBy(values: string[]) {
  const counts = new Map<string, number>();

  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .toSorted((a, b) => b.count - a.count);
}

export type SidebarItem = { href: string; name: string; count: number };

// Artists, styles, release years and acquisition years of the collection,
// for the sidebar.
// The releases must already carry the acquisition date (sortByAcquisition).
export function getSidebarGroups(releases: Instance[]) {
  const byName = (a: SidebarItem, b: SidebarItem) =>
    collator.compare(sortKey(a.name), sortKey(b.name));

  const artists = countBy(
    releases.flatMap((release) =>
      release.basic_information.artists.map((artist) => cleanName(artist.name)),
    ),
  )
    .map(({ name, count }) => ({ href: `/artist/${slug(name)}`, name, count }))
    .toSorted(byName);

  const styles = countBy(
    releases.flatMap((release) => release.basic_information.styles),
  )
    .map(({ name, count }) => ({ href: `/style/${slug(name)}`, name, count }))
    .toSorted(byName);

  const released = countBy(
    releases
      .filter((release) => release.basic_information.year > 0)
      .map((release) => String(release.basic_information.year)),
  )
    .map(({ name, count }) => ({ href: `/released/${name}`, name, count }))
    .toSorted((a, b) => Number(b.name) - Number(a.name));

  const years = countBy(
    releases.map((release) =>
      String(new Date(release.date_added).getUTCFullYear()),
    ),
  )
    .filter(({ name }) => name !== "NaN")
    .map(({ name, count }) => ({ href: `/acquired/${name}`, name, count }))
    .toSorted((a, b) => Number(b.name) - Number(a.name));

  return { artists, styles, released, years };
}

// "Anos 70" for 1970, "Anos 2010" for 2010.
function endSentence(text: string) {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

// The text on the about page and in the welcome banner: the Discogs bio,
// so it changes without a deploy, or a hello with the name without one.
export function getBio(
  profile: Profile | null | undefined,
  hello: (name: string) => string,
) {
  const bio = profile?.profile?.trim();

  if (bio) return endSentence(bio);
  return profile?.name ? hello(profile.name) : "";
}

// The home page set on the Discogs profile, which may lack the protocol.
export function getHomePage(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    return { href: url.href, label: url.hostname.replace(/^www\./, "") };
  } catch {
    return null;
  }
}

// Records acquired in each month and the running total, from the first
// month with a record to the last one, months without any included. Dates
// are read in UTC, like formatDate. The releases must already carry the
// acquisition date (sortByAcquisition).
export function getCollectionGrowth(releases: Instance[]) {
  const added = new Map<string, number>();

  for (const release of releases) {
    const date = new Date(release.date_added);
    if (Number.isNaN(date.getTime())) continue;

    const month = date.toISOString().slice(0, 7);
    added.set(month, (added.get(month) ?? 0) + 1);
  }

  const months = [...added.keys()].toSorted();
  if (months.length === 0) return [];

  const growth: { month: string; added: number; total: number }[] = [];
  const cursor = new Date(`${months[0]}-01T00:00:00Z`);
  const last = months.at(-1)!;
  let total = 0;

  for (
    let month = months[0];
    month <= last;
    month = cursor.toISOString().slice(0, 7)
  ) {
    total += added.get(month) ?? 0;
    growth.push({ month, added: added.get(month) ?? 0, total });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return growth;
}

export function getCollectionStats(releases: Instance[]) {
  const artists = countBy(
    releases.flatMap((release) =>
      release.basic_information.artists.map((artist) => cleanName(artist.name)),
    ),
  );

  const decadeCounts = countBy(
    releases
      .filter((release) => release.basic_information.year > 0)
      .map((release) =>
        String(Math.floor(release.basic_information.year / 10) * 10),
      ),
  );
  const starts = decadeCounts.map(({ name }) => Number(name));
  const first = Math.min(...starts);

  // Every decade from the oldest record to the newest, empty ones included,
  // so the chart reads as a timeline.
  const length = starts.length ? (Math.max(...starts) - first) / 10 + 1 : 0;
  const decades = Array.from({ length }, (_, i) => {
    const decade = first + i * 10;
    const count =
      decadeCounts.find(({ name }) => Number(name) === decade)?.count ?? 0;

    return { decade, count };
  });
  const topDecade = decadeCounts[0] && {
    decade: Number(decadeCounts[0].name),
    count: decadeCounts[0].count,
  };

  const styles = countBy(
    releases.flatMap((release) => release.basic_information.styles),
  );

  return {
    total: releases.length,
    artistCount: artists.length,
    topArtists: artists.slice(0, 10),
    topDecade,
    decades,
    topStyles: styles.slice(0, 10),
  };
}
