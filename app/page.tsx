import Container from "@/components/Container";
import SiteHeader from "@/components/SiteHeader";
import Library from "@/components/Library";
import Filters from "@/components/Filters";
import VinylList from "@/components/VinylList";
import Footer from "@/components/Footer";

import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";

import { sortAlphabetically, sortByAcquisition } from "@/lib/utils";

export const revalidate = 300;

export default async function RootPage() {
  const collection = await getCollection("0");
  const folders = await getFolders();
  const customFields = await getCustomFields();

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const listItems = sortAlphabetically(
    sortByAcquisition(collection.releases, customFieldDateId),
  );

  return (
    <Container>
      <SiteHeader />
      <Library folders={folders.folders} current="/">
        <VinylList
          list={listItems}
          title="Coleção"
          subtitle={`${listItems.length} ${listItems.length === 1 ? "disco" : "discos"} na estante`}
          lists={<Filters folders={folders.folders} current="/" />}
        />
      </Library>
      <Footer />
    </Container>
  );
}
