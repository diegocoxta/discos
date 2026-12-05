import { notFound } from "next/navigation";

import VinylList from "@/components/VinylList";
import Filters from "@/components/Filters";

import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import { Instance } from "@/lib/types";
import {
  cleanName,
  getCustomFolders,
  slug,
  sortAlphabetically,
  sortByAcquisition,
} from "@/lib/utils";

export const revalidate = 300;
export const dynamicParams = true;

const FOLDER_NAMES: Record<string, string> = {
  all: "Todos os discos",
  uncategorized: "Sem categoria",
};

function getAcquisitionYear(record: Instance) {
  return String(new Date(record.date_added).getUTCFullYear());
}

// Artist and style pages only have the slug, so the name comes from a record.
function getFilterName(record: Instance, filter: string, value: string) {
  if (filter === "acquired") {
    return `Adquiridos em ${value}`;
  }

  if (filter === "released") {
    return `Lançados em ${value}`;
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
  const folders = await getFolders();
  const collection = await getCollection("0");
  const customFields = await getCustomFields();
  const acquisitionFieldId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;
  const years = new Set(
    sortByAcquisition(collection.releases, acquisitionFieldId).map(
      getAcquisitionYear,
    ),
  );

  return [
    ...folders?.folders?.map((folder) => ({
      filter: "folder",
      value: folder.id.toString(),
    })),
    ...collection?.filters?.artists?.map((artist) => ({
      filter: "artist",
      value: slug(artist),
    })),
    ...collection?.filters?.styles.map((style) => ({
      filter: "style",
      value: slug(style),
    })),
    ...[...years].map((year) => ({ filter: "acquired", value: year })),
    ...[
      ...new Set(
        collection.releases
          .filter((release) => release.basic_information.year > 0)
          .map((release) => String(release.basic_information.year)),
      ),
    ].map((year) => ({ filter: "released", value: year })),
  ];
}

export default async function FilterPage(props: FilterPageProps) {
  const { value, filter } = await props.params;
  const collection = await getCollection(filter === "folder" ? value : "0");
  const folders = await getFolders();
  const folder =
    filter === "folder"
      ? folders.folders.find((item) => item.id.toString() === value)
      : undefined;
  const customFields = await getCustomFields();

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  // Filtered after sortByAcquisition, which puts the acquisition date in
  // date_added, so the year filter sees it.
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

  if (list.length === 0) {
    notFound();
  }

  return (
    <VinylList
      list={list}
      title={
        folder
          ? (FOLDER_NAMES[folder.name.toLowerCase()] ?? folder.name)
          : getFilterName(list[0], filter, value)
      }
      subtitle={`${list.length} ${list.length === 1 ? "disco" : "discos"}`}
      randomHref={folder ? `/random?folder=${folder.id}` : undefined}
      lists={
        getCustomFolders(folders.folders).length ? (
          <Filters folders={folders.folders} current={`/${filter}/${value}`} />
        ) : undefined
      }
    />
  );
}
