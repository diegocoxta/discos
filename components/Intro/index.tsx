import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { FiltersButton } from "@/components/Filters";
import searchStyles from "@/components/SearchBox/styles.module.css";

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
      <div className={styles.content}>
        <h1 className={searchStyles.visuallyHidden}>
          {t.about(props.profile?.name)}
        </h1>
        {props.profile?.avatar_url && (
          <Image
            className={styles.avatar}
            src={props.profile.avatar_url}
            alt={props.profile.name ?? ""}
            width={128}
            height={128}
          />
        )}
        <p className={styles.text}>{getBio(props.profile, t.hello)}</p>
        <div className={styles.actions}>
          <FiltersButton />
          {props.profile?.uri && (
            <a
              className={styles.follow}
              href={props.profile.uri}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.follow}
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
      </div>
    </section>
  );
}
