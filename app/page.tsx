import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields } from "@/lib/discogs";

import { sortAlphabetically, sortByAcquisition } from "@/lib/utils";

export const revalidate = 300;

export default async function RootPage() {
  const collection = await getCollection("0");
  const customFields = await getCustomFields();

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const listItems = sortAlphabetically(
    sortByAcquisition(collection.releases, customFieldDateId),
  );

  return (
    <Container>
      <Library current="/">
        <VinylList
          list={listItems}
          title="Coleção"
          subtitle={`${listItems.length} ${listItems.length === 1 ? "disco" : "discos"} na coleção`}
        />
      </Library>
    </Container>
  );
}
