import Link from "next/link";

import ShareLink from "@/components/ShareLink";
import WorldMap from "@/components/WorldMap";

import { type About, type Chart } from "@/lib/about";
import { RANKING_COLORS } from "@/lib/brand/icon";
import { getI18n } from "@/lib/i18n/server";
import { drawGrowth, getTiles, slug } from "@/lib/utils";

import Tabs from "./Tabs";
import styles from "./styles.module.css";

const FORMAT_COLORS = ["#2a2a2c", ...RANKING_COLORS];
const GROWTH_WIDTH = 900;
const GROWTH_HEIGHT = 180;

async function Heading(props: { chart: Chart | "growth"; note?: string }) {
  const { t } = await getI18n();

  return (
    <div className={styles.headingRow}>
      <div className={styles.headingTitle} tabIndex={-1}>
        <h2 className={styles.heading}>{t[props.chart]}</h2>
        <ShareLink
          href={`/images/story/about${props.chart === "growth" ? "" : `/${props.chart}`}`}
          title={t.share}
          label={`${t.share}: ${t[props.chart]}`}
        />
      </div>
      {props.note && <span className={styles.note}>{props.note}</span>}
    </div>
  );
}

async function Highlight(props: {
  title: string;
  name: string;
  count: number;
  total: number;
}) {
  const { t } = await getI18n();

  return (
    <div className={styles.highlight}>
      <span className={styles.highlightLabel}>{props.title}</span>
      <strong className={styles.highlightName}>{props.name}</strong>
      <span className={styles.highlightShare}>
        {t.collectionShare(
          props.count,
          Math.round((props.count / props.total) * 100),
        )}
      </span>
    </div>
  );
}

async function Growth(props: Pick<About, "growth" | "since" | "total">) {
  const { t } = await getI18n();
  const { growth } = props;
  const { line, area } = drawGrowth(growth, GROWTH_WIDTH, GROWTH_HEIGHT, 2);

  return (
    <div className={`${styles.card} ${styles.growth}`}>
      <div className={styles.highlight}>
        <span className={styles.highlightLabel}>
          {t.since} {props.since}
        </span>
        <strong className={styles.highlightName}>
          {t.records(props.total)}
        </strong>
      </div>
      <svg
        className={styles.growthChart}
        viewBox={`0 0 ${GROWTH_WIDTH} ${GROWTH_HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden
      >
        <path className={styles.growthArea} d={area} />
        <path className={styles.growthLine} d={line} />
      </svg>
      <div className={styles.years} aria-hidden>
        {growth.map(
          ({ month }, index) =>
            month.endsWith("-01") && (
              <span
                key={month}
                style={{ left: `${(index / (growth.length - 1)) * 100}%` }}
              >
                {month.slice(0, 4)}
              </span>
            ),
        )}
      </div>
    </div>
  );
}

function Genres(props: { items: About["topStyles"] }) {
  return (
    <ul className={styles.tiles}>
      {getTiles(props.items).map((tile, index) => (
        <li
          key={tile.name}
          style={{
            left: `${tile.x}%`,
            top: `${tile.y}%`,
            width: `${tile.width}%`,
            height: `${tile.height}%`,
          }}
        >
          <Link
            href={`/collection/style/${slug(tile.name)}`}
            style={{
              backgroundColor: `color-mix(in srgb, ${RANKING_COLORS[index]} 70%, #fff)`,
            }}
          >
            <span>{tile.name}</span>
            <strong>{tile.count}</strong>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Ranking(props: { items: About["topArtists"] }) {
  const top = props.items[0]?.count ?? 1;

  return (
    <ol className={styles.ranking}>
      {props.items.map((item, index) => (
        <li key={item.name}>
          <span className={styles.rank}>{index + 1}</span>
          <span className={styles.rankingInfo}>
            <Link href={`/collection/artist/${slug(item.name)}`}>
              {item.name}
            </Link>
            <span className={styles.track} aria-hidden>
              <span
                style={{
                  width: `${Math.max(4, (item.count / top) * 100)}%`,
                  backgroundColor: RANKING_COLORS[index],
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

async function Formats(props: { items: About["topFormats"]; total: number }) {
  const { t } = await getI18n();
  const [top] = props.items;
  const sum = props.items.reduce((total, { count }) => total + count, 0);
  const slices = props.items.map(({ count }, index) => {
    const before = props.items
      .slice(0, index)
      .reduce((total, item) => total + item.count, 0);

    return `${FORMAT_COLORS[index]} ${(before / sum) * 100}% ${((before + count) / sum) * 100}%`;
  });

  return (
    <div className={styles.card}>
      <Highlight
        title={t.topFormat}
        name={top.name}
        count={top.count}
        total={props.total}
      />
      <div className={styles.formats}>
        <div
          className={styles.disc}
          style={
            {
              "--slices": `conic-gradient(${slices.join(", ")})`,
            } as React.CSSProperties
          }
          aria-hidden
        />
        <ul className={styles.legend}>
          {props.items.map((format, index) => (
            <li key={format.name}>
              <Link href={`/collection/format/${slug(format.name)}`}>
                <span
                  className={styles.swatch}
                  style={{ backgroundColor: FORMAT_COLORS[index] }}
                  aria-hidden
                />
                <span className={styles.name}>{format.name}</span>
                <strong>{format.count}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

async function Columns(props: {
  title: string;
  total: number;
  items: { name: string; tick: string; count: number; top: boolean }[];
}) {
  const { t } = await getI18n();
  const top = props.items.find((item) => item.top);
  if (!top) return null;

  return (
    <div className={styles.card}>
      <Highlight
        title={props.title}
        name={top.name}
        count={top.count}
        total={props.total}
      />
      <ol className={styles.columns}>
        {props.items.map((item) => (
          <li
            key={item.tick}
            className={item.top ? styles.top : undefined}
            aria-label={`${item.name}: ${t.records(item.count)}`}
          >
            <span className={styles.columnArea} aria-hidden>
              <span
                className={styles.column}
                style={{ height: `${(item.count / top.count) * 100}%` }}
              >
                {item.count > 0 && (
                  <span className={styles.columnCount}>{item.count}</span>
                )}
              </span>
            </span>
            <span className={styles.columnTick} aria-hidden>
              {item.tick}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default async function Stats(props: React.PropsWithChildren<About>) {
  const { t } = await getI18n();
  const topArtistsTotal = props.topArtists.reduce(
    (sum, artist) => sum + artist.count,
    0,
  );

  const stats = (
    <div className={styles.sections}>
      {props.growth.length > 1 && (
        <section className={styles.section}>
          <Heading chart="growth" />
          <Growth
            growth={props.growth}
            since={props.since}
            total={props.total}
          />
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
          <Ranking items={props.topArtists} />
        </section>
      )}

      {props.topStyles.length > 0 && (
        <section className={`${styles.section} ${styles.half}`}>
          <Heading chart="genres" note={t.genresNote} />
          <Genres items={props.topStyles} />
        </section>
      )}

      {props.countries.length > 0 && (
        <section className={styles.section}>
          <Heading
            chart="countries"
            note={t.countriesNote(props.countries.length, props.countryRecords)}
          />
          <WorldMap countries={props.countries} />
        </section>
      )}

      {props.topFormats.length > 0 && (
        <section className={`${styles.section} ${styles.half}`}>
          <Heading chart="formats" note={t.formatsNote} />
          <Formats items={props.topFormats} total={props.total} />
        </section>
      )}

      {props.topDecade && (
        <section className={`${styles.section} ${styles.half}`}>
          <Heading chart="decades" />
          <Columns
            title={t.topDecade}
            total={props.total}
            items={props.decades.map(({ decade, count }) => ({
              name: t.decade(decade),
              tick: String(decade),
              count,
              top: decade === props.topDecade?.decade,
            }))}
          />
        </section>
      )}
    </div>
  );

  return (
    <div className={styles.container}>
      {props.total > 0 ? (
        <Tabs
          label={t.sections}
          tabs={[
            { label: t.profile, content: props.children },
            { label: t.stats, content: stats },
          ]}
        />
      ) : (
        props.children
      )}
    </div>
  );
}
