import Container from "@/components/Container";
import Library from "@/components/Library";
import PageHeader from "@/components/PageHeader";
import SearchBox from "@/components/SearchBox";

import { getCollection, getWishlist } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { isCollectionSlug } from "@/lib/utils";

export default async function FolderLayoutPage({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ slug: string[] }>;
}>) {
  const { slug } = await params;
  const isCollection = isCollectionSlug(slug);
  const [{ count, date }, { t }] = await Promise.all([
    isCollection
      ? getCollection("0").then((collection) => ({
          count: collection.releases.length,
          date: collection.date,
        }))
      : getWishlist().then((wishlist) => ({
          count: wishlist.wants.length,
          date: wishlist.date,
        })),
    getI18n(),
  ]);
  const title = isCollection ? t.collection : t.wishlist;

  return (
    <Container>
      <Library current={isCollection ? "/collection" : "/wishlist"}>
        <PageHeader
          as="p"
          title={title}
          subtitle={t.records(count)}
          updatedAt={date}
        >
          <SearchBox
            placeholder={t.searchIn(title)}
            pathname={isCollection ? "/collection" : "/wishlist"}
            navigate
          />
        </PageHeader>
        {children}
      </Library>
    </Container>
  );
}
