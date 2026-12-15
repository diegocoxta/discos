import type { Metadata } from "next";

import Container from "@/components/Container";
import Footer from "@/components/Footer";
import Library from "@/components/Library";
import Intro from "@/components/Intro";
import PageHeader from "@/components/PageHeader";
import ShareLink from "@/components/ShareLink";
import Stats from "@/components/Stats";

import { getAbout } from "@/lib/about";
import { getProfile } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.about,
    description: t.aboutDescription,
  };
}

export default async function AboutPage() {
  const [about, profile, { locale, t }] = await Promise.all([
    getAbout(),
    getProfile(),
    getI18n(),
  ]);

  return (
    <Container>
      <Library current="/about">
        <PageHeader
          title={t.about}
          share={
            <ShareLink
              href={`/${locale}/images/story/about`}
              title={t.share}
              label={`${t.share}: ${t.about}`}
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
