import type { MetadataRoute } from "next";

import {
  getCollection,
  getCustomFields,
  getFolders,
  getWishlist,
} from "@/lib/discogs";
import {
  createVinylLink,
  createWishlistArtistLink,
  getArtists,
  getFilterPaths,
} from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) return [];

  const [folders, collection, customFields, wishlist] = await Promise.all([
    getFolders(),
    getCollection("0"),
    getCustomFields(),
    getWishlist(),
  ]);

  return [
    "/",
    "/recent",
    "/wishlist",
    "/about",
    ...getArtists(wishlist.wants).map((artist) =>
      createWishlistArtistLink(artist.name),
    ),
    ...getFilterPaths(
      folders.folders,
      collection.releases,
      customFields.fields,
    ),
    ...collection.releases.map(createVinylLink),
    ...wishlist.wants.map(createVinylLink),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
