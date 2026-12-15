"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";

import { useI18n } from "@/components/I18n";
import { savePreference } from "@/components/WindowControls";

import { Profile } from "@/lib/types";
import { getBio, getHomePage } from "@/lib/utils";

import styles from "./styles.module.css";

function close() {
  document.documentElement.dataset.welcome = "hidden";
  savePreference("welcome", String(process.env.BUILD_ID));
}

export default function Welcome(props: { profile?: Profile | null }) {
  const { t } = useI18n();
  const homePage = getHomePage(props.profile?.home_page);

  return (
    <aside className={styles.container} aria-label={t.welcome}>
      {props.profile?.avatar_url && (
        <Image
          className={styles.avatar}
          src={props.profile.avatar_url}
          alt={props.profile.name ?? ""}
          width={96}
          height={96}
        />
      )}
      <div className={styles.body}>
        <h2 className={styles.title}>{t.about}</h2>
        <p className={styles.text}>{getBio(props.profile, t.hello)}</p>
        <div className={styles.links}>
          <Link href="/about" className={styles.more}>
            {t.moreInfo}
            <ArrowRight aria-hidden />
          </Link>
          {homePage && (
            <a
              href={homePage.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.more}
            >
              {homePage.label}
              <ArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </div>
      <button
        type="button"
        className={styles.close}
        onClick={close}
        aria-label={t.welcomeClose}
      >
        <X aria-hidden />
      </button>
    </aside>
  );
}
