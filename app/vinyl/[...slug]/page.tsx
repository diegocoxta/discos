import { notFound } from "next/navigation";

import VinylDetails from "@/components/VinylDetails";

import { getRecordDetails } from "@/lib/discogs";

export const revalidate = 300;
export const dynamicParams = true;

interface VinylPageProps {
  params: {
    slug: string[];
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
