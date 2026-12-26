import type { Metadata } from "next";

import Container from "@/components/Container";
import Feed from "@/components/Feed";
import Library from "@/components/Library";
import PageHeader from "@/components/PageHeader";

import { getCollection, getWishlist } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";

const FEED_LENGTH = 50;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.feed,
    description: t.feedDescription,
  };
}

export default async function FeedPage() {
  const [collection, wishlist, { t }] = await Promise.all([
    getCollection("0"),
    getWishlist(),
    getI18n(),
  ]);
  const records = [...collection.releases, ...wishlist.wants]
    .toSorted((a, b) => Date.parse(b.date_added) - Date.parse(a.date_added))
    .slice(0, FEED_LENGTH);

  return (
    <Container>
      <Library current="/feed">
        <PageHeader
          title={t.feed}
          subtitle={t.records(records.length)}
          updatedAt={collection.date}
        />
        <Feed records={records} />
      </Library>
    </Container>
  );
}
