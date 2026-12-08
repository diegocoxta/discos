"use client";

import { useState } from "react";
import {
  ChevronDown,
  ExternalLink,
  Image as ImageIcon,
  Link,
  Play,
} from "lucide-react";

import { useI18n, useLocalPathname } from "@/components/I18n";
import Skeleton from "@/components/Skeleton";
import Sleeve from "@/components/Sleeve";

import {
  BasicInformation,
  Field,
  Instance,
  Tracklist,
  Want,
} from "@/lib/types";
import { cleanName, formatDate, mergeNoteData, slug } from "@/lib/utils";

import styles from "./styles.module.css";

interface VinylDetailsProps {
  record: Want | Instance;
  customFields?: Field[];
  tracklist?: Tracklist[] | null;
  notch?: string;
  as?: "h1" | "h2";
}

const STORY_FIELD = "Story";
const STREAMING_FIELD = "Streaming";
const HIDDEN_FIELDS = [STORY_FIELD, STREAMING_FIELD];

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

function ShareMenu(props: { title: string }) {
  const { t } = useI18n();
  const pathname = useLocalPathname();
  const [copied, setCopied] = useState(false);

  async function share(event: React.MouseEvent<HTMLButtonElement>) {
    const url = `${window.location.origin}${pathname}`;

    if (typeof navigator.share === "function") {
      event.currentTarget.closest("details")?.removeAttribute("open");
      await navigator.share({ title: props.title, url }).catch(() => {});
      return;
    }

    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <details className={styles.buy}>
      <summary className={styles.secondary}>
        {t.share}
        <ChevronDown size={12} aria-hidden />
      </summary>
      <ul className={`${styles.menu} ${styles.shareMenu}`}>
        <li>
          <button type="button" onClick={share}>
            <Link size={14} aria-hidden />
            {copied ? t.linkCopied : t.shareLink}
          </button>
        </li>
        <li>
          <a
            href={`/images/story${pathname}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ImageIcon size={14} aria-hidden />
            {t.storyImage}
          </a>
        </li>
      </ul>
    </details>
  );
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
  const color = notes?.find((note) => note.name === "Color")?.value;
  const fields = notes
    ?.filter((field) => field.public && !HIDDEN_FIELDS.includes(field.name!))
    .sort((a, b) => a.position! - b.position!);
  const fieldLabels: Record<string, string> = {
    Color: t.color,
    "Acquisition Date": t.acquiredDate,
    "Acquisition Location": t.acquisitionLocation,
    "Sleeve Condition": t.sleeveCondition,
    "Media Condition": t.mediaCondition,
  };
  const story = notes?.find((note) => note.name === STORY_FIELD)?.value;
  const streamingUrl = isCollection
    ? notes?.find((note) => note.name === STREAMING_FIELD)?.value?.trim()
    : record.notes?.match(/https?:\/\/\S+/)?.[0];
  const streamingService =
    streamingUrl && URL.canParse(streamingUrl)
      ? (STREAMING_SERVICES[new URL(streamingUrl).hostname] ?? t.streaming)
      : undefined;

  const release = record.basic_information;
  const artist = cleanName(release.artists[0].name);
  const Title = props.as ?? "h2";
  const meta = [release.styles?.join(", "), release.year || undefined]
    .filter(Boolean)
    .join(" · ");
  const sides = groupBySide(props.tracklist ?? []);

  return (
    <article
      className={styles.container}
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
      <div className={styles.cover}>
        <Sleeve size={200} cover={release.cover_image} color={color} />
      </div>

      <div className={styles.details}>
        <div className={styles.top}>
          <div>
            <Title className={styles.title}>{release.title}</Title>
            <p className={styles.artist}>{artist}</p>
            {meta && <p className={styles.meta}>{meta}</p>}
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
            <a
              href={`https://www.discogs.com/release/${release.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondary}
            >
              {t.viewOnDiscogs}
            </a>
            <ShareMenu title={`${release.title} — ${artist}`} />
            {!isCollection && (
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

        {fields && fields.length > 0 && (
          <ul className={styles.fields}>
            {fields.map((field) => (
              <li key={field.name}>
                {fieldLabels[field.name!] ?? field.name}{" "}
                <strong>
                  {field.name?.includes("Date")
                    ? formatDate(field.value, intl)
                    : field.value}
                </strong>
              </li>
            ))}
          </ul>
        )}

        {story && <blockquote className={styles.story}>{story}</blockquote>}

        {props.tracklist === undefined ? (
          <TracklistSkeleton />
        ) : props.tracklist === null ? (
          <p className={styles.tracksFailed}>{t.tracksFailed}</p>
        ) : (
          sides.length > 0 && (
            <div className={styles.tracklist}>
              {sides.map((group, index) => (
                <section key={`${group.side}-${index}`} className={styles.side}>
                  <h3>{group.side ? t.side(group.side) : t.tracks}</h3>
                  <ol>
                    {group.tracks.map((track, trackIndex) => (
                      <li key={trackIndex} className={styles.track}>
                        <span className={styles.position}>
                          {track.position}
                        </span>
                        <span className={styles.trackTitle}>{track.title}</span>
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
    </article>
  );
}

export function VinylDetailsSkeleton(props: { notch?: string }) {
  const { t } = useI18n();

  return (
    <article
      className={styles.container}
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
      <div className={`${styles.cover} ${styles.coverSkeleton}`}>
        <Skeleton className={styles.vinylSkeleton} />
        <Skeleton className={styles.sleeveSkeleton} />
      </div>
      <div className={styles.details}>
        <Skeleton className={styles.titleSkeleton} />
        <Skeleton className={styles.lineSkeleton} />
        <Skeleton className={`${styles.lineSkeleton} ${styles.short}`} />
        <TracklistSkeleton />
      </div>
    </article>
  );
}
