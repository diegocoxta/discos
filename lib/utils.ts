import slugify from "slugify";
import { Field, Folder, Instance, Note, Profile, Release, Want } from "./types";
import type { Dictionary } from "./i18n";

export function getCustomFolders(folders: Folder[] = []) {
  return folders
    .filter(
      (folder) =>
        folder.count > 0 &&
        !["all", "uncategorized"].includes(folder.name.toLowerCase()),
    )
    .toSorted((a, b) => b.count - a.count);
}

export function getFolderTitle(name: string, t: Dictionary) {
  const names: Record<string, string> = {
    all: t.inCollection,
    uncategorized: t.uncategorized,
  };

  return names[name.toLowerCase()] ?? name;
}

export const WEEKS_FOLDER_ID = "9731586";

const REGIONS = new Intl.DisplayNames(["en"], {
  type: "region",
  fallback: "none",
});

export function getCountryFlag(code: string) {
  return String.fromCodePoint(
    ...[...code].map((letter) => letter.charCodeAt(0) + 0x1f1a5),
  );
}

export function getCountryName(code: string, intl: string) {
  return new Intl.DisplayNames([intl], { type: "region" }).of(code) ?? code;
}

export function getCountryTitle(code: string, t: Dictionary, intl: string) {
  return t.countryArtists(code, getCountryName(code, intl));
}

export function getCountryField(fields: Field[]) {
  return fields.find((field) => field.name === "Artist Country");
}

export function getCountry(release: Instance, countryField?: Field) {
  const code = release.notes
    ?.find((note) => note.field_id === countryField?.id)
    ?.value.trim()
    .toUpperCase();

  return code && /^[A-Z]{2}$/.test(code) && REGIONS.of(code) ? code : undefined;
}

export function getVisibleFields(
  notes: ReturnType<typeof mergeNoteData>,
  t: Dictionary,
  intl: string,
) {
  const labels: Record<string, string> = {
    Status: t.status,
    "Media Condition": t.mediaCondition,
    "Sleeve Condition": t.sleeveCondition,
    Notes: t.notes,
  };

  return (notes ?? [])
    .filter((field) => field.value && field.name && field.name in labels)
    .sort((a, b) => a.position! - b.position!)
    .map((field) => ({
      label: labels[field.name!],
      value: getFieldValue(field, t, intl),
    }));
}

export const IN_TRANSIT = "In transit";
export const NOT_PLAYED = "Not played yet";

export function getStatusLabel(status: string, t: Dictionary) {
  const labels: Record<string, string> = {
    [IN_TRANSIT]: t.statusInTransit,
    [NOT_PLAYED]: t.statusUnplayed,
    Conferido: t.statusChecked,
    "Com problema": t.statusIssue,
  };

  return labels[status] ?? status;
}

export function getFieldValue(
  field: { name?: string; value: string },
  t: Dictionary,
  intl: string,
) {
  if (field.name?.includes("Date")) return formatDate(field.value, intl);
  if (field.name === "Status") return getStatusLabel(field.value, t);

  return field.value;
}

export function cleanName(name: string) {
  return name.replace(/\s\(\d+\)$/, "").trim();
}

export function slug(name: string) {
  return slugify(name, { lower: true, strict: true });
}

export function isCollectionSlug(slug: string[]) {
  return slug.length > 2;
}

export function getStatusField(fields: Field[]) {
  return fields.find((field) => field.name === "Status");
}

export function getColorField(fields: Field[]) {
  return fields.find((field) => field.name === "Media Color");
}

export function getStatus(release: Instance, statusField?: Field) {
  if (!statusField) return undefined;

  return release.notes
    ?.find((note) => note.field_id === statusField.id)
    ?.value.trim();
}

export function isInTransit(release: Want | Instance, statusField?: Field) {
  return (
    "instance_id" in release && getStatus(release, statusField) === IN_TRANSIT
  );
}

export function getAcquisitionYear(release: Instance) {
  const year = new Date(release.date_added).getUTCFullYear();

  return Number.isNaN(year) ? undefined : String(year);
}

export function getAcquisitionMonth(release: Instance) {
  const date = new Date(release.date_added);

  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString().slice(0, 7);
}

export function formatDate(
  date: string,
  locale: string,
  month: "long" | "short" = "long",
) {
  return new Date(date).toLocaleDateString(locale, {
    timeZone: "UTC",
    month,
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
          ?.value ?? release.date_added.slice(0, 7),
    }))
    .toSorted(
      (a, b) =>
        new Date(b.date_added).getTime() - new Date(a.date_added).getTime(),
    );
}

export function groupByAcquisition<T extends Want | Instance>(
  releases: T[],
  now: Date,
  t: Dictionary,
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
    if (Number.isNaN(monthsAgo)) title = t.undated;
    else if (monthsAgo < 0) title = t.upcoming;
    else if (monthsAgo === 0) title = t.thisMonth;
    else if (monthsAgo === 1) title = t.lastMonth;
    else if (monthsAgo < 3) title = t.last3Months;
    else if (monthsAgo < 6) title = t.last6Months;
    else if (date.getUTCFullYear() === now.getUTCFullYear()) {
      title = t.thisYear;
    } else title = String(date.getUTCFullYear());

    groups.set(title, [...(groups.get(title) ?? []), release]);
  }

  return [...groups].map(([title, records]) => ({ title, records }));
}

const collator = new Intl.Collator("pt-BR", {
  sensitivity: "base",
  numeric: true,
});

function sortKey(value: string) {
  return value.replace(/^[^\p{L}\p{N}]+/u, "");
}

export function getInitial(name: string) {
  const initial = sortKey(name).normalize("NFD").charAt(0).toUpperCase();

  return /\p{L}/u.test(initial) ? initial : "#";
}

export type SortField = "artist" | "title" | "year" | "genre" | "date";
export type SortOrder = "asc" | "desc";

export function getLetter(record: Want | Instance, sortField: SortField) {
  if (isPriority(record)) return undefined;
  if (sortField === "title") return getInitial(record.basic_information.title);
  if (sortField !== "artist") return undefined;

  return getInitial(cleanName(record.basic_information.artists[0].name));
}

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

export function getNotesText(record: Want | Instance) {
  if (typeof record.notes === "string") return record.notes;
  return (record.notes ?? []).map((note) => note.value).join("\n");
}

export function getNoteLink(notes: string | undefined, field: string) {
  return notes?.match(
    new RegExp(`\\[${field}:\\s*(https?://[^\\]\\s]+)\\s*\\]`),
  )?.[1];
}

export function getTags(record: Want | Instance) {
  const notes = getNotesText(record);

  return [
    ...new Set(
      [...notes.matchAll(/(?:^|\s)#([\p{L}\p{N}_-]+)/gu)].map((match) =>
        match[1].toLowerCase(),
      ),
    ),
  ];
}

export const PRIORITY = "priority";

export function isPriority(record: Want | Instance) {
  return getTags(record).includes(PRIORITY);
}

export function sortRecords<T extends Want | Instance>(
  releases: T[],
  field: SortField = "artist",
  order: SortOrder = "asc",
): T[] {
  const direction = order === "desc" ? -1 : 1;

  return releases.toSorted(
    (a, b) =>
      Number(isPriority(b)) - Number(isPriority(a)) ||
      direction * compareBy(field, a, b),
  );
}

export function sortAlphabetically<T extends Want | Instance>(
  releases: T[],
): T[] {
  return sortRecords(releases);
}

export function addShelfPositions(
  releases: Instance[],
  customFields: Field[],
): Instance[] {
  const acquisitionFieldId = customFields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;
  const statusField = getStatusField(customFields);
  const shelfFieldId = customFields.find((field) => field.name === "Shelf")?.id;
  const getShelfName = (release: Instance) =>
    release.notes?.find((note) => note.field_id === shelfFieldId)?.value.trim();
  const onShelf = releases.filter(
    (release) => getShelfName(release) && !isInTransit(release, statusField),
  );
  const counts = new Map<string, number>();
  const count = (key: string) => {
    const next = (counts.get(key) ?? 0) + 1;
    counts.set(key, next);
    return next;
  };
  const shelf = new Map(
    sortAlphabetically(sortByAcquisition(onShelf, acquisitionFieldId)).map(
      (release) => {
        const name = getShelfName(release)!;
        const letter = getInitial(
          cleanName(release.basic_information.artists[0].name),
        );

        return [
          release.instance_id,
          {
            name,
            position: count(JSON.stringify([name])),
            letter,
            letterPosition: count(JSON.stringify([name, letter])),
          },
        ];
      },
    ),
  );

  return releases.map((release) => ({
    ...release,
    shelf: shelf.get(release.instance_id),
  }));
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

export function getAddedDate(record: Instance | Want, customFields?: Field[]) {
  const acquired =
    "instance_id" in record
      ? mergeNoteData(record.notes, customFields)?.find(
          (note) => note.name === "Acquisition Date",
        )?.value
      : undefined;

  return acquired ?? record.date_added;
}

export function formatAddedDate(
  date: string,
  t: Dictionary,
  intl: string,
  month?: "long" | "short",
) {
  return Number.isNaN(Date.parse(date))
    ? t.undated
    : t.added(formatDate(date, intl, month));
}

export function createVinylLink(record: Want | Release) {
  return `/vinyl/${record.id}${"instance_id" in record ? `/${record.instance_id}` : ""}/${slug(record.basic_information.title)}-${slug(
    cleanName(record.basic_information.artists[0].name),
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

function byName(a: { name: string }, b: { name: string }) {
  return compareText(a.name, b.name);
}

function countArtists(records: (Want | Instance)[]) {
  return countBy(
    records.flatMap((record) =>
      record.basic_information.artists.map((artist) => cleanName(artist.name)),
    ),
  );
}

export function getFormats(release: Want | Instance) {
  return [
    ...new Set(
      release.basic_information.formats
        .map((format) => format.name)
        .filter((name) => name !== "All Media"),
    ),
  ];
}

export type Media = "vinyl" | "cd" | "cassette" | "file" | "box" | "cover";

const MEDIA_FORMATS: [Media, string[]][] = [
  ["box", ["Box Set"]],
  [
    "vinyl",
    [
      "Vinyl",
      "Acetate",
      "Flexi-disc",
      "Lathe Cut",
      "Shellac",
      "Pathé Disc",
      "Edison Disc",
    ],
  ],
  [
    "cd",
    [
      "CD",
      "CDr",
      "CDV",
      "SACD",
      "DVD",
      "DVDr",
      "HD DVD",
      "HD DVD-R",
      "Blu-ray",
      "Blu-ray-R",
      "Ultra HD Blu-ray",
    ],
  ],
  ["cassette", ["Cassette"]],
  ["file", ["File"]],
];

const FILE_TYPES = [
  "AAC",
  "AIFF",
  "ALAC",
  "APE",
  "DSF",
  "FLAC",
  "MP3",
  "ogg-vorbis",
  "Opus",
  "WAV",
  "WMA",
];

export function getFileType(release: Want | Instance) {
  return release.basic_information.formats
    .find((format) => format.name === "File")
    ?.descriptions?.find((description) => FILE_TYPES.includes(description))
    ?.split("-")[0]
    .toUpperCase();
}

export function getMedia(release: Want | Instance): Media {
  const formats = getFormats(release);

  return (
    MEDIA_FORMATS.find(([, names]) =>
      names.some((name) => formats.includes(name)),
    )?.[0] ?? "cover"
  );
}

export function getArtists(records: (Want | Instance)[]) {
  return countArtists(records).toSorted(byName);
}

export function getSidebarGroups(releases: Instance[], customFields: Field[]) {
  const artists = getArtists(releases).map(({ name, count }) => ({
    href: `/collection/artist/${slug(name)}`,
    name,
    count,
  }));

  const styles = countBy(
    releases.flatMap((release) => release.basic_information.styles),
  )
    .map(({ name, count }) => ({
      href: `/collection/style/${slug(name)}`,
      name,
      count,
    }))
    .toSorted(byName);

  const formats = countBy(releases.flatMap(getFormats)).map(
    ({ name, count }) => ({
      href: `/collection/format/${slug(name)}`,
      name,
      count,
    }),
  );

  const released = countBy(
    releases
      .filter((release) => release.basic_information.year > 0)
      .map((release) => String(release.basic_information.year)),
  )
    .map(({ name, count }) => ({
      href: `/collection/released/${name}`,
      name,
      count,
    }))
    .toSorted((a, b) => Number(b.name) - Number(a.name));

  const years = countBy(
    releases.flatMap((release) => getAcquisitionYear(release) ?? []),
  )
    .map(({ name, count }) => ({
      href: `/collection/acquired/${name}`,
      name,
      count,
    }))
    .toSorted((a, b) => Number(b.name) - Number(a.name));

  const statusField = getStatusField(customFields);
  const options = statusField?.options ?? [];
  const status = countBy(
    releases.flatMap((release) => getStatus(release, statusField) || []),
  )
    .map(({ name, count }) => ({
      href: `/collection/status/${slug(name)}`,
      name,
      count,
    }))
    .toSorted((a, b) => options.indexOf(a.name) - options.indexOf(b.name));

  const countryField = getCountryField(customFields);
  const countries = countBy(
    releases.flatMap((release) => getCountry(release, countryField) ?? []),
  ).map(({ name, count }) => ({
    href: `/collection/country/${name.toLowerCase()}`,
    name,
    count,
  }));

  const shelves = countBy(
    releases.flatMap((release) => release.shelf?.name ?? []),
  )
    .map(({ name, count }) => ({
      href: `/collection/shelf/${slug(name)}`,
      name,
      count,
    }))
    .toSorted(byName);

  return {
    artists,
    styles,
    formats,
    released,
    years,
    status,
    shelves,
    countries,
  };
}

export function getFilterPaths(
  folders: Folder[],
  releases: Instance[],
  customFields: Field[],
) {
  const acquisitionFieldId = customFields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;
  const groups = getSidebarGroups(
    sortByAcquisition(releases, acquisitionFieldId),
    customFields,
  );

  return [
    ...folders.map((folder) => `/collection/folder/${folder.id}`),
    ...Object.values(groups)
      .flat()
      .map((item) => item.href),
  ];
}

function endSentence(text: string) {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

export function getBio(
  profile: Profile | null | undefined,
  hello: (name: string) => string,
) {
  const bio = profile?.profile?.trim();

  if (bio) return endSentence(bio);
  return profile?.name ? hello(profile.name) : "";
}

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

export function getCollectionGrowth(releases: Instance[]) {
  const added = new Map<string, number>();

  for (const release of releases) {
    const month = getAcquisitionMonth(release);
    if (!month) continue;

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

export function drawGrowth(
  points: { total: number }[],
  width: number,
  height: number,
  pad: number,
) {
  const last = points.length - 1;
  const max = points[last].total || 1;
  const x = (index: number) => pad + (index / last) * (width - pad * 2);
  const y = (total: number) => pad + (1 - total / max) * (height - pad * 2);
  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.total).toFixed(1)}`,
    )
    .join(" ");

  return {
    line,
    area: `${line} L${x(last)},${height} L${x(0)},${height} Z`,
    end: { x: x(last), y: y(points[last].total) },
  };
}

type Tile<T> = T & { x: number; y: number; width: number; height: number };

export function getTiles<T extends { count: number }>(
  items: T[],
  x = 0,
  y = 0,
  width = 100,
  height = 100,
): Tile<T>[] {
  if (items.length === 0) return [];
  if (items.length === 1) return [{ ...items[0], x, y, width, height }];

  const sum = (list: T[]) =>
    list.reduce((total, { count }) => total + count, 0);
  const total = sum(items);
  let half = 1;
  while (half < items.length - 1 && sum(items.slice(0, half)) < total / 2) {
    half++;
  }

  const first = items.slice(0, half);
  const rest = items.slice(half);
  const share = sum(first) / total;

  return width >= height
    ? [
        ...getTiles(first, x, y, width * share, height),
        ...getTiles(rest, x + width * share, y, width * (1 - share), height),
      ]
    : [
        ...getTiles(first, x, y, width, height * share),
        ...getTiles(rest, x, y + height * share, width, height * (1 - share)),
      ];
}

export function getCollectionStats(releases: Instance[]) {
  const artists = countArtists(releases).filter(
    ({ name }) => name !== "Various",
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
    topFormats: countBy(releases.flatMap(getFormats)).slice(0, 6),
  };
}
