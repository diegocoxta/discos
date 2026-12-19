import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";
import Welcome from "@/components/Welcome";

import { getCollection, getCustomFields, getProfile } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";

import { sortAlphabetically, sortByAcquisition } from "@/lib/utils";

export const revalidate = 1800;

export default async function RootPage() {
  const [collection, customFields, profile, { t }] = await Promise.all([
    getCollection("0"),
    getCustomFields(),
    getProfile(),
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
      <Library current="/">
        <VinylList
          list={listItems}
          customFields={customFields.fields}
          title={t.collection}
          subtitle={t.records(listItems.length)}
          updatedAt={collection.date}
          story="/images/story"
          banner={<Welcome profile={profile} />}
        />
      </Library>
    </Container>
  );
}
