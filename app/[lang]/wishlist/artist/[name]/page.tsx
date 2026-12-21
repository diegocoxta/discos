import type { Metadata } from "next";
import { notFound } from "next/navigation";

import VinylList from "@/components/VinylList";

import { getWishlist } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { cleanName, getArtists, slug, sortAlphabetically } from "@/lib/utils";

interface WishlistArtistPageProps {
  params: Promise<{ name: string }>;
}

export async function generateStaticParams() {
  const wishlist = await getWishlist();

  return getArtists(wishlist.wants).map((artist) => ({
    name: slug(artist.name),
  }));
}

async function getArtistList(value: string) {
  const wishlist = await getWishlist();
  const list = wishlist.wants.filter((want) =>
    want.basic_information.artists.some(
      (artist) => slug(cleanName(artist.name)) === value,
    ),
  );
  const title = getArtists(list).find(
    (artist) => slug(artist.name) === value,
  )?.name;

  return title
    ? { title, list: sortAlphabetically(list), date: wishlist.date }
    : null;
}

export async function generateMetadata(
  props: WishlistArtistPageProps,
): Promise<Metadata> {
  const { name } = await props.params;
  const artist = await getArtistList(name);

  return artist ? { title: artist.title } : {};
}

export default async function WishlistArtistPage(
  props: WishlistArtistPageProps,
) {
  const { name } = await props.params;
  const [artist, { t }] = await Promise.all([getArtistList(name), getI18n()]);

  if (!artist) {
    notFound();
  }

  return (
    <VinylList
      list={artist.list}
      title={artist.title}
      subtitle={t.records(artist.list.length)}
      updatedAt={artist.date}
    />
  );
}
