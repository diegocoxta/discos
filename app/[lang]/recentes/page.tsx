import type { Metadata } from "next";

import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { sortByAcquisition } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.pages.recent.title,
    description: t.pages.recent.description,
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
    // "This month" and the other sections count from when the page is built
    // (again every 5 minutes, see revalidate).
    builtAt: Date.now(),
  };
}

export default async function RecentPage() {
  const [{ list, builtAt }, { t }] = await Promise.all([
    getRecent(),
    getI18n(),
  ]);

  return (
    <Container>
      <Library current="/recentes">
        <VinylList
          list={list}
          title={t.pages.recent.title}
          subtitle={t.pages.collection.subtitle(list.length)}
          groupedAt={builtAt}
        />
      </Library>
    </Container>
  );
}
