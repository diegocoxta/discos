/* eslint-disable @next/next/no-img-element */

import { type About, type Chart, type Figure, getSummary } from "@/lib/about";
import { type Dictionary, getDictionary } from "@/lib/i18n";
import { INTL_LOCALES, type Locale } from "@/lib/i18n/config";
import { getTicks } from "@/lib/utils";
import { drawWorld, regionNames } from "@/lib/world";

import { BRAND, RANKING_COLORS, toDataUri } from "./icon";
import { loadAvatar } from "./avatar";
import {
  Cover,
  createCachedImage,
  ImageFooter,
  loadFonts,
  loadImage,
  STORY_SIZE,
  StoryHeader,
} from "./images";

const MARGIN = 100;
const WIDTH = 880;

interface ChartProps {
  about: About;
  t: Dictionary;
  intl: string;
}

type RankingItem = {
  key: string;
  name: string;
  count: number;
  color: string;
};

function Ranking(props: { items: RankingItem[] }) {
  const top = props.items[0]?.count ?? 1;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {props.items.map((item, index) => (
        <div key={item.key} style={{ display: "flex", gap: 20 }}>
          <div
            style={{
              display: "flex",
              width: 44,
              fontSize: 36,
              lineHeight: 1.2,
              color: BRAND.secondary,
            }}
          >
            {index + 1}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 816,
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div
                style={{
                  display: "block",
                  maxWidth: 680,
                  fontSize: 36,
                  lineHeight: 1.2,
                  color: BRAND.text,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.name}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 36,
                  lineHeight: 1.2,
                  fontWeight: 700,
                  color: BRAND.text,
                }}
              >
                {item.count}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                height: 10,
                borderRadius: 5,
                background: BRAND.line,
              }}
            >
              <div
                style={{
                  width: `${Math.max(4, (item.count / top) * 100)}%`,
                  height: 10,
                  borderRadius: 5,
                  background: item.color,
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ColorRanking(props: {
  items: { name: string; count: number }[];
  rest?: number;
}) {
  const items = props.items.map((item, index) => ({
    ...item,
    key: item.name,
    color: RANKING_COLORS[index],
  }));
  const segments = [
    ...items,
    ...(props.rest
      ? [{ key: "rest", count: props.rest, color: BRAND.line }]
      : []),
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      <div
        style={{
          display: "flex",
          height: 36,
          borderRadius: 10,
          overflow: "hidden",
          gap: 4,
        }}
      >
        {segments.map((segment) => (
          <div
            key={segment.key}
            style={{
              flexGrow: segment.count,
              flexShrink: 1,
              flexBasis: 0,
              background: segment.color,
            }}
          />
        ))}
      </div>
      <Ranking items={items} />
    </div>
  );
}

function Figures(props: {
  items: { label: string; value: string | number }[];
  size: number;
}) {
  const [total, ...rows] = props.items;

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "flex",
          fontSize: props.size,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: BRAND.salmon,
        }}
      >
        {total.value}
      </div>
      <div
        style={{
          display: "flex",
          marginBottom: 60,
          fontSize: 48,
          color: BRAND.text,
        }}
      >
        {total.label}
      </div>
      {rows.map((row) => (
        <div
          key={row.label}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "32px 0",
            borderTop: `2px solid ${BRAND.line}`,
          }}
        >
          <div
            style={{ display: "flex", fontSize: 40, color: BRAND.secondary }}
          >
            {row.label}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 48,
              fontWeight: 700,
              color: BRAND.text,
            }}
          >
            {row.value}
          </div>
        </div>
      ))}
    </div>
  );
}

function SummaryChart(props: ChartProps) {
  return <Figures items={getSummary(props.about, props.t)} size={320} />;
}

function ValueChart(props: ChartProps) {
  const value = props.about.value;
  if (!value) return null;

  return (
    <Figures
      items={[
        { label: props.t.median, value: value.median },
        { label: props.t.minimum, value: value.minimum },
        { label: props.t.maximum, value: value.maximum },
      ]}
      size={140}
    />
  );
}

function GrowthChart(props: ChartProps) {
  const points = props.about.growth;
  const left = 90;
  const top = 90;
  const width = WIDTH - left - 16;
  const height = 720;
  const last = points.length - 1;
  const ticks = getTicks(points[last].total);
  const max = ticks.at(-1)!;
  const x = (index: number) => left + (index / last) * width;
  const y = (total: number) => top + height - (total / max) * height;

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.total).toFixed(1)}`,
    )
    .join(" ");
  const marks = toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${top + height + 20}">`,
      ...ticks.map(
        (tick) =>
          `<path d="M${left},${y(tick)} H${x(last)}" stroke="${BRAND.line}" stroke-width="2"/>`,
      ),
      `<path d="${line} L${x(last)},${y(0)} L${left},${y(0)} Z" fill="${BRAND.salmon}" fill-opacity="0.14"/>`,
      `<path d="${line}" fill="none" stroke="${BRAND.salmon}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`,
      `<circle cx="${x(last)}" cy="${y(points[last].total)}" r="15" fill="${BRAND.salmon}" stroke="${BRAND.background}" stroke-width="5"/>`,
      "</svg>",
    ].join(""),
  );
  const years = points
    .flatMap((point, index) =>
      index === 0 || point.month.endsWith("-01")
        ? [{ year: point.month.slice(0, 4), x: x(index) }]
        : [],
    )
    .reduceRight<{ year: string; x: number }[]>(
      (kept, label) =>
        kept.length === 0 || kept[0].x - label.x >= 100
          ? [label, ...kept]
          : kept,
      [],
    );

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: WIDTH,
        height: top + height + 70,
      }}
    >
      <img
        src={marks}
        width={WIDTH}
        height={top + height + 20}
        alt=""
        style={{ position: "absolute", left: 0, top: 0 }}
      />
      {ticks.map((tick) => (
        <div
          key={tick}
          style={{
            display: "flex",
            position: "absolute",
            left: 0,
            top: y(tick) - 20,
            width: left - 20,
            height: 40,
            alignItems: "center",
            justifyContent: "flex-end",
            fontSize: 30,
            color: BRAND.secondary,
          }}
        >
          {tick}
        </div>
      ))}
      {years.map((label) => (
        <div
          key={label.year}
          style={{
            display: "flex",
            position: "absolute",
            left: label.x - 50,
            top: top + height + 24,
            width: 100,
            justifyContent: "center",
            fontSize: 30,
            color: BRAND.secondary,
          }}
        >
          {label.year}
        </div>
      ))}
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 0,
          top: y(points[last].total) - 90,
          fontSize: 56,
          fontWeight: 700,
          color: BRAND.text,
        }}
      >
        {points[last].total}
      </div>
    </div>
  );
}

function StylesChart(props: ChartProps) {
  return <ColorRanking items={props.about.topStyles} />;
}

function ArtistsChart(props: ChartProps) {
  const { topArtists, total } = props.about;
  const counted = topArtists.reduce((sum, artist) => sum + artist.count, 0);

  return (
    <ColorRanking items={topArtists} rest={Math.max(0, total - counted)} />
  );
}

function DecadesChart(props: ChartProps) {
  const { decades, topDecade, total } = props.about;
  const { t } = props;
  if (!topDecade) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 60 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", fontSize: 36, color: BRAND.secondary }}>
          {t.topDecade}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 140,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            color: BRAND.salmon,
          }}
        >
          {t.decade(topDecade.decade)}
        </div>
        <div style={{ display: "flex", fontSize: 36, color: BRAND.text }}>
          {t.decadeShare(
            topDecade.count,
            Math.round((topDecade.count / total) * 100),
          )}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          width: WIDTH,
          height: 600,
          gap: 12,
        }}
      >
        {decades.map(({ decade, count }) => {
          const isTop = decade === topDecade.decade;
          const color = isTop ? BRAND.salmon : BRAND.secondary;

          return (
            <div
              key={decade}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flexGrow: 1,
                flexBasis: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  height: 50,
                  fontSize: 32,
                  fontWeight: 700,
                  color,
                }}
              >
                {count > 0 ? count : ""}
              </div>
              <div
                style={{
                  width: "100%",
                  maxWidth: 110,
                  height: Math.max(4, (count / topDecade.count) * 490),
                  borderRadius: "10px 10px 0 0",
                  background: isTop ? BRAND.salmon : "#48484a",
                }}
              />
              <div
                style={{
                  display: "flex",
                  marginTop: 14,
                  fontSize: 30,
                  fontWeight: isTop ? 700 : 400,
                  color,
                }}
              >
                {decade}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CountriesChart(props: ChartProps) {
  const width = WIDTH + MARGIN * 2;
  const height = 540;
  const world = drawWorld(props.about.countries, width, height);
  const names = regionNames(props.intl);
  const map = toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" stroke="${BRAND.background}">`,
      ...world.land.map(
        (d) => `<path d="${d}" fill="${BRAND.line}" stroke-width="1"/>`,
      ),
      ...world.places.map(
        ({ d, ratio }) =>
          `<path d="${d}" fill="${BRAND.salmon}" fill-opacity="${0.3 + 0.6 * ratio}" stroke-width="1"/>`,
      ),
      ...world.places.map(
        ({ x, y, ratio }) =>
          `<circle cx="${x}" cy="${y}" r="${11 + 9 * ratio}" fill="${BRAND.wine}" stroke-width="3"/>`,
      ),
      "</svg>",
    ].join(""),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      <img
        src={map}
        width={width}
        height={height}
        alt=""
        style={{ marginLeft: -MARGIN }}
      />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        {world.ranking.slice(0, 10).map(({ code, count }) => (
          <div
            key={code}
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: 410,
              padding: "12px 0",
              borderTop: `2px solid ${BRAND.line}`,
              fontSize: 32,
              lineHeight: 1.2,
              color: BRAND.text,
            }}
          >
            <div
              style={{
                display: "block",
                maxWidth: 345,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {names.of(code) ?? code}
            </div>
            <div style={{ display: "flex", fontWeight: 700 }}>{count}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const COMPONENTS: Record<Chart, (props: ChartProps) => React.ReactNode> = {
  summary: SummaryChart,
  value: ValueChart,
  growth: GrowthChart,
  styles: StylesChart,
  decades: DecadesChart,
  artists: ArtistsChart,
  countries: CountriesChart,
};

function getNote(chart: Chart, about: About, t: Dictionary) {
  switch (chart) {
    case "value":
      return t.valueNote;
    case "growth":
      return t.records(about.total);
    case "styles":
      return t.stylesNote;
    case "artists":
      return t.artistsNote(about.artistCount);
    case "countries":
      return t.countriesNote(about.countries.length, about.countryRecords);
  }
}

function Story(
  props: React.PropsWithChildren<{
    title: string;
    titleSize?: number;
    note?: string;
    footer: string;
    avatar?: string;
    fill?: boolean;
  }>,
) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: BRAND.background,
        padding: `250px ${MARGIN}px`,
      }}
    >
      <StoryHeader
        title={props.title}
        titleSize={props.titleSize}
        note={props.note}
      />
      {!props.fill && <div style={{ flexShrink: 0, height: 60 }} />}
      {props.children}
      {!props.fill && <div style={{ flexGrow: 1 }} />}
      <ImageFooter text={props.footer} size={40} avatar={props.avatar} />
    </div>
  );
}

export function ChartStoryImage(props: {
  chart: Chart;
  about: About;
  locale: Locale;
  avatar?: string;
}) {
  const t = getDictionary(props.locale);
  const Component = COMPONENTS[props.chart];

  return (
    <Story
      title={t[props.chart]}
      note={getNote(props.chart, props.about, t)}
      footer={t.appDescription}
      avatar={props.avatar}
    >
      <Component about={props.about} t={t} intl={INTL_LOCALES[props.locale]} />
    </Story>
  );
}

function OverviewLabel(props: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        marginBottom: 16,
        fontSize: 28,
        fontWeight: 700,
        color: BRAND.secondary,
      }}
    >
      {props.children}
    </div>
  );
}

function OverviewGrowth(props: {
  points: About["growth"];
  width: number;
  height: number;
}) {
  const { points } = props;
  const last = points.length - 1;
  const max = points[last].total || 1;
  const pad = 12;
  const x = (index: number) => pad + (index / last) * (props.width - pad * 2);
  const y = (total: number) =>
    pad + (1 - total / max) * (props.height - pad * 2);
  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.total).toFixed(1)}`,
    )
    .join(" ");
  const chart = toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${props.width}" height="${props.height}">`,
      `<path d="${line} L${x(last)},${props.height} L${x(0)},${props.height} Z" fill="${BRAND.salmon}" fill-opacity="0.14"/>`,
      `<path d="${line}" fill="none" stroke="${BRAND.salmon}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
      `<circle cx="${x(last)}" cy="${y(points[last].total)}" r="10" fill="${BRAND.salmon}" stroke="${BRAND.background}" stroke-width="4"/>`,
      "</svg>",
    ].join(""),
  );

  return <img src={chart} width={props.width} height={props.height} alt="" />;
}

function OverviewRanking(props: {
  title: string;
  items: { name: string; count: number }[];
  color?: string;
  sign?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 420 }}>
      <OverviewLabel>{props.title}</OverviewLabel>
      {props.items.slice(0, 3).map((item, index) => (
        <div
          key={item.name}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "10px 0",
            borderTop: `2px solid ${BRAND.line}`,
            fontSize: 30,
            lineHeight: 1.2,
            color: BRAND.text,
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              flexShrink: 0,
              borderRadius: 8,
              background: props.color ?? RANKING_COLORS[index],
            }}
          />
          <div
            style={{
              display: "block",
              flexGrow: 1,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.name}
          </div>
          <div style={{ display: "flex", fontWeight: 700 }}>
            {`${props.sign ?? ""}${item.count}`}
          </div>
        </div>
      ))}
    </div>
  );
}

function Gain(props: { value?: number; size: number }) {
  if (!props.value) return null;

  return (
    <div
      style={{
        display: "flex",
        fontSize: props.size,
        fontWeight: 700,
        color: BRAND.salmon,
      }}
    >
      {`+${props.value}`}
    </div>
  );
}

export function AboutStoryImage(props: {
  about: Pick<
    About,
    "growth" | "topStyles" | "topArtists" | "countries" | "countryRecords"
  >;
  figures: Figure[];
  period?: string;
  locale: Locale;
  avatar?: string;
}) {
  const t = getDictionary(props.locale);
  const { about } = props;
  const [total, ...figures] = props.figures;
  const sign = props.period && "+";
  const mapWidth = 490;
  const mapHeight = 280;
  const names = regionNames(INTL_LOCALES[props.locale]);
  const world = drawWorld(about.countries, mapWidth, mapHeight);
  const map = toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${mapWidth}" height="${mapHeight}" stroke="${BRAND.background}">`,
      ...world.land.map(
        (d) => `<path d="${d}" fill="${BRAND.line}" stroke-width="1"/>`,
      ),
      ...world.places.map(
        ({ d, ratio }) =>
          `<path d="${d}" fill="${BRAND.salmon}" fill-opacity="${0.3 + 0.6 * ratio}" stroke-width="1"/>`,
      ),
      "</svg>",
    ].join(""),
  );

  return (
    <Story
      title={t.about}
      note={props.period && t.changedIn(props.period)}
      footer={t.appDescription}
      avatar={props.avatar}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 56 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 20 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 170,
                  fontWeight: 700,
                  lineHeight: 1,
                  letterSpacing: "-0.04em",
                  color: BRAND.salmon,
                }}
              >
                {total.value}
              </div>
              <Gain value={total.gain} size={56} />
            </div>
            <div style={{ display: "flex", fontSize: 36, color: BRAND.text }}>
              {total.label}
            </div>
          </div>
          {about.growth.length > 1 && (
            <OverviewGrowth points={about.growth} width={400} height={180} />
          )}
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            rowGap: 32,
            columnGap: 40,
          }}
        >
          {figures.map((figure) => (
            <div
              key={figure.label}
              style={{ display: "flex", flexDirection: "column", width: 266 }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 48,
                  fontWeight: 700,
                  color: BRAND.text,
                }}
              >
                {figure.value}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    flexShrink: figure.gain ? 0 : 1,
                    fontSize: 26,
                    color: BRAND.secondary,
                  }}
                >
                  {figure.label}
                </div>
                <Gain value={figure.gain} size={26} />
              </div>
            </div>
          ))}
        </div>
        {(about.topStyles.length > 0 || about.topArtists.length > 0) && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            {about.topStyles.length > 0 && (
              <OverviewRanking
                title={t.styles}
                items={about.topStyles}
                sign={sign}
              />
            )}
            {about.topArtists.length > 0 && (
              <OverviewRanking
                title={t.artists}
                items={about.topArtists}
                sign={sign}
              />
            )}
          </div>
        )}
        {about.countries.length > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <img
              src={map}
              width={mapWidth}
              height={mapHeight}
              alt=""
              style={{ marginLeft: -92 }}
            />
            <OverviewRanking
              title={t.countriesNote(
                about.countries.length,
                about.countryRecords,
              )}
              items={world.ranking.map(({ code, count }) => ({
                name: names.of(code) ?? code,
                count,
              }))}
              color={BRAND.salmon}
              sign={sign}
            />
          </div>
        )}
      </div>
    </Story>
  );
}

const FULL_MOSAIC = 9;
const LIST_STORY_COVERS = 12;

function Mosaic(props: { covers: (string | undefined)[] }) {
  const gap = 20;
  const columns = Math.min(3, Math.ceil(Math.sqrt(props.covers.length)));
  const size = Math.floor((WIDTH - gap * (columns - 1)) / columns);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", width: WIDTH, gap }}>
      {props.covers.map((cover, index) => (
        <Cover key={index} src={cover} size={size} />
      ))}
    </div>
  );
}

function FadingMosaic(props: { covers: (string | undefined)[] }) {
  const margin = 40;

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        flexGrow: 1,
        flexBasis: 0,
        overflow: "hidden",
        margin: `${margin}px -${MARGIN}px 0`,
      }}
    >
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: margin,
          left: MARGIN,
        }}
      >
        <Mosaic covers={props.covers} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: 600,
          background: `linear-gradient(to bottom, ${BRAND.background}00, ${BRAND.background} 92%)`,
        }}
      />
    </div>
  );
}

function WeekGrid(props: { covers: (string | undefined)[]; weeks: number }) {
  const gap = 12;
  const columns = 7;
  const size = Math.floor((WIDTH - gap * (columns - 1)) / columns);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", width: WIDTH, gap }}>
      {Array.from({ length: props.weeks }, (_, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: size,
            height: size,
            border: `1px solid ${BRAND.salmon}`,
            fontSize: 40,
            color: BRAND.salmon,
          }}
        >
          {index < props.covers.length ? (
            <Cover
              src={props.covers[index]}
              size={size - 18}
              style={{ borderRadius: 0 }}
            />
          ) : (
            "?"
          )}
        </div>
      ))}
    </div>
  );
}

function ListStoryImage(props: {
  title: string;
  note: string;
  footer: string;
  covers: (string | undefined)[];
  weeks?: number;
  avatar?: string;
}) {
  const hasMore = !props.weeks && props.covers.length > FULL_MOSAIC;

  return (
    <Story
      title={props.title}
      titleSize={props.weeks && 74}
      note={props.note}
      footer={props.footer}
      avatar={props.avatar}
      fill={hasMore}
    >
      {props.weeks ? (
        <WeekGrid covers={props.covers} weeks={props.weeks} />
      ) : hasMore ? (
        <FadingMosaic covers={props.covers} />
      ) : (
        <Mosaic covers={props.covers} />
      )}
    </Story>
  );
}

export async function createListStory(props: {
  title: string;
  note: string;
  locale: Locale;
  covers: (string | undefined)[];
  weeks?: number;
  filename: string;
}) {
  const [fonts, avatar, covers] = await Promise.all([
    loadFonts(),
    loadAvatar(),
    Promise.all(
      props.covers.slice(0, props.weeks ?? LIST_STORY_COVERS).map(loadImage),
    ),
  ]);

  return createCachedImage(
    <ListStoryImage
      title={props.title}
      note={props.note}
      footer={getDictionary(props.locale).appDescription}
      covers={covers}
      weeks={props.weeks}
      avatar={avatar}
    />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Content-Disposition": `inline; filename="${props.filename}-story.png"`,
      },
    },
  );
}
