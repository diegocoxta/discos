"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

import { useI18n } from "@/components/I18n";
import { savePreference } from "@/components/WindowControls";

import { Profile } from "@/lib/types";
import { getBio } from "@/lib/utils";

import styles from "./styles.module.css";

// Closing is kept like the theme: data-welcome on <html>, set again before
// the first paint by app/[lang]/layout.tsx, so the banner never flashes back.
function close() {
  document.documentElement.dataset.welcome = "hidden";
  savePreference("welcome", "hidden");
}

// Above the collection on the home page, telling visitors whose records
// these are, until they close it.
export default function Welcome(props: { profile?: Profile | null }) {
  const { t } = useI18n();

  return (
    <aside className={styles.container} aria-label={t.welcome.label}>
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
        <h2 className={styles.title}>{t.welcome.title}</h2>
        <p className={styles.text}>{getBio(props.profile, t.about.hello)}</p>
        <Link href="/sobre" className={styles.more}>
          {t.welcome.more}
          <ArrowRight aria-hidden />
        </Link>
      </div>
      <button
        type="button"
        className={styles.close}
        onClick={close}
        aria-label={t.welcome.close}
      >
        <X aria-hidden />
      </button>
    </aside>
  );
}
