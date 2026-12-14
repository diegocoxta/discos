import type { Metadata } from "next";
import { notFound } from "next/navigation";

import VinylDetails from "@/components/VinylDetails";

import { APP_NAME } from "@/lib/brand/app";
import { findRecord, getTracklist } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { cleanName, isCollectionSlug } from "@/lib/utils";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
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
  const [found, { locale, t, intl }] = await Promise.all([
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
      images: [
        {
          url: `/${locale}/images/share/vinyl/${slug.map(encodeURIComponent).join("/")}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default async function VinylPage(props: VinylPageProps) {
  const { slug } = await props.params;
  const ids = getIds(slug);
  const found = await findRecord(...ids);

  if (!found) {
    notFound();
  }

  const tracklist = await getTracklist(...ids).catch(() => null);

  return (
    <VinylDetails
      record={found.record}
      customFields={found.customFields}
      tracklist={tracklist}
      as="h1"
    />
  );
}
