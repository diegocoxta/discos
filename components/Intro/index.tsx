import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { getI18n } from "@/lib/i18n/server";
import { Profile } from "@/lib/types";
import { getBio, getHomePage } from "@/lib/utils";

import styles from "./styles.module.css";

interface IntroProps {
  profile?: Profile | null;
}

export default async function Intro(props: IntroProps) {
  const { t } = await getI18n();
  const homePage = getHomePage(props.profile?.home_page);

  return (
    <section className={styles.container}>
      {props.profile?.avatar_url && (
        <Image
          className={styles.avatar}
          src={props.profile.avatar_url}
          alt={props.profile.name ?? ""}
          width={128}
          height={128}
        />
      )}
      <div className={styles.body}>
        <h1 className={styles.title}>{t.pages.about.title}</h1>
        <p className={styles.text}>{getBio(props.profile, t.about.hello)}</p>
      </div>
      <div className={styles.actions}>
        {props.profile?.uri && (
          <a
            className={styles.follow}
            href={props.profile.uri}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.about.follow}
            <ArrowUpRight aria-hidden />
          </a>
        )}
        {homePage && (
          <a
            className={styles.homePage}
            href={homePage.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {homePage.label}
            <ArrowUpRight aria-hidden />
          </a>
        )}
      </div>
    </section>
  );
}
