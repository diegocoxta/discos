import type { Metadata } from "next";

import Container from "@/components/Container";
import Footer from "@/components/Footer";
import Library from "@/components/Library";
import Intro from "@/components/Intro";
import PageHeader from "@/components/PageHeader";
import ShareLink from "@/components/ShareLink";
import Stats from "@/components/Stats";

import { getAbout } from "@/lib/about";
import { APP_NAME } from "@/lib/brand/app";
import { getProfile } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const [profile, { t }] = await Promise.all([getProfile(), getI18n()]);

  return {
    title: { absolute: `${t.about(profile?.name)} | ${APP_NAME}` },
    description: t.aboutDescription,
  };
}

export default async function RootPage() {
  const [about, profile, { t }] = await Promise.all([
    getAbout(),
    getProfile(),
    getI18n(),
  ]);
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
        />
        <Intro profile={profile} />
        <Stats {...about} />
        <Footer />
      </Library>
    </Container>
  );
}
