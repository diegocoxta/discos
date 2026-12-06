import type { Metadata } from "next";

import Container from "@/components/Container";
import Library from "@/components/Library";
import WorldMap from "@/components/WorldMap";

import { getFolders } from "@/lib/discogs";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Mapa",
  description: "De onde vêm os discos da coleção.",
};

export default async function MapPage() {
  const folders = await getFolders();

  return (
    <Container>
      <Library current="/mapa">
        <WorldMap folders={folders.folders} />
      </Library>
    </Container>
  );
}
