"use client";

import Link from "next/link";
import {
  ChevronDown,
  ExternalLink,
  Library,
  Play,
  ChevronsUp,
  X,
} from "lucide-react";

import { useI18n } from "@/components/I18n";
import Skeleton from "@/components/Skeleton";
import Sleeve from "@/components/Sleeve";

import {
  BasicInformation,
  Field,
  Instance,
  Tracklist,
  Want,
} from "@/lib/types";
import {
  cleanName,
  createVinylLink,
  formatDate,
  getAddedDate,
  getFileType,
  getFormats,
  getMedia,
  getNoteLink,
  getVisibleFields,
  isPriority,
  mergeNoteData,
  slug,
} from "@/lib/utils";

import styles from "./styles.module.css";

interface VinylDetailsProps {
  record: Want | Instance;
  customFields?: Field[];
  tracklist?: Tracklist[] | null;
  notch?: string;
  as?: "h1" | "h2" | "h3";
  preview?: boolean;
  plain?: boolean;
  onClose?: () => void;
}

const STREAMING_FIELD = "Streaming URL";

const STREAMING_SERVICES: Record<string, string> = {
  "music.apple.com": "Apple Music",
  "open.spotify.com": "Spotify",
  "music.youtube.com": "YouTube Music",
  "tidal.com": "Tidal",
  "www.deezer.com": "Deezer",
};

function getStoreLinks(release: BasicInformation) {
  const term = `${cleanName(release.artists[0].name)} ${release.title}`;
  const termSlug = slug(term);

  const amazonQuery = new URLSearchParams({
    k: term,
    rh: "p_n_binding_browse-bin:19416266011",
  });

  const amazonUsQuery = new URLSearchParams({
    k: `${term} vinyl`,
    i: "popular",
  });

  const googleQuery = new URLSearchParams({ q: `${term} vinil` });

  const discogsHref = release.master_id
    ? `https://www.discogs.com/sell/list?${new URLSearchParams({
        master_id: String(release.master_id),
        format: "Vinyl",
      })}`
    : `https://www.discogs.com/sell/release/${release.id}`;

  return [
    {
      name: "Discogs Marketplace",
      href: discogsHref,
    },
    {
      name: "Google",
      href: `https://www.google.com/search?${googleQuery}`,
    },
    {
      name: "Mercado Livre BR",
      href: `https://lista.mercadolivre.com.br/musica-filmes-seriados/musica/vinil/${termSlug}_NoIndex_True`,
    },
    {
      name: "Mercado Libre AR",
      href: `https://listado.mercadolibre.com.ar/musica-peliculas-series/musica/vinilo/${termSlug}_NoIndex_True`,
    },
    {
      name: "Amazon BR",
      href: `https://www.amazon.com.br/s?${amazonQuery}`,
    },
    {
      name: "Amazon US",
      href: `https://www.amazon.com/s?${amazonUsQuery}`,
    },
  ];
}

function groupBySide(tracklist: Tracklist[]) {
  const sides: { side: string; tracks: Tracklist[] }[] = [];

  tracklist
    .filter((track) => track.type_ !== "heading")
    .forEach((track) => {
      const side = track.position.match(/^([A-Z])/)?.[1] ?? "";
      const last = sides.at(-1);

      if (last && last.side === side) {
        last.tracks.push(track);
      } else {
        sides.push({ side, tracks: [track] });
      }
    });

  return sides;
}

function TracklistSkeleton() {
  return (
    <div className={styles.tracklist}>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={styles.track}>
          <Skeleton className={styles.trackSkeleton} />
        </div>
      ))}
    </div>
  );
}

export default function VinylDetails(props: VinylDetailsProps) {
  const { t, intl } = useI18n();
  const { record } = props;
  const isCollection = "instance_id" in record;
  const notes = isCollection
    ? mergeNoteData(record.notes, props.customFields)
    : undefined;
  const shelf = "instance_id" in record ? record.shelf : undefined;
  const shelfTitle =
    shelf &&
    [
      shelf.name,
      t.shelfPosition(shelf.position, shelf.letter, shelf.letterPosition),
    ]
      .filter(Boolean)
      .join(" — ");
  const priority = isPriority(record);
  const color = notes?.find((note) => note.name === "Media Color")?.value;
  const fields = getVisibleFields(notes, t, intl);
  const streamingUrl = isCollection
    ? notes?.find((note) => note.name === STREAMING_FIELD)?.value?.trim()
    : getNoteLink(record.notes, "streamingUrl");
  const purchaseUrl = isCollection
    ? undefined
    : getNoteLink(record.notes, "purchaseLink");
  const streamingService =
    streamingUrl && URL.canParse(streamingUrl)
      ? (STREAMING_SERVICES[new URL(streamingUrl).hostname] ?? t.streaming)
      : undefined;

  const release = record.basic_information;
  const artist = cleanName(release.artists[0].name);
  const Title = props.as ?? "h2";
  const meta = [
    release.styles?.join(", "),
    release.year || undefined,
    getFormats(record).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
  const sides = groupBySide(props.tracklist ?? []);
  const added = getAddedDate(record, props.customFields);

  return (
    <article
      className={`${styles.container} ${props.plain ? styles.plain : ""}`}
      style={
        color
          ? ({
              "--panel-color": `color-mix(in srgb, ${color} 45%, #111)`,
              "--panel-accent": `color-mix(in srgb, ${color} 55%, #fff)`,
            } as React.CSSProperties)
          : undefined
      }
    >
      {props.notch && (
        <span
          className={styles.notch}
          style={{ left: props.notch }}
          aria-hidden
        />
      )}
      <div
        className={`${styles.content} ${props.preview ? styles.preview : ""}`}
      >
        {(shelf || priority || props.onClose) && (
          <div className={styles.corner}>
            {priority && (
              <span
                className={`${styles.shelf} ${styles.priority}`}
                role="img"
                aria-label={t.priority}
                title={t.priority}
              >
                <ChevronsUp aria-hidden />
              </span>
            )}
            {shelf && (
              <span
                className={styles.shelf}
                role="img"
                aria-label={shelfTitle}
                title={shelfTitle}
              >
                <Library aria-hidden />
                {shelf.name}-{shelf.position}
                {shelf.letter}
                {shelf.letterPosition}
              </span>
            )}
            {props.onClose && (
              <button
                type="button"
                className={styles.cornerButton}
                aria-label={t.close}
                onClick={props.onClose}
              >
                <X aria-hidden />
              </button>
            )}
          </div>
        )}
        <div className={styles.cover}>
          <Sleeve
            size={200}
            cover={release.cover_image}
            color={color}
            media={getMedia(record)}
            fileType={getFileType(record)}
          />
        </div>

        <div className={styles.details}>
          <div className={styles.top}>
            <div>
              <Title className={styles.title}>{release.title}</Title>
              <p className={styles.artist}>{artist}</p>
              {meta && <p className={styles.meta}>{meta}</p>}
              {!Number.isNaN(Date.parse(added)) && (
                <p className={styles.added}>
                  {t.added(formatDate(added, intl))}
                </p>
              )}
            </div>

            <div className={styles.actions}>
              {streamingService && (
                <a
                  href={streamingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t.listenOn(streamingService)}
                  className={styles.primary}
                >
                  <Play size={12} fill="currentColor" aria-hidden />
                  {t.listen}
                </a>
              )}
              {props.preview ? (
                <Link
                  href={createVinylLink(record)}
                  prefetch={false}
                  className={styles.secondary}
                >
                  {t.viewInCollection}
                </Link>
              ) : (
                <a
                  href={`https://www.discogs.com/release/${release.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondary}
                >
                  {t.viewOnDiscogs}
                </a>
              )}
              {purchaseUrl && (
                <a
                  href={purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primary}
                >
                  {t.buy}
                </a>
              )}
              {!isCollection && !purchaseUrl && (
                <details className={styles.buy}>
                  <summary className={styles.primary}>
                    {t.search}
                    <ChevronDown size={12} aria-hidden />
                  </summary>
                  <ul className={styles.menu}>
                    {getStoreLinks(release).map((store) => (
                      <li key={store.name}>
                        <a
                          href={store.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {store.name}
                          <ExternalLink size={12} aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>

          {fields.length > 0 && (
            <ul className={styles.fields}>
              {fields.map((field) => (
                <li key={field.label}>
                  {field.label} <strong>{field.value}</strong>
                </li>
              ))}
            </ul>
          )}

          {props.tracklist === undefined ? (
            <TracklistSkeleton />
          ) : props.tracklist === null ? (
            <p className={styles.tracksFailed}>{t.tracksFailed}</p>
          ) : (
            sides.length > 0 && (
              <div className={styles.tracklist}>
                {sides.map((group, index) => (
                  <section
                    key={`${group.side}-${index}`}
                    className={styles.side}
                  >
                    <h3>{group.side ? t.side(group.side) : t.tracks}</h3>
                    <ol>
                      {group.tracks.map((track, trackIndex) => (
                        <li key={trackIndex} className={styles.track}>
                          <span className={styles.position}>
                            {track.position}
                          </span>
                          <span className={styles.trackTitle}>
                            {track.title}
                          </span>
                          <span className={styles.duration}>
                            {track.duration}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export function VinylDetailsSkeleton(props: {
  notch?: string;
  preview?: boolean;
  plain?: boolean;
}) {
  const { t } = useI18n();

  return (
    <article
      className={`${styles.container} ${props.plain ? styles.plain : ""}`}
      role="status"
      aria-label={t.loadingRecord}
    >
      {props.notch && (
        <span
          className={styles.notch}
          style={{ left: props.notch }}
          aria-hidden
        />
      )}
      <div
        className={`${styles.content} ${props.preview ? styles.preview : ""}`}
      >
        <div className={`${styles.cover} ${styles.coverSkeleton}`}>
          <Skeleton className={styles.vinylSkeleton} />
          <Skeleton className={styles.sleeveSkeleton} />
        </div>
        <div className={styles.details}>
          <Skeleton className={styles.titleSkeleton} />
          <Skeleton className={styles.lineSkeleton} />
          <Skeleton className={`${styles.lineSkeleton} ${styles.short}`} />
          {!props.preview && <TracklistSkeleton />}
        </div>
      </div>
    </article>
  );
}
