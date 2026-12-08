import Link from "next/link";

import GrowthChart, { type GrowthPoint } from "@/components/GrowthChart";
import WorldMap, { getCountries } from "@/components/WorldMap";

import { getI18n } from "@/lib/i18n/server";
import { Folder } from "@/lib/types";
import { slug } from "@/lib/utils";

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

export default async function Stats(props: StatsProps) {
  const { t } = await getI18n();
  const summary = [
    { label: t.total, value: props.total },
    { label: t.differentArtists, value: props.artistCount },
    { label: t.onWishlist, value: props.wishlistCount },
    ...(props.topDecade
      ? [
          {
            label: t.favoriteDecade,
            value: t.decade(props.topDecade.decade),
          },
        ]
      : []),
    ...(props.since ? [{ label: t.since, value: props.since }] : []),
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
          <h2 className={styles.heading}>{t.summary}</h2>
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
            <h2 className={styles.heading}>{t.growth}</h2>
            <div className={styles.chart}>
              <GrowthChart points={props.growth} />
            </div>
          </section>
        )}

        {props.topStyles.length > 0 && (
          <section className={`${styles.section} ${styles.half}`}>
            <div className={styles.headingRow}>
              <h2 className={styles.heading}>{t.styles}</h2>
              <span className={styles.note}>{t.stylesNote}</span>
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
            <h2 className={styles.heading}>{t.decades}</h2>
            <div className={styles.decadeCard}>
              <div className={styles.decadeHighlight}>
                <span className={styles.decadeLabel}>{t.topDecade}</span>
                <strong className={styles.decadeName}>
                  {t.decade(props.topDecade.decade)}
                </strong>
                <span className={styles.decadeShare}>
                  {t.decadeShare(
                    props.topDecade.count,
                    Math.round((props.topDecade.count / props.total) * 100),
                  )}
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
                    aria-label={`${t.decade(decade)}: ${t.records(count)}`}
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
              <h2 className={styles.heading}>{t.artists}</h2>
              <span className={styles.note}>
                {t.artistsNote(props.artistCount)}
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
              <h2 className={styles.heading}>{t.countries}</h2>
              <span className={styles.note}>
                {t.countriesNote(countries.length, countryRecords)}
              </span>
            </div>
            <WorldMap countries={countries} />
          </section>
        )}
      </div>
    </div>
  );
}
