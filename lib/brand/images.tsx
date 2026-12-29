/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import Cassette, { CASSETTE_RATIO } from "@/components/Cassette";

import { RETRY, type Revalidate } from "@/lib/discogs";
import type { Media } from "@/lib/utils";

import {
  BRAND,
  iconDataUri,
  MASKABLE_SCALE,
  recordDataUri,
  SMALL_ICON,
} from "./icon";
import { APP_NAME, SITE_HOST } from "./app";

export const SHARE_SIZE = { width: 1200, height: 630 };
export const STORY_SIZE = { width: 1080, height: 1920 };

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700 }[]>;

export function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "lib/brand/fonts/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "lib/brand/fonts/Geist-Bold.ttf")),
  ]).then(([regular, bold]) => [
    { name: "Geist", data: regular, weight: 400 },
    { name: "Geist", data: bold, weight: 700 },
  ]);

  return fonts;
}

async function fetchImage(url: string, revalidate: Revalidate) {
  try {
    const response = await fetch(url, { next: { revalidate } });
    if (!response.ok) return undefined;

    const type = response.headers.get("content-type") ?? "image/jpeg";
    const data = Buffer.from(await response.arrayBuffer()).toString("base64");
    return `data:${type};base64,${data}`;
  } catch {
    return undefined;
  }
}

export async function loadImage(url?: string) {
  if (!url) return undefined;

  return (await fetchImage(url, false)) ?? fetchImage(url, RETRY);
}

export function createCachedImage(
  ...args: ConstructorParameters<typeof ImageResponse>
) {
  const image = new ImageResponse(...args);
  image.headers.delete("Cache-Control");

  return image;
}

function Wordmark(props: { size: number; accent?: string; color?: string }) {
  const dot = APP_NAME.endsWith(".");

  return (
    <div
      style={{
        display: "flex",
        fontSize: props.size,
        fontWeight: 700,
        letterSpacing: "-0.03em",
        color: props.color ?? BRAND.text,
        lineHeight: 1,
      }}
    >
      <span>{dot ? APP_NAME.slice(0, -1) : APP_NAME}</span>
      {dot && (
        <span style={{ color: props.accent ?? BRAND.accentOnDark }}>.</span>
      )}
    </div>
  );
}

export async function createIcon(
  size: number,
  options: { maskable?: boolean } = {},
) {
  const scale = options.maskable ? MASKABLE_SCALE : 1;
  const unit = (size / 512) * scale;
  const fontSize = Math.min(92, 720 / APP_NAME.length) * unit;

  return new ImageResponse(
    <div style={{ display: "flex", width: size, height: size }}>
      <img src={iconDataUri(size, options)} width={size} height={size} alt="" />
      {size > SMALL_ICON && (
        <div
          style={{
            position: "absolute",
            top: size / 2 + 142 * unit - fontSize / 2,
            left: 0,
            display: "flex",
            justifyContent: "center",
            width: size,
          }}
        >
          <Wordmark size={fontSize} color={BRAND.onAccent} />
        </div>
      )}
    </div>,
    { width: size, height: size, fonts: await loadFonts() },
  );
}

function Host(props: { size: number; color?: string }) {
  if (!SITE_HOST) return null;

  return (
    <div
      style={{
        display: "flex",
        fontSize: props.size,
        fontWeight: 700,
        color: props.color ?? BRAND.accentOnDark,
      }}
    >
      {SITE_HOST}
    </div>
  );
}

export function Cover(props: {
  src?: string;
  size: number;
  style?: React.CSSProperties;
}) {
  const style: React.CSSProperties = {
    borderRadius: Math.round(props.size * 0.02),
    ...props.style,
  };

  return props.src ? (
    <img
      src={props.src}
      width={props.size}
      height={props.size}
      alt=""
      style={{ objectFit: "cover", ...style }}
    />
  ) : (
    <div
      style={{
        width: props.size,
        height: props.size,
        background: BRAND.accent,
        ...style,
      }}
    />
  );
}

export function SiteShareImage(props: {
  subtitle: string;
  count: string;
  avatar?: string;
  covers: string[];
}) {
  const covers = props.covers.slice(0, 5).toReversed();

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        background: BRAND.background,
        padding: "0 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 560,
          gap: 18,
        }}
      >
        {props.avatar && (
          <img
            src={props.avatar}
            width={96}
            height={96}
            style={{ borderRadius: 48, marginBottom: 12 }}
            alt=""
          />
        )}
        <Wordmark size={112} />
        <div style={{ display: "flex", fontSize: 38, color: BRAND.secondary }}>
          {props.subtitle}
        </div>
        <div
          style={{ display: "flex", fontSize: 30, color: BRAND.accentOnDark }}
        >
          {props.count}
        </div>
        <Host size={30} />
      </div>
      <div
        style={{
          display: "flex",
          position: "relative",
          width: 520,
          height: 630,
        }}
      >
        {covers.map((cover, index) => {
          const step = index - (covers.length - 1) / 2;
          return (
            <Cover
              key={index}
              src={cover}
              size={280}
              style={{
                position: "absolute",
                left: 120 + step * 70,
                top: 170 + Math.abs(step) * 14,
                transform: `rotate(${step * 7}deg)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export interface RecordImageProps {
  title: string;
  artist: string;
  meta: string;
  footer: string;
  cover?: string;
  color?: string;
  media: Media;
  date?: string;
  fields?: { label: string; value: string }[];
}

const SLEEVE_RATIO = 1.52;

function Sleeve(props: {
  record: RecordImageProps;
  cover: number;
  background?: string;
}) {
  const { cover } = props;
  const { media } = props.record;
  const vinyl = Math.round(cover * 0.95);
  const label = Math.round(vinyl * 0.36);
  const hole = Math.round(vinyl * 0.05);
  const center = cover - cover * 0.095;

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: cover * SLEEVE_RATIO,
        height: cover,
      }}
    >
      {media === "cassette" && (
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: cover * SLEEVE_RATIO - vinyl * CASSETTE_RATIO,
            top: (cover - vinyl) / 2,
          }}
        >
          <Cassette
            height={vinyl}
            color={props.record.color}
            accent={BRAND.accent}
          />
        </div>
      )}
      {(media === "vinyl" || media === "cd") && (
        <img
          src={recordDataUri(
            vinyl,
            BRAND.accent,
            props.record.color,
            media === "cd",
          )}
          width={vinyl}
          height={vinyl}
          alt=""
          style={{
            position: "absolute",
            left: center - vinyl / 2,
            top: (cover - vinyl) / 2,
          }}
        />
      )}
      {media === "vinyl" && props.record.cover && (
        <img
          src={props.record.cover}
          width={label}
          height={label}
          alt=""
          style={{
            position: "absolute",
            left: center - label / 2,
            top: (cover - label) / 2,
            borderRadius: label / 2,
            objectFit: "cover",
          }}
        />
      )}
      {media === "vinyl" && props.record.cover && (
        <div
          style={{
            position: "absolute",
            left: center - hole / 2,
            top: (cover - hole) / 2,
            width: hole,
            height: hole,
            borderRadius: hole / 2,
            background: props.background ?? BRAND.background,
          }}
        />
      )}
      <Cover
        src={props.record.cover}
        size={cover}
        style={{ position: "absolute", left: 0, top: 0 }}
      />
    </div>
  );
}

function RecordTitle(props: { record: RecordImageProps; size: number }) {
  const { record, size } = props;
  const secondary = BRAND.secondary;
  const title = Math.round(record.title.length > 40 ? size * 0.82 : size);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: Math.round(size / 4),
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: title,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: "-0.02em",
          color: BRAND.text,
          maxHeight: Math.ceil(title * 1.08 * 3),
          overflow: "hidden",
        }}
      >
        {record.title}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: Math.round(size * 0.64),
          color: BRAND.accentOnDark,
        }}
      >
        {record.artist}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: Math.round(size * 0.46),
          color: secondary,
        }}
      >
        {record.meta}
      </div>
      {record.date && (
        <div
          style={{
            display: "flex",
            fontSize: Math.round(size * 0.46),
            color: secondary,
          }}
        >
          {record.date}
        </div>
      )}
      {record.fields?.map((field) => (
        <div
          key={field.label}
          style={{
            display: "flex",
            gap: Math.round(size * 0.12),
            fontSize: Math.round(size * 0.46),
            color: secondary,
          }}
        >
          <span style={{ flexShrink: 0 }}>{field.label}</span>
          <span
            style={{
              display: "block",
              minWidth: 0,
              fontWeight: 700,
              color: BRAND.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {field.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function StoryHeader(props: { title: string; note?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        style={{
          display: "flex",
          fontSize: 80,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: "-0.02em",
          color: BRAND.text,
        }}
      >
        {props.title}
      </div>
      {props.note && (
        <div style={{ display: "flex", fontSize: 36, color: BRAND.secondary }}>
          {props.note}
        </div>
      )}
    </div>
  );
}

export function ImageFooter(props: {
  text: string;
  size: number;
  avatar?: string;
}) {
  const small = Math.round(props.size * 0.6);
  const gap = Math.round(props.size * 0.25);
  const lines = SITE_HOST ? 2 : 1;
  const avatar = props.size + lines * (Math.round(small * 1.3) + gap);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: props.size }}>
      <div
        style={{
          height: 2,
          background: BRAND.line,
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: Math.round(props.size * 0.5),
        }}
      >
        {props.avatar && (
          <img
            src={props.avatar}
            width={avatar}
            height={avatar}
            alt=""
            style={{ borderRadius: avatar / 2, objectFit: "cover" }}
          />
        )}
        <div style={{ display: "flex", flexDirection: "column", gap }}>
          <Wordmark size={props.size} />
          <div
            style={{
              display: "flex",
              fontSize: small,
              color: BRAND.secondary,
            }}
          >
            {props.text}
          </div>
          <Host size={small} />
        </div>
      </div>
    </div>
  );
}

function Caption(props: {
  text: string;
  size: number;
  color: string;
  weight?: number;
}) {
  return (
    <div
      style={{
        display: "block",
        fontSize: props.size,
        fontWeight: props.weight ?? 400,
        lineHeight: 1.25,
        color: props.color,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      {props.text}
    </div>
  );
}

const STORY_WIDTH = 880;

function RecentGrid(props: {
  records: RecordImageProps[];
  columns: number;
  gap: number;
}) {
  const { columns } = props;
  const cover = Math.floor(
    (STORY_WIDTH - props.gap * (columns - 1)) / columns / SLEEVE_RATIO,
  );
  const width = Math.floor(cover * SLEEVE_RATIO);
  const scale = Math.min(1, width / 350);
  const gap = Math.floor((STORY_WIDTH - width * columns) / (columns - 1));

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        width: STORY_WIDTH,
        columnGap: gap,
        rowGap: Math.round(40 * scale),
      }}
    >
      {props.records.map((record, index) => (
        <div
          key={index}
          style={{ display: "flex", flexDirection: "column", width }}
        >
          <div
            style={{ display: "flex", marginBottom: Math.round(16 * scale) }}
          >
            <Sleeve record={record} cover={cover} />
          </div>
          <Caption
            text={record.title}
            size={Math.round(24 * scale)}
            weight={700}
            color={BRAND.text}
          />
          <Caption
            text={record.artist}
            size={Math.round(22 * scale)}
            color={BRAND.accentOnDark}
          />
          {record.meta && (
            <Caption
              text={record.meta}
              size={Math.round(20 * scale)}
              color={BRAND.secondary}
            />
          )}
          {record.date && (
            <Caption
              text={record.date}
              size={Math.round(20 * scale)}
              color={BRAND.secondary}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function StoryRecord(props: {
  record: RecordImageProps;
  cover: number;
  size: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
      <Sleeve record={props.record} cover={props.cover} />
      <RecordTitle record={props.record} size={props.size} />
    </div>
  );
}

function RecentRows(props: {
  records: RecordImageProps[];
  cover: number;
  gap: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: props.gap }}>
      {props.records.map((record, index) => (
        <div
          key={index}
          style={{ display: "flex", alignItems: "center", gap: 36 }}
        >
          <Sleeve record={record} cover={props.cover} />
          <div style={{ display: "flex", flex: 1, minWidth: 0 }}>
            <RecordTitle record={record} size={40} />
          </div>
        </div>
      ))}
    </div>
  );
}

function RecentContent(props: { records: RecordImageProps[] }) {
  const { records } = props;
  const isLong = (record: RecordImageProps) => record.title.length > 40;

  if (records.length === 1) {
    return (
      <StoryRecord
        record={records[0]}
        cover={isLong(records[0]) ? 440 : 520}
        size={64}
      />
    );
  }

  if (records.length === 2) {
    return <RecentRows records={records} cover={340} gap={80} />;
  }

  if (records.length === 3) {
    return <RecentRows records={records} cover={280} gap={56} />;
  }

  if (records.length === 4) {
    return <RecentGrid records={records} columns={2} gap={40} />;
  }

  return <RecentGrid records={records} columns={3} gap={20} />;
}

export function RecentStoryImage(props: {
  title: string;
  records: RecordImageProps[];
  avatar?: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        background: BRAND.background,
        padding: "250px 100px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 60,
          marginBottom: 60,
        }}
      >
        <StoryHeader title={props.title} />
        <RecentContent records={props.records} />
      </div>
      <ImageFooter
        text={props.records[0].footer}
        size={40}
        avatar={props.avatar}
      />
    </div>
  );
}
