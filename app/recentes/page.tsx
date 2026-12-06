import type { Metadata } from "next";

import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";

import { getCollection, getCustomFields } from "@/lib/discogs";
import { sortByAcquisition } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Adicionados recentemente",
  description: "Os discos da coleção na ordem em que chegaram.",
};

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
    // "Este mês" and the other sections count from when the page is built
    // (again every 5 minutes, see revalidate).
    builtAt: Date.now(),
  };
}

export default async function RecentPage() {
  const { list, builtAt } = await getRecent();

  return (
    <Container>
      <Library current="/recentes">
        <VinylList
          list={list}
          title="Adicionados recentemente"
          subtitle={`${list.length} ${list.length === 1 ? "disco" : "discos"} na coleção`}
          groupedAt={builtAt}
        />
      </Library>
    </Container>
  );
}
