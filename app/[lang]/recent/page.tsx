import type { Metadata } from "next";

import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { sortByAcquisition } from "@/lib/utils";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.recent,
    description: t.recentDescription,
  };
}

async function getRecent() {
  const [collection, customFields] = await Promise.all([
    getCollection("0"),
    getCustomFields(),
  ]);
  const acquisitionFieldId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  return {
    list: sortByAcquisition(collection.releases, acquisitionFieldId),
    customFields: customFields.fields,
    date: collection.date,
    builtAt: Date.now(),
  };
}

export default async function RecentPage() {
  const [{ list, customFields, date, builtAt }, { t }] = await Promise.all([
    getRecent(),
    getI18n(),
  ]);

  return (
    <Container>
      <Library current="/recent">
        <VinylList
          list={list}
          customFields={customFields}
          title={t.recent}
          subtitle={t.records(list.length)}
          updatedAt={date}
          story="/images/story/recent"
          groupedAt={builtAt}
        />
      </Library>
    </Container>
  );
}
