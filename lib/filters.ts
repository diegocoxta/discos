import {
  getCollection,
  getCustomFields,
  getFolders,
  type Revalidate,
} from "@/lib/discogs";
import type { Dictionary } from "@/lib/i18n";
import type { Instance } from "@/lib/types";
import {
  cleanName,
  getAcquisitionYear,
  getCountry,
  getCountryField,
  getCountryTitle,
  getFolderTitle,
  getFormats,
  getStatus,
  getStatusField,
  getStatusLabel,
  slug,
  sortByAcquisition,
} from "@/lib/utils";

export const FILTERS = [
  "folder",
  "country",
  "artist",
  "style",
  "format",
  "acquired",
  "released",
  "status",
  "shelf",
];

function getFilterName(
  record: Instance,
  filter: string,
  value: string,
  t: Dictionary,
) {
  if (filter === "acquired") {
    return t.acquiredIn(value);
  }

  if (filter === "released") {
    return t.releasedIn(value);
  }

  if (filter === "shelf") {
    return `${t.shelf} ${record.shelf?.name ?? value}`;
  }

  if (filter === "artist") {
    return (
      record.basic_information.artists
        .map((artist) => cleanName(artist.name))
        .find((name) => slug(name) === slug(value)) ?? value
    );
  }

  if (filter === "format") {
    return (
      getFormats(record).find((format) => slug(format) === slug(value)) ?? value
    );
  }

  return (
    record.basic_information.styles.find(
      (style) => slug(style) === slug(value),
    ) ?? value
  );
}

export async function getFilteredList(
  filter: string,
  value: string,
  t: Dictionary,
  intl: string,
  revalidate?: Revalidate,
) {
  const [collection, folders, customFields] = await Promise.all([
    getCollection(filter === "folder" ? value : "0", revalidate),
    getFolders(revalidate),
    getCustomFields(revalidate),
  ]);
  const folder =
    filter === "folder"
      ? folders.folders.find((item) => item.id.toString() === value)
      : undefined;

  if (filter === "folder" && !folder) return null;

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;
  const statusField = getStatusField(customFields.fields);
  const countryField = getCountryField(customFields.fields);

  const list = sortByAcquisition(collection.releases, customFieldDateId).filter(
    (release) => {
      if (filter === "artist") {
        return release.basic_information.artists.some(
          (artist) => slug(cleanName(artist.name)) === slug(value),
        );
      }

      if (filter === "style") {
        return release.basic_information.styles.some(
          (style) => slug(style) === slug(value),
        );
      }

      if (filter === "format") {
        return getFormats(release).some(
          (format) => slug(format) === slug(value),
        );
      }

      if (filter === "acquired") {
        return getAcquisitionYear(release) === value;
      }

      if (filter === "released") {
        return String(release.basic_information.year) === value;
      }

      if (filter === "country") {
        return getCountry(release, countryField) === value.toUpperCase();
      }

      if (filter === "status") {
        return slug(getStatus(release, statusField) ?? "") === slug(value);
      }

      if (filter === "shelf") {
        return slug(release.shelf?.name ?? "") === slug(value);
      }

      return true;
    },
  );

  if (list.length === 0) return null;

  const status =
    filter === "status" ? getStatus(list[0], statusField) : undefined;

  return {
    list,
    customFields: customFields.fields,
    title: folder
      ? getFolderTitle(folder.name, t)
      : filter === "country"
        ? getCountryTitle(value.toUpperCase(), t, intl)
        : status
          ? getStatusLabel(status, t)
          : getFilterName(list[0], filter, value, t),
    subtitle: t.records(list.length),
    date: collection.date,
  };
}
