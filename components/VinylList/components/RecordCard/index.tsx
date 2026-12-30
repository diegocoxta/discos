import Image from "next/image";
import Link from "next/link";
import { HeadphoneOff, ChevronsUp, Truck } from "lucide-react";

import AudioFile from "@/components/AudioFile";
import BoxSet from "@/components/BoxSet";
import Cassette from "@/components/Cassette";
import { useI18n } from "@/components/I18n";
import Skeleton from "@/components/Skeleton";

import { Field, Instance, Want } from "@/lib/types";
import {
  cleanName,
  createVinylLink,
  getFileType,
  getMedia,
  getStatus,
  getStatusLabel,
  isPriority,
  IN_TRANSIT,
  NOT_PLAYED,
  slug,
} from "@/lib/utils";

import styles from "./styles.module.css";

const STATUS_ICONS: Record<string, React.ReactNode> = {
  [IN_TRANSIT]: <Truck aria-hidden />,
  [NOT_PLAYED]: <HeadphoneOff aria-hidden />,
};

interface RecordCardProps {
  record: Want | Instance;
  statusField?: Field;
  colorField?: Field;
  recordKey: string;
  letter?: string;
  isOpen: boolean;
  onToggle: (event: React.MouseEvent) => void;
  onSearchArtist: (artist: string) => void;
}

export default function RecordCard(props: RecordCardProps) {
  const { t } = useI18n();
  const { record } = props;
  const status =
    "instance_id" in record ? getStatus(record, props.statusField) : undefined;
  const color =
    "instance_id" in record
      ? record.notes?.find((note) => note.field_id === props.colorField?.id)
          ?.value
      : undefined;
  const artist = cleanName(record.basic_information.artists[0].name);
  const media = getMedia(record);

  return (
    <li className={styles.item} data-letter={props.letter}>
      <Link
        href={createVinylLink(record)}
        prefetch={false}
        className={`${styles.link} ${props.isOpen ? styles.selected : ""}`}
        onClick={props.onToggle}
        aria-expanded={props.isOpen}
        data-record={props.recordKey}
      >
        <span
          className={styles.cover}
          data-media={media}
          style={{ "--disc-color": color } as React.CSSProperties}
        >
          {media === "cassette" && (
            <span className={styles.media}>
              <Cassette
                height={100}
                color={color}
                accent="var(--accent-color)"
              />
            </span>
          )}
          {media === "file" && (
            <span className={styles.media}>
              <AudioFile height={100} type={getFileType(record)} />
            </span>
          )}
          {record.basic_information.cover_image &&
            (media === "box" ? (
              <BoxSet
                cover={record.basic_information.cover_image}
                alt={t.cover(record.basic_information.title)}
              />
            ) : (
              <Image
                src={record.basic_information.cover_image}
                alt={t.cover(record.basic_information.title)}
                width={300}
                height={300}
              />
            ))}
        </span>
        <span className={styles.heading}>
          <span className={styles.title}>{record.basic_information.title}</span>
          {isPriority(record) && (
            <span
              className={styles.status}
              role="img"
              aria-label={t.priority}
              title={t.priority}
            >
              <ChevronsUp aria-hidden />
            </span>
          )}
          {status && STATUS_ICONS[status] && (
            <span
              className={styles.status}
              role="img"
              aria-label={getStatusLabel(status, t)}
              title={getStatusLabel(status, t)}
            >
              {STATUS_ICONS[status]}
            </span>
          )}
        </span>
      </Link>
      <p className={styles.meta}>
        {"instance_id" in record ? (
          <Link
            href={`/collection/artist/${slug(artist)}`}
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
