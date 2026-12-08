"use client";

import { useEffect, useState } from "react";

import { useI18n } from "@/components/I18n";

import styles from "./styles.module.css";

const RETRY_SECONDS = 60;

export default function Unavailable(props: { onRetry: () => void }) {
  const { t } = useI18n();
  const { onRetry } = props;
  const [seconds, setSeconds] = useState(RETRY_SECONDS);

  useEffect(() => {
    let remaining = RETRY_SECONDS;

    const timer = setInterval(() => {
      remaining -= 1;

      if (remaining <= 0) {
        remaining = RETRY_SECONDS;
        onRetry();
      }

      setSeconds(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [onRetry]);

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>{t.unavailableTitle}</h1>
      <p className={styles.description}>{t.unavailableDescription}</p>
      <button type="button" className={styles.retry} onClick={onRetry}>
        {t.retry}
      </button>
      <p className={styles.countdown} aria-live="off">
        {t.retryIn(seconds)}
      </p>
    </main>
  );
}
