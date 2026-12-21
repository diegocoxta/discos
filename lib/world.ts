import { geoArea, geoCentroid, geoEqualEarth, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, MultiPolygon, Polygon } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import countries from "world-atlas/countries-110m.json";

import { Field, Instance } from "@/lib/types";
import { getCountry, getCountryField, getCountryFlag } from "@/lib/utils";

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

export function regionNames(locale: string) {
  return new Intl.DisplayNames([locale], { type: "region", fallback: "none" });
}

const english = regionNames("en");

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

const topology = countries as unknown as Topology<{
  countries: GeometryCollection<{ name: string }>;
}>;
const englishCodes = getEnglishCodes();
const WORLD = (
  feature(topology, topology.objects.countries).features as CountryFeature[]
).map((country) => ({
  country,
  code:
    NATURAL_EARTH_CODES[country.properties.name] ??
    englishCodes.get(country.properties.name),
}));

export type Country = {
  code: string;
  flag: string;
  count: number;
  country: CountryFeature;
};

export function getCountries(
  releases: Instance[],
  customFields: Field[],
): Country[] {
  const countryField = getCountryField(customFields);
  const counts = new Map<string, number>();
  for (const release of releases) {
    const code = getCountry(release, countryField);
    if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  return WORLD.flatMap(({ country, code }) => {
    const count = code ? counts.get(code) : undefined;
    return code && count
      ? [{ code, flag: getCountryFlag(code), count, country }]
      : [];
  });
}

export function drawWorld(places: Country[], width: number, height: number) {
  const projection = geoEqualEarth().fitExtent(
    [
      [32, 32],
      [width - 32, height - 32],
    ],
    { type: "Sphere" },
  );
  const path = geoPath(projection).digits(1);
  const max = Math.max(1, ...places.map((place) => place.count));

  return {
    land: WORLD.map(({ country }) => path(country) ?? ""),
    places: places.map((place) => {
      const [x, y] = projection(mainCentroid(place.country)) ?? [0, 0];

      return {
        ...place,
        d: path(place.country) ?? "",
        x,
        y,
        ratio: Math.sqrt(place.count / max),
      };
    }),
    max,
    ranking: places.toSorted((a, b) => b.count - a.count),
  };
}
