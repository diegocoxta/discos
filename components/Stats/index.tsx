import Link from "next/link";

import GrowthChart, { type GrowthPoint } from "@/components/GrowthChart";
import WorldMap, { getCountries } from "@/components/WorldMap";

import { Folder } from "@/lib/types";
import { formatDecade, slug } from "@/lib/utils";

import styles from "./styles.module.css";

type RankingType = { name: string; count: number }[];

interface StatsProps {
  total: number;
  artistCount: number;
  wishlistCount: number;
  since?: number;
  topDecade?: { decade: number; count: number };
  decades: { decade: number; count: number }[];
  topArtists: RankingType;
  topStyles: RankingType;
  growth: GrowthPoint[];
  folders: Folder[];
}

const RANKING_COLORS = [
  "#ff2d55",
  "#ff9500",
  "#ffcc00",
  "#34c759",
  "#00b8a9",
  "#0070c9",
  "#5856d6",
  "#af52de",
  "#a2845e",
  "#8e8e93",
];

// A top 10 with a bar for each count, relative to the first, in the accent
// or in a color per row.
function Ranking(props: {
  items: RankingType;
  filter: "artist" | "style";
  colors?: string[];
}) {
  const top = props.items[0]?.count ?? 1;

  return (
    <ol className={styles.ranking}>
      {props.items.map((item, index) => (
        <li key={item.name}>
          <span className={styles.rank}>{index + 1}</span>
          <span className={styles.rankingInfo}>
            <Link href={`/${props.filter}/${slug(item.name)}`}>
              {item.name}
            </Link>
            <span className={styles.track} aria-hidden>
              <span
                style={{
                  width: `${Math.max(4, (item.count / top) * 100)}%`,
                  backgroundColor: props.colors?.[index],
                }}
              />
            </span>
          </span>
          <span className={styles.count}>{item.count}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Stats(props: StatsProps) {
  const summary = [
    { label: "Discos na Coleção", value: props.total },
    { label: "Artistas diferentes", value: props.artistCount },
    { label: "Na lista de desejos", value: props.wishlistCount },
    ...(props.topDecade
      ? [
          {
            label: "Década favorita",
            value: formatDecade(props.topDecade.decade),
          },
        ]
      : []),
    ...(props.since
      ? [{ label: "Colecionando desde", value: props.since }]
      : []),
  ];

  const topDecadeCount = props.topDecade?.count ?? 1;
  const topArtistsTotal = props.topArtists.reduce(
    (sum, artist) => sum + artist.count,
    0,
  );
  const countries = getCountries(props.folders);
  const countryRecords = countries.reduce(
    (sum, country) => sum + country.folder.count,
    0,
  );

  return (
    <div className={styles.container}>
      <div className={styles.sections}>
        <section className={styles.section}>
          <h2 className={styles.heading}>Resumo</h2>
          <dl className={styles.summary}>
            {summary.map((item) => (
              <div key={item.label} className={styles.row}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {props.growth.length > 1 && (
          <section className={styles.section}>
            <h2 className={styles.heading}>Crescimento</h2>
            <div className={styles.chart}>
              <GrowthChart points={props.growth} />
            </div>
          </section>
        )}

        {props.topStyles.length > 0 && (
          <section className={`${styles.section} ${styles.half}`}>
            <div className={styles.headingRow}>
              <h2 className={styles.heading}>Estilos</h2>
              <span className={styles.note}>
                um disco pode ter mais de um estilo
              </span>
            </div>
            <div className={styles.bar} aria-hidden>
              {props.topStyles.map((style, index) => (
                <span
                  key={style.name}
                  style={{
                    flexGrow: style.count,
                    backgroundColor: RANKING_COLORS[index],
                  }}
                />
              ))}
            </div>
            <Ranking
              items={props.topStyles}
              filter="style"
              colors={RANKING_COLORS}
            />
          </section>
        )}

        {props.topDecade && (
          <section className={styles.section}>
            <h2 className={styles.heading}>Décadas</h2>
            <div className={styles.decadeCard}>
              <div className={styles.decadeHighlight}>
                <span className={styles.decadeLabel}>
                  Década com mais discos
                </span>
                <strong className={styles.decadeName}>
                  {formatDecade(props.topDecade.decade)}
                </strong>
                <span className={styles.decadeShare}>
                  {props.topDecade.count}{" "}
                  {props.topDecade.count === 1 ? "disco" : "discos"} ·{" "}
                  {Math.round((props.topDecade.count / props.total) * 100)}% da
                  coleção
                </span>
              </div>
              <ol className={styles.decades}>
                {props.decades.map(({ decade, count }) => (
                  <li
                    key={decade}
                    className={
                      decade === props.topDecade?.decade
                        ? styles.top
                        : undefined
                    }
                    aria-label={`${formatDecade(decade)}: ${count} ${count === 1 ? "disco" : "discos"}`}
                  >
                    <span className={styles.columnArea} aria-hidden>
                      <span
                        className={styles.column}
                        style={{ height: `${(count / topDecadeCount) * 100}%` }}
                      >
                        {count > 0 && (
                          <span className={styles.decadeCount}>{count}</span>
                        )}
                      </span>
                    </span>
                    <span className={styles.decadeTick} aria-hidden>
                      {decade}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {props.topArtists.length > 0 && (
          <section className={`${styles.section} ${styles.half}`}>
            <div className={styles.headingRow}>
              <h2 className={styles.heading}>Artistas</h2>
              <span className={styles.note}>
                de {props.artistCount} artistas
              </span>
            </div>
            <div className={styles.bar} aria-hidden>
              {props.topArtists.map((artist, index) => (
                <span
                  key={artist.name}
                  style={{
                    flexGrow: artist.count,
                    backgroundColor: RANKING_COLORS[index],
                  }}
                />
              ))}
              <span
                className={styles.rest}
                style={{ flexGrow: Math.max(0, props.total - topArtistsTotal) }}
              />
            </div>
            <Ranking
              items={props.topArtists}
              filter="artist"
              colors={RANKING_COLORS}
            />
          </section>
        )}

        {countries.length > 0 && (
          <section className={styles.section}>
            <div className={styles.headingRow}>
              <h2 className={styles.heading}>Países</h2>
              <span className={styles.note}>
                {countries.length} {countries.length === 1 ? "país" : "países"}{" "}
                · {countryRecords} {countryRecords === 1 ? "disco" : "discos"}
              </span>
            </div>
            <WorldMap countries={countries} />
          </section>
        )}
      </div>
    </div>
  );
}
