"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useI18n } from "@/components/I18n";

import { refresh } from "@/lib/actions";

import styles from "./styles.module.css";

export default function RefreshForm() {
  const { t } = useI18n();
  const router = useRouter();
  const [status, action, pending] = useActionState(refresh, "idle");
  const messages = {
    wrong: t.refreshWrong,
    failed: t.refreshFailed,
    started: t.refreshStarted,
    blocked: t.refreshBlocked,
  };

  useEffect(() => {
    if (status !== "started") {
      return;
    }

    const timeout = setTimeout(() => router.push("/"), 3000);

    return () => clearTimeout(timeout);
  }, [status, router]);

  return (
    <main className={styles.container}>
      <form className={styles.form} action={action}>
        <input
          className={styles.field}
          type="password"
          name="password"
          aria-label={t.refreshPassword}
          placeholder={t.refreshPassword}
          autoComplete="off"
          required
        />
        <button className={styles.submit} type="submit" disabled={pending}>
          {t.refreshSubmit}
        </button>
        {status !== "idle" && (
          <p className={styles.message} role="status">
            {messages[status]}
          </p>
        )}
      </form>
    </main>
  );
}
