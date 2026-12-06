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

const STYLE_COLORS = [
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

  const topArtistCount = props.topArtists[0]?.count ?? 1;
  const topDecadeCount = props.topDecade?.count ?? 1;
  const countries = getCountries(props.folders);
  const countryRecords = countries.reduce(
    (sum, country) => sum + country.folder.count,
    0,
  );

  return (
    <div className={styles.container}>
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
        <section className={styles.section}>
          <div className={styles.headingRow}>
            <h2 className={styles.heading}>Estilos</h2>
            <span className={styles.note}>
              um disco pode ter mais de um estilo
            </span>
          </div>
          <div className={styles.card}>
            <div className={styles.bar} aria-hidden>
              {props.topStyles.map((style, index) => (
                <span
                  key={style.name}
                  style={{
                    flexGrow: style.count,
                    backgroundColor: STYLE_COLORS[index % STYLE_COLORS.length],
                  }}
                />
              ))}
            </div>
            <ul className={styles.legend}>
              {props.topStyles.map((style, index) => (
                <li key={style.name}>
                  <span
                    className={styles.dot}
                    style={{
                      backgroundColor:
                        STYLE_COLORS[index % STYLE_COLORS.length],
                    }}
                    aria-hidden
                  />
                  <Link href={`/style/${slug(style.name)}`}>{style.name}</Link>
                  <span className={styles.count}>{style.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {props.topDecade && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Décadas</h2>
          <div className={styles.decadeCard}>
            <div className={styles.decadeHighlight}>
              <span className={styles.decadeLabel}>Década com mais discos</span>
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
                    decade === props.topDecade?.decade ? styles.top : undefined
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
        <section className={styles.section}>
          <h2 className={styles.heading}>Artistas</h2>
          <ol className={styles.artists}>
            {props.topArtists.map((artist, index) => (
              <li key={artist.name}>
                <span className={styles.rank}>{index + 1}</span>
                <span className={styles.artistInfo}>
                  <Link href={`/artist/${slug(artist.name)}`}>
                    {artist.name}
                  </Link>
                  <span className={styles.track} aria-hidden>
                    <span
                      style={{
                        width: `${Math.max(4, (artist.count / topArtistCount) * 100)}%`,
                      }}
                    />
                  </span>
                </span>
                <span className={styles.count}>{artist.count}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {countries.length > 0 && (
        <section className={styles.section}>
          <div className={styles.headingRow}>
            <h2 className={styles.heading}>Países</h2>
            <span className={styles.note}>
              {countries.length} {countries.length === 1 ? "país" : "países"} ·{" "}
              {countryRecords} {countryRecords === 1 ? "disco" : "discos"}
            </span>
          </div>
          <WorldMap countries={countries} />
        </section>
      )}
    </div>
  );
}
