import type { Metadata } from "next";

import Container from "@/components/Container";
import SiteHeader from "@/components/SiteHeader";
import Library from "@/components/Library";
import Intro from "@/components/Intro";
import Stats from "@/components/Stats";
import Footer from "@/components/Footer";

import {
  getCollection,
  getCustomFields,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
import { getCollectionStats, sortByAcquisition } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sobre a coleção",
  description:
    "Números e curiosidades da minha coleção de discos: artistas, estilos e décadas favoritas.",
};

export default async function AboutPage() {
  const [collection, wishlist, profile, customFields] = await Promise.all([
    getCollection("0"),
    getWishlist(),
    getProfile(),
    getCustomFields(),
  ]);
  const stats = getCollectionStats(collection.releases);

  const customFieldDateId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  const oldest = sortByAcquisition(collection.releases, customFieldDateId).at(
    -1,
  );
  const since = oldest && new Date(oldest.date_added).getUTCFullYear();

  return (
    <Container>
      <SiteHeader />
      <Library>
        <Intro
          profile={profile}
          total={collection.pagination.items}
          since={since}
        />
        <Stats
          {...stats}
          since={since}
          wishlistCount={wishlist.pagination.items}
        />
      </Library>
      <Footer />
    </Container>
  );
}
