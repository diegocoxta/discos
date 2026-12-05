import Header from "@/components/Header";

import { getCollection, getWishlist } from "@/lib/discogs";

export default async function SiteHeader() {
  const [collection, wishlist] = await Promise.all([
    getCollection("0"),
    getWishlist(),
  ]);

  return (
    <Header
      counter={{
        wishlist: wishlist.pagination.items,
        collection: collection.pagination.items,
      }}
    />
  );
}
