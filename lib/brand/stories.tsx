/* eslint-disable @next/next/no-img-element */

import { type About, type Chart, type Figure } from "@/lib/about";
import { type Dictionary, getDictionary } from "@/lib/i18n";
import { INTL_LOCALES, type Locale } from "@/lib/i18n/config";
import { drawGrowth } from "@/lib/utils";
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

function GenresChart(props: ChartProps) {
  return <ColorRanking items={props.about.topStyles} />;
}

function ArtistsChart(props: ChartProps) {
  const { topArtists, total } = props.about;
  const counted = topArtists.reduce((sum, artist) => sum + artist.count, 0);

  return (
    <ColorRanking items={topArtists} rest={Math.max(0, total - counted)} />
  );
}

function ColumnsChart(props: {
  title: string;
  total: number;
  items: { name: string; tick: string; count: number; top: boolean }[];
  t: Dictionary;
}) {
  const { t } = props;
  const top = props.items.find((item) => item.top);
  if (!top) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 60 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", fontSize: 36, color: BRAND.secondary }}>
          {props.title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 140,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            color: BRAND.accentOnDark,
          }}
        >
          {top.name}
        </div>
        <div style={{ display: "flex", fontSize: 36, color: BRAND.text }}>
          {t.collectionShare(
            top.count,
            Math.round((top.count / props.total) * 100),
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
        {props.items.map(({ tick, count, top: isTop }) => {
          const color = isTop ? BRAND.accentOnDark : BRAND.secondary;

          return (
            <div
              key={tick}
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
                  height: Math.max(4, (count / top.count) * 490),
                  borderRadius: "10px 10px 0 0",
                  background: isTop ? BRAND.accentOnDark : "#48484a",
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
                {tick}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DecadesChart(props: ChartProps) {
  const { about, t } = props;

  return (
    <ColumnsChart
      title={t.topDecade}
      total={about.total}
      items={about.decades.map(({ decade, count }) => ({
        name: t.decade(decade),
        tick: String(decade),
        count,
        top: decade === about.topDecade?.decade,
      }))}
      t={t}
    />
  );
}

function FormatsChart(props: ChartProps) {
  const { about, t } = props;

  return (
    <ColumnsChart
      title={t.topFormat}
      total={about.total}
      items={about.topFormats.map(({ name, count }, index) => ({
        name,
        tick: name,
        count,
        top: index === 0,
      }))}
      t={t}
    />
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
          `<path d="${d}" fill="${BRAND.accentOnDark}" fill-opacity="${0.3 + 0.6 * ratio}" stroke-width="1"/>`,
      ),
      ...world.places.map(
        ({ x, y, ratio }) =>
          `<circle cx="${x}" cy="${y}" r="${11 + 9 * ratio}" fill="${BRAND.accent}" stroke-width="3"/>`,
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
  genres: GenresChart,
  decades: DecadesChart,
  artists: ArtistsChart,
  formats: FormatsChart,
  countries: CountriesChart,
};

function getNote(chart: Chart, about: About, t: Dictionary) {
  switch (chart) {
    case "genres":
      return t.genresNote;
    case "artists":
      return t.artistsNote(about.artistCount);
    case "formats":
      return t.formatsNote;
    case "countries":
      return t.countriesNote(about.countries.length, about.countryRecords);
  }
}

function Story(
  props: React.PropsWithChildren<{
    title?: string;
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
      {props.title && <StoryHeader title={props.title} note={props.note} />}
      {props.title && !props.fill && (
        <div style={{ flexShrink: 0, height: 60 }} />
      )}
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
  const growth = drawGrowth(points, props.width, props.height, 12);
  const chart = toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${props.width}" height="${props.height}">`,
      `<path d="${growth.area}" fill="${BRAND.accentOnDark}" fill-opacity="0.14"/>`,
      `<path d="${growth.line}" fill="none" stroke="${BRAND.accentOnDark}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
      `<circle cx="${growth.end.x}" cy="${growth.end.y}" r="10" fill="${BRAND.accentOnDark}" stroke="${BRAND.background}" stroke-width="4"/>`,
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
        color: BRAND.accentOnDark,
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
  name?: string;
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
          `<path d="${d}" fill="${BRAND.accentOnDark}" fill-opacity="${0.3 + 0.6 * ratio}" stroke-width="1"/>`,
      ),
      "</svg>",
    ].join(""),
  );

  return (
    <Story
      title={t.about(props.name)}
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
                  color: BRAND.accentOnDark,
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
                title={t.genres}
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
              color={BRAND.accentOnDark}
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

export type Month = { label: string; weeks: number; count: number };

const MONTH_COLORS = [
  "#ff5a52",
  "#3ad1e6",
  "#ffd60a",
  "#a77bff",
  "#4cd964",
  "#ff8fcf",
  "#4c8dff",
  "#ff9f0a",
  "#1fb89a",
  "#e14bd8",
  "#b8e335",
  "#d1d1d6",
];
const WEEK_COLUMNS = 8;
const WEEK_GAP = 12;
const WEEK_SIZE = Math.floor(
  (WIDTH - WEEK_GAP * (WEEK_COLUMNS - 1)) / WEEK_COLUMNS,
);
const WEEK_SQUARE: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: WEEK_SIZE,
  height: WEEK_SIZE,
  fontWeight: 700,
};

function WeeksChallenge(props: {
  title: string;
  subtitle?: string;
  note: string;
  covers: (string | undefined)[];
  months: Month[];
}) {
  let week = 0;
  let filled = 0;
  const months = props.months.map((month, index) => ({
    ...month,
    color: MONTH_COLORS[index],
    extra: Math.max(0, month.count - month.weeks),
  }));
  const squares = months.flatMap(({ label, color, weeks, count, extra }) => [
    <div
      key={label}
      style={{
        ...WEEK_SQUARE,
        flexDirection: "column",
        fontSize: 32,
        color: BRAND.background,
        background: color,
      }}
    >
      {label.toUpperCase()}
      {extra > 0 && <span style={{ fontSize: 24 }}>{`+${extra}`}</span>}
    </div>,
    ...Array.from({ length: weeks }, (_, index) => {
      week++;

      return (
        <div
          key={week}
          style={{
            ...WEEK_SQUARE,
            fontSize: 38,
            color,
            background: index < count ? color : `${color}30`,
          }}
        >
          {index < count ? (
            <Cover
              src={props.covers[filled++]}
              size={WEEK_SIZE - 10}
              style={{ borderRadius: 0 }}
            />
          ) : (
            week
          )}
        </div>
      );
    }),
  ]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: WIDTH,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 118,
          fontWeight: 700,
          lineHeight: 1,
          whiteSpace: "nowrap",
          color: BRAND.background,
          WebkitTextStrokeWidth: 6,
          WebkitTextStrokeColor: BRAND.text,
        }}
      >
        {props.title.toUpperCase()}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 18,
          fontSize: 48,
          fontWeight: 700,
          letterSpacing: "0.2em",
          marginRight: "-0.2em",
          color: BRAND.text,
        }}
      >
        {props.subtitle?.toUpperCase()}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 16,
          fontSize: 34,
          color: BRAND.secondary,
        }}
      >
        {props.note}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          width: WIDTH,
          gap: WEEK_GAP,
          marginTop: 44,
        }}
      >
        {squares}
      </div>
    </div>
  );
}

function ListStoryImage(props: {
  title: string;
  subtitle?: string;
  note: string;
  footer: string;
  covers: (string | undefined)[];
  months?: Month[];
  avatar?: string;
}) {
  const hasMore = !props.months && props.covers.length > FULL_MOSAIC;

  return (
    <Story
      title={props.months ? undefined : props.title}
      note={props.note}
      footer={props.footer}
      avatar={props.avatar}
      fill={hasMore}
    >
      {props.months ? (
        <WeeksChallenge
          title={props.title}
          subtitle={props.subtitle}
          note={props.note}
          covers={props.covers}
          months={props.months}
        />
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
  subtitle?: string;
  note: string;
  locale: Locale;
  covers: (string | undefined)[];
  months?: Month[];
  filename: string;
}) {
  const [fonts, avatar, covers] = await Promise.all([
    loadFonts(),
    loadAvatar(),
    Promise.all(
      (props.months
        ? props.covers
        : props.covers.slice(0, LIST_STORY_COVERS)
      ).map(loadImage),
    ),
  ]);

  return createCachedImage(
    <ListStoryImage
      title={props.title}
      subtitle={props.subtitle}
      note={props.note}
      footer={getDictionary(props.locale).appDescription}
      covers={covers}
      months={props.months}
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
