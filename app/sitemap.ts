import type { MetadataRoute } from "next";

import {
  getCollection,
  getCustomFields,
  getFolders,
  getWishlist,
} from "@/lib/discogs";
import { createVinylLink, getFilterPaths } from "@/lib/utils";

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) return [];

  const [folders, collection, customFields, wishlist] = await Promise.all([
    getFolders(),
    getCollection("0"),
    getCustomFields(),
    getWishlist(),
  ]);
  const acquisitionFieldId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  return [
    "/",
    "/recent",
    "/wishlist",
    "/about",
    ...getFilterPaths(folders.folders, collection.releases, acquisitionFieldId),
    ...collection.releases.map(createVinylLink),
    ...wishlist.wants.map(createVinylLink),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
