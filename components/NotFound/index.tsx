import Link from "next/link";

import PageHeader from "@/components/PageHeader";

import { getI18n } from "@/lib/i18n/server";

import styles from "./styles.module.css";

export default async function NotFound() {
  const { t } = await getI18n();

  return (
    <>
      <PageHeader title={t.notFoundTitle} />
      <div className={styles.container}>
        <p className={styles.description}>{t.notFoundDescription}</p>
        <Link href="/collection" className={styles.link}>
          {t.notFoundLink}
        </Link>
      </div>
    </>
  );
}
