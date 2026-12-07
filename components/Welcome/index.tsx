"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

import { savePreference } from "@/components/WindowControls";

import { Profile } from "@/lib/types";
import { describeCollection } from "@/lib/utils";

import styles from "./styles.module.css";

// Closing is kept like the theme: data-welcome on <html>, set again before
// the first paint by app/layout.tsx, so the banner never flashes back.
function close() {
  document.documentElement.dataset.welcome = "hidden";
  savePreference("welcome", "hidden");
}

// Above the collection on the home page, telling visitors whose records
// these are, until they close it.
export default function Welcome(props: { profile?: Profile | null }) {
  return (
    <aside className={styles.container} aria-label="Boas-vindas">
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
        <h2 className={styles.title}>Boas-vindas à minha coleção</h2>
        <p className={styles.text}>{describeCollection(props.profile)}</p>
        <Link href="/sobre" className={styles.more}>
          Sobre a coleção
          <ArrowRight aria-hidden />
        </Link>
      </div>
      <button
        type="button"
        className={styles.close}
        onClick={close}
        aria-label="Fechar boas-vindas"
      >
        <X aria-hidden />
      </button>
    </aside>
  );
}
