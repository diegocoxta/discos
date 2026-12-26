import type { Metadata } from "next";

import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";

import { sortAlphabetically, sortByAcquisition } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return { title: t.collection };
}

export default async function CollectionPage() {
  const [collection, customFields, { t }] = await Promise.all([
    getCollection("0"),
    getCustomFields(),
    getI18n(),
  ]);

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const listItems = sortAlphabetically(
    sortByAcquisition(collection.releases, customFieldDateId),
  );

  return (
    <Container>
      <Library current="/collection">
        <VinylList
          list={listItems}
          customFields={customFields.fields}
          title={t.collection}
          subtitle={t.records(listItems.length)}
          updatedAt={collection.date}
          story="/images/story"
        />
      </Library>
    </Container>
  );
}
