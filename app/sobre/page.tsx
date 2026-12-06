import type { Metadata } from "next";

import Container from "@/components/Container";
import Footer from "@/components/Footer";
import Library from "@/components/Library";
import Intro from "@/components/Intro";
import Stats from "@/components/Stats";

import {
  getCollection,
  getCustomFields,
  getFolders,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
import {
  getCollectionGrowth,
  getCollectionStats,
  sortByAcquisition,
} from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sobre a coleção",
  description:
    "Números e curiosidades da minha coleção de discos: artistas, estilos, décadas e países.",
};

export default async function AboutPage() {
  const [collection, wishlist, profile, customFields, folders] =
    await Promise.all([
      getCollection("0"),
      getWishlist(),
      getProfile(),
      getCustomFields(),
      getFolders(),
    ]);
  const stats = getCollectionStats(collection.releases);

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const acquired = sortByAcquisition(collection.releases, customFieldDateId);
  const oldest = acquired.at(-1);
  const since = oldest && new Date(oldest.date_added).getUTCFullYear();

  return (
    <Container>
      <Library current="/sobre">
        <Intro
          profile={profile}
          total={collection.pagination.items}
          since={since}
        />
        <Stats
          {...stats}
          since={since}
          wishlistCount={wishlist.pagination.items}
          growth={getCollectionGrowth(acquired)}
          folders={folders.folders}
        />
        <Footer />
      </Library>
    </Container>
  );
}
