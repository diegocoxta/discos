import Link from "next/link";

import { getI18n } from "@/lib/i18n/server";
import { type Country, drawWorld, regionNames } from "@/lib/world";

import styles from "./styles.module.css";

const WIDTH = 960;
const HEIGHT = 540;

export default async function WorldMap(props: { countries: Country[] }) {
  const { t, intl } = await getI18n();
  const names = regionNames(intl);
  const { land, places, max, ranking } = drawWorld(
    props.countries,
    WIDTH,
    HEIGHT,
  );

  return (
    <div className={styles.layout}>
      <svg
        className={styles.map}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={t.mapLabel}
      >
        {land.map((d, index) => (
          <path key={index} className={styles.land} d={d} />
        ))}
        {places.map(({ code, folder, d, x, y, ratio }) => {
          const label = `${names.of(code)} · ${t.records(folder.count)}`;

          return (
            <Link
              key={code}
              href={`/folder/${folder.id}`}
              className={styles.place}
            >
              <title>{label}</title>
              <path
                className={styles.country}
                d={d}
                style={{ fillOpacity: 0.3 + 0.6 * ratio }}
              />
              <circle
                className={styles.bubble}
                cx={x}
                cy={y}
                r={11 + 9 * ratio}
              />
              <text className={styles.count} x={x} y={y}>
                {folder.count}
              </text>
            </Link>
          );
        })}
      </svg>

      <ol className={styles.ranking}>
        {ranking.map(({ code, flag, folder }) => (
          <li key={code}>
            <Link href={`/folder/${folder.id}`} className={styles.row}>
              <span className={styles.flag} aria-hidden>
                {flag}
              </span>
              <span className={styles.name}>{names.of(code)}</span>
              <span className={styles.bar}>
                <span style={{ width: `${(folder.count / max) * 100}%` }} />
              </span>
              <span className={styles.total}>{folder.count}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
