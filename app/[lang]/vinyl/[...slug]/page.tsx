import type { Metadata } from "next";
import { notFound } from "next/navigation";

import VinylDetails from "@/components/VinylDetails";

import { APP_DESCRIPTION, APP_NAME } from "@/lib/brand/app";
import { getRecordDetails } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { cleanName } from "@/lib/utils";

export const revalidate = 900;
export const dynamicParams = true;

interface VinylPageProps {
  params: {
    slug: string[];
  };
}

export async function generateMetadata(
  props: VinylPageProps,
): Promise<Metadata> {
  const { slug } = await props.params;
  const [id, instanceid] = slug;
  const [details, { locale, intl }] = await Promise.all([
    getRecordDetails(id, slug.length > 2 ? instanceid : undefined),
    getI18n(),
  ]);

  if (!details) return {};

  const title = `${details.release.title} — ${cleanName(details.release.artists[0].name)}`;

  return {
    title,
    openGraph: {
      title,
      siteName: APP_NAME,
      type: "website",
      locale: intl.replace("-", "_"),
      description: APP_DESCRIPTION,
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
  const [id, instanceid] = slug;
  const isCollection = slug.length > 2;

  const details = await getRecordDetails(
    id,
    isCollection ? instanceid : undefined,
  );

  if (!details) {
    notFound();
  }

  return <VinylDetails {...details} showStores={!isCollection} />;
}
