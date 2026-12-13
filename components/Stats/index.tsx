import Link from "next/link";

import GrowthChart from "@/components/GrowthChart";
import ShareLink from "@/components/ShareLink";
import WorldMap from "@/components/WorldMap";

import { type About, type Chart, getSummary } from "@/lib/about";
import { RANKING_COLORS } from "@/lib/brand/icon";
import { getI18n } from "@/lib/i18n/server";
import { slug } from "@/lib/utils";

import styles from "./styles.module.css";

type RankingType = { name: string; count: number }[];

async function Heading(props: { chart: Chart; note?: string }) {
  const { locale, t } = await getI18n();

  return (
    <div className={styles.headingRow}>
      <div className={styles.headingTitle} tabIndex={-1}>
        <h2 className={styles.heading}>{t[props.chart]}</h2>
        <ShareLink
          href={`/${locale}/images/story/about/${props.chart}`}
          title={t.share}
          label={`${t.share}: ${t[props.chart]}`}
        />
      </div>
      {props.note && <span className={styles.note}>{props.note}</span>}
    </div>
  );
}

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

export default async function Stats(props: About) {
  const { t } = await getI18n();
  const summary = getSummary(props, t);
  const topDecadeCount = props.topDecade?.count ?? 1;
  const topArtistsTotal = props.topArtists.reduce(
    (sum, artist) => sum + artist.count,
    0,
  );

  return (
    <div className={styles.container}>
      <div className={styles.sections}>
        <section className={styles.section}>
          <Heading chart="summary" />
          <dl className={styles.summary}>
            {summary.map((item) => (
              <div key={item.label} className={styles.row}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {props.value && (
          <section className={styles.section}>
            <Heading chart="value" note={t.valueNote} />
            <dl className={styles.summary}>
              {(["minimum", "median", "maximum"] as const).map((key) => (
                <div key={key} className={styles.row}>
                  <dt>{t[key]}</dt>
                  <dd>{props.value?.[key]}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {props.growth.length > 1 && (
          <section className={styles.section}>
            <Heading chart="growth" />
            <div className={styles.chart}>
              <GrowthChart points={props.growth} />
            </div>
          </section>
        )}

        {props.topStyles.length > 0 && (
          <section className={`${styles.section} ${styles.half}`}>
            <Heading chart="styles" note={t.stylesNote} />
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
            <Heading chart="decades" />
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
            <Heading chart="artists" note={t.artistsNote(props.artistCount)} />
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

        {props.countries.length > 0 && (
          <section className={styles.section}>
            <Heading
              chart="countries"
              note={t.countriesNote(
                props.countries.length,
                props.countryRecords,
              )}
            />
            <WorldMap countries={props.countries} />
          </section>
        )}
      </div>
    </div>
  );
}
