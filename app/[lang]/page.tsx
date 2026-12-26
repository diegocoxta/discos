import type { Metadata } from "next";
import Link from "next/link";
import { Rss } from "lucide-react";

import Container from "@/components/Container";
import Library from "@/components/Library";
import Intro from "@/components/Intro";
import PageHeader from "@/components/PageHeader";
import RandomPick from "@/components/RandomPick";
import RecordRow from "@/components/RecordRow";
import ShareLink from "@/components/ShareLink";
import Stats from "@/components/Stats";
import listStyles from "@/components/VinylList/styles.module.css";

import { getAbout } from "@/lib/about";
import { APP_NAME } from "@/lib/brand/app";
import {
  getCollection,
  getCustomFields,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { getStatusField, isInTransit, sortByAcquisition } from "@/lib/utils";

const ROW_LENGTH = 20;

export async function generateMetadata(): Promise<Metadata> {
  const [profile, { t }] = await Promise.all([getProfile(), getI18n()]);

  return {
    title: { absolute: `${t.about(profile?.name)} | ${APP_NAME}` },
    description: t.aboutDescription,
  };
}

export default async function RootPage() {
  const [about, collection, customFields, wishlist, profile, { t }] =
    await Promise.all([
      getAbout(),
      getCollection("0"),
      getCustomFields(),
      getWishlist(),
      getProfile(),
      getI18n(),
    ]);
  const acquisitionFieldId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;
  const statusField = getStatusField(customFields.fields);
  const title = t.about(profile?.name);

  return (
    <Container>
      <Library current="/">
        <PageHeader
          title={title}
          share={
            <ShareLink
              href="/images/story/about"
              title={t.share}
              label={`${t.share}: ${title}`}
            />
          }
        >
          <Link
            href="/feed"
            className={listStyles.tool}
            aria-label={t.feed}
            title={t.feed}
          >
            <Rss aria-hidden />
          </Link>
        </PageHeader>
        <Intro profile={profile} />
        <Stats {...about}>
          <RecordRow
            title={t.collection}
            href="/collection"
            records={sortByAcquisition(
              collection.releases,
              acquisitionFieldId,
            ).slice(0, ROW_LENGTH)}
            customFields={customFields.fields}
          />
          <RecordRow
            title={t.wishlist}
            href="/wishlist"
            records={wishlist.wants.slice(0, ROW_LENGTH)}
          />
          <RandomPick
            records={collection.releases.filter(
              (release) => !isInTransit(release, statusField),
            )}
            customFields={customFields.fields}
          />
        </Stats>
      </Library>
    </Container>
  );
}
