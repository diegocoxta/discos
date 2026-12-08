import type { Metadata } from "next";
import { notFound } from "next/navigation";

import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import type { Dictionary } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n/server";
import { Instance } from "@/lib/types";
import {
  cleanName,
  getAcquisitionYear,
  getFilterPaths,
  getFolderName,
  slug,
  sortAlphabetically,
  sortByAcquisition,
} from "@/lib/utils";

export const revalidate = 900;
export const dynamicParams = true;

const FILTERS = ["folder", "artist", "style", "acquired", "released"];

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

  if (filter === "artist") {
    return (
      record.basic_information.artists
        .map((artist) => cleanName(artist.name))
        .find((name) => slug(name) === slug(value)) ?? value
    );
  }

  return (
    record.basic_information.styles.find(
      (style) => slug(style) === slug(value),
    ) ?? value
  );
}

interface FilterPageProps {
  params: {
    value: string;
    filter: string;
  };
}

export async function generateStaticParams() {
  const [folders, collection, customFields] = await Promise.all([
    getFolders(),
    getCollection("0"),
    getCustomFields(),
  ]);
  const acquisitionFieldId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  return getFilterPaths(
    folders.folders,
    collection.releases,
    acquisitionFieldId,
  ).map((href) => {
    const [, filter, value] = href.split("/");
    return { filter, value };
  });
}

async function getFilteredList(filter: string, value: string) {
  const [collection, folders, customFields, { t, intl }] = await Promise.all([
    getCollection(filter === "folder" ? value : "0"),
    getFolders(),
    getCustomFields(),
    getI18n(),
  ]);
  const folder =
    filter === "folder"
      ? folders.folders.find((item) => item.id.toString() === value)
      : undefined;
  const folderNames: Record<string, string> = {
    all: t.inCollection,
    uncategorized: t.uncategorized,
  };

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const list = sortAlphabetically(
    sortByAcquisition(collection.releases, customFieldDateId).filter(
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

        if (filter === "acquired") {
          return getAcquisitionYear(release) === value;
        }

        if (filter === "released") {
          return String(release.basic_information.year) === value;
        }

        return true;
      },
    ),
  );

  if (list.length === 0) return null;

  return {
    list,
    customFields: customFields.fields,
    title: folder
      ? (folderNames[folder.name.toLowerCase()] ??
        getFolderName(folder.name, intl))
      : getFilterName(list[0], filter, value, t),
    subtitle: t.records(list.length),
  };
}

export async function generateMetadata(
  props: FilterPageProps,
): Promise<Metadata> {
  const { value, filter } = await props.params;
  if (!FILTERS.includes(filter)) return {};

  const filtered = await getFilteredList(filter, value);

  return filtered ? { title: filtered.title } : {};
}

export default async function FilterPage(props: FilterPageProps) {
  const { value, filter } = await props.params;
  if (!FILTERS.includes(filter)) notFound();

  const filtered = await getFilteredList(filter, value);

  if (!filtered) {
    notFound();
  }

  return (
    <VinylList
      list={filtered.list}
      customFields={filtered.customFields}
      title={filtered.title}
      subtitle={filtered.subtitle}
    />
  );
}
