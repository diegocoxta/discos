import Image from "next/image";
import Link from "next/link";

import { useI18n } from "@/components/I18n";
import Skeleton from "@/components/Skeleton";

import { Instance, Want } from "@/lib/types";
import { cleanName, createVinylLink, slug } from "@/lib/utils";

import styles from "./styles.module.css";

interface RecordCardProps {
  record: Want | Instance;
  recordKey: string;
  isOpen: boolean;
  onToggle: (event: React.MouseEvent) => void;
  onSearchArtist: (artist: string) => void;
}

export default function RecordCard(props: RecordCardProps) {
  const { t } = useI18n();
  const { record } = props;
  const artist = cleanName(record.basic_information.artists[0].name);

  return (
    <li className={styles.item}>
      <Link
        href={createVinylLink(record)}
        prefetch={false}
        className={`${styles.link} ${props.isOpen ? styles.selected : ""}`}
        onClick={props.onToggle}
        aria-expanded={props.isOpen}
        data-record={props.recordKey}
      >
        <span className={styles.cover}>
          {record.basic_information.cover_image && (
            <Image
              src={record.basic_information.cover_image}
              alt={t.cover(record.basic_information.title)}
              width={300}
              height={300}
              sizes="(width < 768px) 50vw, 220px"
            />
          )}
        </span>
        <span className={styles.title}>{record.basic_information.title}</span>
      </Link>
      <p className={styles.meta}>
        {"instance_id" in record ? (
          <Link
            href={`/artist/${slug(artist)}`}
            className={styles.artist}
            title={t.artistRecords(artist)}
          >
            {artist}
          </Link>
        ) : (
          <button
            type="button"
            className={styles.artist}
            onClick={() => props.onSearchArtist(artist)}
            title={t.searchArtist(artist)}
          >
            {artist}
          </button>
        )}
      </p>
      {record.basic_information.year > 0 && (
        <span className={styles.year}>{record.basic_information.year}</span>
      )}
    </li>
  );
}

export function RecordCardSkeleton() {
  return (
    <li className={styles.item}>
      <Skeleton className={styles.coverSkeleton} />
      <Skeleton className={styles.textSkeleton} />
      <Skeleton className={`${styles.textSkeleton} ${styles.short}`} />
    </li>
  );
}
