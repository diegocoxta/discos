import { repository } from "@/package.json";

import { getProfile } from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";

import styles from "./styles.module.css";

const repositoryUrl = repository.url
  .replace(/^git\+/, "")
  .replace(/\.git$/, "");

export default async function Footer() {
  const [profile, { t }] = await Promise.all([getProfile(), getI18n()]);

  return (
    <div className={styles.container}>
      <p className={styles.text}>
        {profile?.name ? `${t.madeBy(profile.name)} ` : ""}
        {t.dataFrom}{" "}
        <a
          href={`https://www.discogs.com/user/${process.env.DISCOGS_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.account}
        </a>
        .
      </p>
      <p className={styles.text}>
        <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
          {t.source}
        </a>
      </p>
    </div>
  );
}
