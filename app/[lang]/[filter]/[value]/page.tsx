import type { Metadata } from "next";
import { notFound } from "next/navigation";

import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import { FILTERS, getFilteredList } from "@/lib/filters";
import { getI18n } from "@/lib/i18n/server";
import { getFilterPaths, sortAlphabetically } from "@/lib/utils";

export const revalidate = 900;
export const dynamicParams = true;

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

export async function generateMetadata(
  props: FilterPageProps,
): Promise<Metadata> {
  const { value, filter } = await props.params;
  if (!FILTERS.includes(filter)) return {};

  const { t, intl } = await getI18n();
  const filtered = await getFilteredList(filter, value, t, intl);

  return filtered ? { title: filtered.title } : {};
}

export default async function FilterPage(props: FilterPageProps) {
  const { value, filter } = await props.params;
  if (!FILTERS.includes(filter)) notFound();

  const { t, intl } = await getI18n();
  const filtered = await getFilteredList(filter, value, t, intl);

  if (!filtered) {
    notFound();
  }

  return (
    <VinylList
      list={sortAlphabetically(filtered.list)}
      customFields={filtered.customFields}
      title={filtered.title}
      subtitle={filtered.subtitle}
      story={`/images/story/${filter}/${value}`}
    />
  );
}
