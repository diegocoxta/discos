import { ChevronDown, ExternalLink, Play } from "lucide-react";

import Skeleton from "@/components/Skeleton";
import Sleeve from "@/components/Sleeve";

import { Field, Instance, ReleaseDetails, Tracklist } from "@/lib/types";
import { cleanName, formatDate, mergeNoteData, searchSlug } from "@/lib/utils";

import styles from "./styles.module.css";

interface VinylDetailsProps {
  release: ReleaseDetails;
  instance?: Instance;
  customFields?: Field[];
  showStores?: boolean;
  streamingUrl?: string;
  // Horizontal position of the arrow that points at the cover in the grid.
  notch?: string;
}

const FIELD_LABELS: Record<string, string> = {
  Color: "Cor",
  "Acquisition Date": "Data de aquisição",
  "Acquisition Location": "Local de aquisição",
  "Sleeve Condition": "Condição da capa",
  "Media Condition": "Condição da mídia",
};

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

function getStoreLinks(release: ReleaseDetails) {
  const term = `${cleanName(release.artists[0].name)} ${release.title}`;
  const termSlug = searchSlug(term);

  const amazonQuery = new URLSearchParams({
    k: term,
    rh: "p_n_binding_browse-bin:19416266011",
  });

  const amazonUsQuery = new URLSearchParams({
    k: `${term} vinyl`,
    i: "popular",
  });

  const googleQuery = new URLSearchParams({ q: `${term} vinil` });

  return [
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

// Vinyl positions start with the side letter (A1, B2…). Anything else, like
// a CD-style "1" or a heading row, falls into a group without a side.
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

export default function VinylDetails(props: VinylDetailsProps) {
  const notes = mergeNoteData(props.instance?.notes, props.customFields);
  const color = notes?.find((note) => note.name === "Color")?.value;
  const fields = notes
    ?.filter((field) => field.public && !HIDDEN_FIELDS.includes(field.name!))
    .sort((a, b) => a.position! - b.position!);
  const story = notes?.find((note) => note.name === STORY_FIELD)?.value;
  const streamingUrl =
    props.streamingUrl ??
    notes?.find((note) => note.name === STREAMING_FIELD)?.value?.trim();
  const streamingService =
    streamingUrl && URL.canParse(streamingUrl)
      ? (STREAMING_SERVICES[new URL(streamingUrl).hostname] ?? "streaming")
      : undefined;

  const release = props.release;
  const meta = [release?.styles?.join(", "), release?.year || undefined]
    .filter(Boolean)
    .join(" · ");
  const sides = groupBySide(release?.tracklist ?? []);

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
        <Sleeve
          isOpened
          size={200}
          cover={release?.images?.[0]?.uri}
          color={color}
        />
      </div>

      <div className={styles.details}>
        <div className={styles.top}>
          <div>
            <h2 className={styles.title}>{release?.title}</h2>
            <p className={styles.artist}>
              {cleanName(release?.artists[0].name)}
            </p>
            {meta && <p className={styles.meta}>{meta}</p>}
          </div>

          {release && (
            <div className={styles.actions}>
              {streamingService && (
                <a
                  href={streamingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Ouvir no ${streamingService}`}
                  className={styles.primary}
                >
                  <Play size={12} fill="currentColor" aria-hidden />
                  Ouvir
                </a>
              )}
              <a
                href={release.uri}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondary}
              >
                Discogs
              </a>
              {props.showStores && (
                <details className={styles.buy}>
                  <summary className={styles.primary}>
                    Comprar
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
          )}
        </div>

        {fields && fields.length > 0 && (
          <ul className={styles.fields}>
            {fields.map((field) => (
              <li key={field.name}>
                {FIELD_LABELS[field.name!] ?? field.name}{" "}
                <strong>
                  {field.name?.includes("Date")
                    ? formatDate(field.value)
                    : field.value}
                </strong>
              </li>
            ))}
          </ul>
        )}

        {story && <blockquote className={styles.story}>{story}</blockquote>}

        {sides.length > 0 && (
          <div className={styles.tracklist}>
            {sides.map((group, index) => (
              <section key={`${group.side}-${index}`} className={styles.side}>
                <h3>{group.side ? `Lado ${group.side}` : "Faixas"}</h3>
                <ol>
                  {group.tracks.map((track, trackIndex) => (
                    <li key={trackIndex} className={styles.track}>
                      <span className={styles.position}>{track.position}</span>
                      <span className={styles.trackTitle}>{track.title}</span>
                      <span className={styles.duration}>{track.duration}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

// Shown while a record loads, in the shape of the panel: the opened sleeve,
// the title lines and the tracklist.
export function VinylDetailsSkeleton(props: { notch?: string }) {
  return (
    <article
      className={styles.container}
      role="status"
      aria-label="Carregando disco"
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
        <div className={styles.tracklist}>
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className={styles.track}>
              <Skeleton className={styles.trackSkeleton} />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
