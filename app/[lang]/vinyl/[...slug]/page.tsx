import type { Metadata } from "next";
import { notFound } from "next/navigation";

import RecordPage from "@/components/RecordPage";

import { APP_NAME } from "@/lib/brand/app";
import { findRecord, getCollection, getWishlist } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { LOCALES } from "@/lib/i18n/config";
import { cleanName, createVinylLink, isCollectionSlug } from "@/lib/utils";

export const dynamicParams = false;

export async function generateStaticParams() {
  const [collection, wishlist] = await Promise.all([
    getCollection("0"),
    getWishlist(),
  ]);
  const slugs = [...collection.releases, ...wishlist.wants].map((record) =>
    createVinylLink(record).split("/").slice(2),
  );

  return LOCALES.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

interface VinylPageProps {
  params: {
    slug: string[];
  };
}

function getIds(slug: string[]) {
  const [id, instanceid] = slug;
  return [id, isCollectionSlug(slug) ? instanceid : undefined] as const;
}

export async function generateMetadata(
  props: VinylPageProps,
): Promise<Metadata> {
  const { slug } = await props.params;
  const [found, { t, intl }] = await Promise.all([
    findRecord(...getIds(slug)),
    getI18n(),
  ]);

  if (!found) return {};

  const record = found.record.basic_information;
  const title = `${record.title} — ${cleanName(record.artists[0].name)}`;

  return {
    title,
    openGraph: {
      title,
      siteName: APP_NAME,
      type: "website",
      locale: intl.replace("-", "_"),
      description: t.appDescription,
    },
  };
}

export default async function VinylPage(props: VinylPageProps) {
  const { slug } = await props.params;
  const found = await findRecord(...getIds(slug));

  if (!found) {
    notFound();
  }

  return <RecordPage record={found.record} customFields={found.customFields} />;
}
