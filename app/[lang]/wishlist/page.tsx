import type { Metadata } from "next";

import Container from "@/components/Container";
import Library from "@/components/Library";
import VinylList from "@/components/VinylList";

import { getWishlist } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { sortAlphabetically } from "@/lib/utils";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.wishlist,
    description: t.wishlistDescription,
  };
}

export default async function WishlistPage() {
  const [wishlist, { t }] = await Promise.all([getWishlist(), getI18n()]);
  const list = sortAlphabetically(wishlist.wants);

  return (
    <Container>
      <Library current="/wishlist">
        <VinylList
          list={list}
          title={t.wishlist}
          subtitle={t.records(list.length)}
          updatedAt={wishlist.date}
          story="/images/story/wishlist"
        />
      </Library>
    </Container>
  );
}
