import Image from "next/image";
import Link from "next/link";
import { Disc3, Gift } from "lucide-react";

import { getI18n } from "@/lib/i18n/server";
import { Instance, Want } from "@/lib/types";
import { cleanName, createVinylLink } from "@/lib/utils";

import styles from "./styles.module.css";

interface FeedProps {
  records: (Want | Instance)[];
}

export default async function Feed(props: FeedProps) {
  const { t, intl } = await getI18n();

  return (
    <ol className={styles.list}>
      {props.records.map((record) => {
        const { title, artists, cover_image } = record.basic_information;
        const isCollection = "instance_id" in record;
        const Icon = isCollection ? Disc3 : Gift;

        return (
          <li key={isCollection ? `c${record.instance_id}` : `w${record.id}`}>
            <Link
              href={createVinylLink(record)}
              prefetch={false}
              className={styles.item}
            >
              <Icon className={styles.icon} aria-hidden />
              <span className={styles.cover}>
                {cover_image && (
                  <Image src={cover_image} alt="" width={300} height={300} />
                )}
              </span>
              <span className={styles.text}>
                <span className={styles.action}>
                  {isCollection ? t.addedToCollection : t.addedToWishlist}
                </span>
                <span className={styles.title}>{title}</span>
                <span className={styles.artist}>
                  {cleanName(artists[0].name)}
                </span>
              </span>
              <time className={styles.date} dateTime={record.date_added}>
                {new Date(record.date_added).toLocaleDateString(intl, {
                  timeZone: "UTC",
                  dateStyle: "short",
                })}
              </time>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
