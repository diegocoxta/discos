"use client";

import { useI18n } from "@/components/I18n";

import styles from "./styles.module.css";

export default function Unavailable(props: { onRetry: () => void }) {
  const { t } = useI18n();

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>{t.unavailableTitle}</h1>
      <p className={styles.description}>{t.unavailableDescription}</p>
      <button type="button" className={styles.retry} onClick={props.onRetry}>
        {t.retry}
      </button>
    </main>
  );
}
