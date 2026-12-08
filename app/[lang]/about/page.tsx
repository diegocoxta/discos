import type { Metadata } from "next";

import Container from "@/components/Container";
import Footer from "@/components/Footer";
import Library from "@/components/Library";
import Intro from "@/components/Intro";
import PageHeader from "@/components/PageHeader";
import Stats from "@/components/Stats";

import {
  getCollection,
  getCustomFields,
  getFolders,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import {
  getCollectionGrowth,
  getCollectionStats,
  sortByAcquisition,
} from "@/lib/utils";

export const revalidate = 900;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.about,
    description: t.aboutDescription,
  };
}

export default async function AboutPage() {
  const [collection, wishlist, profile, customFields, folders, { t }] =
    await Promise.all([
      getCollection("0"),
      getWishlist(),
      getProfile(),
      getCustomFields(),
      getFolders(),
      getI18n(),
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
      <Library current="/about">
        <PageHeader title={t.about} />
        <Intro profile={profile} />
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
