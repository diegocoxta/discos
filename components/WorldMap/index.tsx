import Link from "next/link";

import { getI18n } from "@/lib/i18n/server";
import { type Country, drawWorld, regionNames } from "@/lib/world";

import Places from "./components/Places";
import styles from "./styles.module.css";

const WIDTH = 960;
const HEIGHT = 500;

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
      <Places
        label={t.mapLabel}
        width={WIDTH}
        height={HEIGHT}
        places={places.map(({ code, count, d, x, y, ratio }) => ({
          href: `/collection/country/${code.toLowerCase()}`,
          name: names.of(code) ?? code,
          records: t.records(count),
          count,
          d,
          x,
          y,
          radius: 11 + 9 * ratio,
          opacity: 0.3 + 0.6 * ratio,
        }))}
      >
        {land.map((d, index) => (
          <path key={index} className={styles.land} d={d} />
        ))}
      </Places>

      <ol className={styles.ranking}>
        {ranking.slice(0, 8).map(({ code, flag, count }) => (
          <li key={code}>
            <Link
              href={`/collection/country/${code.toLowerCase()}`}
              className={styles.row}
            >
              <span className={styles.flag} aria-hidden>
                {flag}
              </span>
              <span className={styles.name}>{names.of(code)}</span>
              <span className={styles.bar}>
                <span style={{ width: `${(count / max) * 100}%` }} />
              </span>
              <span className={styles.total}>{count}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
