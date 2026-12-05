import type { Metadata } from "next";

import Container from "@/components/Container";
import SiteHeader from "@/components/SiteHeader";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";
import Footer from "@/components/Footer";

import { getWishlist } from "@/lib/discogs";
import { sortAlphabetically } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Lista de desejos",
  description: "Os discos que ainda estou procurando.",
};

export default async function WishlistPage() {
  const wishlist = await getWishlist();
  const list = sortAlphabetically(wishlist.wants);

  return (
    <Container>
      <SiteHeader />
      <Library>
        <VinylList
          list={list}
          title="Lista de desejos"
          subtitle={`${list.length} ${list.length === 1 ? "disco que ainda não está" : "discos que ainda não estão"} na estante`}
          randomHref="/wishlist/random"
        />
      </Library>
      <Footer />
    </Container>
  );
}
