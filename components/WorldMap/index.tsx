import Link from "next/link";
import { geoArea, geoCentroid, geoEqualEarth, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
} from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import countries from "world-atlas/countries-110m.json";

import { Folder } from "@/lib/types";
import { getCustomFolders } from "@/lib/utils";

import styles from "./styles.module.css";

const WIDTH = 960;
const HEIGHT = 540;

// Natural Earth abbreviates some names, which then don't match the English
// names Intl gives for ISO codes.
const NATURAL_EARTH_CODES: Record<string, string> = {
  "Antigua and Barb.": "AG",
  "Bosnia and Herz.": "BA",
  "Cabo Verde": "CV",
  "Central African Rep.": "CF",
  Congo: "CG",
  "Côte d'Ivoire": "CI",
  "Dem. Rep. Congo": "CD",
  "Dominican Rep.": "DO",
  "Eq. Guinea": "GQ",
  eSwatini: "SZ",
  "Falkland Is.": "FK",
  "Fr. S. Antarctic Lands": "TF",
  Macedonia: "MK",
  Myanmar: "MM",
  Palestine: "PS",
  "S. Sudan": "SS",
  "Solomon Is.": "SB",
  "Trinidad and Tobago": "TT",
  Turkey: "TR",
  "United States of America": "US",
  "W. Sahara": "EH",
};

type CountryFeature = Feature<Polygon | MultiPolygon, { name: string }>;

const english = new Intl.DisplayNames(["en"], {
  type: "region",
  fallback: "none",
});
const portuguese = new Intl.DisplayNames(["pt-BR"], {
  type: "region",
  fallback: "none",
});

function normalize(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

// ISO codes by their English names, which match Natural Earth's except
// for the abbreviated ones above. The first code wins, as deprecated ones
// can share a name with a current one and come later (FX after FR).
function getEnglishCodes() {
  const codes = new Map<string, string>();

  for (let first = 65; first <= 90; first++) {
    for (let second = 65; second <= 90; second++) {
      const code = String.fromCharCode(first, second);
      const name = english.of(code);
      if (name && !codes.has(name)) codes.set(name, code);
    }
  }

  return codes;
}

function flag(code: string) {
  return String.fromCodePoint(
    ...[...code].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65),
  );
}

// The middle of a country's largest piece, so France points at Europe and
// not between it and French Guiana.
function mainCentroid(country: CountryFeature) {
  const geometry = country.geometry;
  const pieces: Polygon[] =
    geometry.type === "Polygon"
      ? [geometry]
      : geometry.coordinates.map((coordinates) => ({
          type: "Polygon",
          coordinates,
        }));

  return geoCentroid(
    pieces.reduce((largest, piece) =>
      geoArea(piece) > geoArea(largest) ? piece : largest,
    ),
  );
}

// The Discogs folders named after a country, on a map: the country filled
// by how many records it has, and a bubble with the count, as the small
// ones (Cuba, Puerto Rico) are hard to hit otherwise. Folders with other
// names stay out. Drawn on the server, so the page gets plain SVG.
export default function WorldMap(props: { folders: Folder[] }) {
  const topology = countries as unknown as Topology<{
    countries: GeometryCollection<{ name: string }>;
  }>;
  const englishCodes = getEnglishCodes();
  const world = (
    feature(topology, topology.objects.countries).features as CountryFeature[]
  ).map((country) => ({
    country,
    code:
      NATURAL_EARTH_CODES[country.properties.name] ??
      englishCodes.get(country.properties.name),
  }));

  // A folder takes a country of the map by its Portuguese or English name,
  // accents and case aside.
  const codesByName = new Map<string, string>();
  for (const { code } of world) {
    if (!code) continue;

    for (const name of [portuguese.of(code), english.of(code)]) {
      if (name) codesByName.set(normalize(name), code);
    }
  }

  const folders = new Map<string, Folder>();
  for (const folder of getCustomFolders(props.folders)) {
    const code = codesByName.get(normalize(folder.name));
    if (code && folder.count > 0) folders.set(code, folder);
  }

  const places = world.flatMap(({ country, code }) => {
    const folder = code ? folders.get(code) : undefined;
    return code && folder ? [{ code, folder, country }] : [];
  });

  // Frames the countries in the collection, or the whole world without
  // any.
  const projection = geoEqualEarth().clipExtent([
    [0, 0],
    [WIDTH, HEIGHT],
  ]);
  const framed: FeatureCollection = {
    type: "FeatureCollection",
    features: places.map((place) => place.country),
  };
  projection.fitExtent(
    [
      [32, 32],
      [WIDTH - 32, HEIGHT - 32],
    ],
    places.length > 0 ? framed : { type: "Sphere" },
  );
  const path = geoPath(projection).digits(1);

  const max = Math.max(1, ...places.map((place) => place.folder.count));
  const total = places.reduce((sum, place) => sum + place.folder.count, 0);
  const ranking = places.toSorted((a, b) => b.folder.count - a.folder.count);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mapa</h1>
        <p className={styles.subtitle}>
          {places.length} {places.length === 1 ? "país" : "países"} · {total}{" "}
          {total === 1 ? "disco" : "discos"}
        </p>
      </header>

      <svg
        className={styles.map}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Mapa dos países da coleção"
      >
        {world.map(({ country }, index) => (
          <path key={index} className={styles.land} d={path(country) ?? ""} />
        ))}
        {places.map(({ code, folder, country }) => {
          const label = `${portuguese.of(code)} · ${folder.count} ${folder.count === 1 ? "disco" : "discos"}`;
          const [x, y] = projection(mainCentroid(country)) ?? [0, 0];
          const ratio = Math.sqrt(folder.count / max);

          return (
            <Link
              key={code}
              href={`/folder/${folder.id}`}
              className={styles.place}
            >
              <title>{label}</title>
              <path
                className={styles.country}
                d={path(country) ?? ""}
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
        {ranking.map(({ code, folder }) => (
          <li key={code}>
            <Link href={`/folder/${folder.id}`} className={styles.row}>
              <span className={styles.flag} aria-hidden>
                {flag(code)}
              </span>
              <span className={styles.name}>{portuguese.of(code)}</span>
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
