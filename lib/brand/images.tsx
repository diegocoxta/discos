/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import type { Revalidate } from "@/lib/discogs";

import {
  BRAND,
  getRecordPalette,
  type RecordPalette,
  recordDataUri,
} from "./icon";
import { APP_NAME, SITE_HOST } from "./app";

export const SHARE_SIZE = { width: 1200, height: 630 };
export const STORY_SIZE = { width: 1080, height: 1920 };

const RETRY = 3600;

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

function Wordmark(props: { size: number; accent?: string }) {
  const dot = APP_NAME.endsWith(".");

  return (
    <div
      style={{
        display: "flex",
        fontSize: props.size,
        fontWeight: 700,
        letterSpacing: "-0.03em",
        color: BRAND.text,
        lineHeight: 1,
      }}
    >
      <span>{dot ? APP_NAME.slice(0, -1) : APP_NAME}</span>
      {dot && <span style={{ color: props.accent ?? BRAND.salmon }}>.</span>}
    </div>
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
        color: props.color ?? BRAND.salmon,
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
        background: BRAND.wine,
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
        <div style={{ display: "flex", fontSize: 30, color: BRAND.salmon }}>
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
      <img
        src={recordDataUri(vinyl, BRAND.wine, props.record.color)}
        width={vinyl}
        height={vinyl}
        alt=""
        style={{
          position: "absolute",
          left: center - vinyl / 2,
          top: (cover - vinyl) / 2,
        }}
      />
      {props.record.cover && (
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
      {props.record.cover && (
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

function RecordTitle(props: {
  record: RecordImageProps;
  size: number;
  palette?: RecordPalette;
}) {
  const { record, size } = props;
  const secondary = props.palette?.secondary ?? BRAND.secondary;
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
          color: props.palette?.accent ?? BRAND.salmon,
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
  palette?: RecordPalette;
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
          background: props.palette?.line ?? BRAND.line,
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
          <Wordmark size={props.size} accent={props.palette?.accent} />
          <div
            style={{
              display: "flex",
              fontSize: small,
              color: props.palette?.secondary ?? BRAND.secondary,
            }}
          >
            {props.text}
          </div>
          <Host size={small} color={props.palette?.accent} />
        </div>
      </div>
    </div>
  );
}

export function RecordStoryImage(
  props: RecordImageProps & { avatar?: string },
) {
  const palette = getRecordPalette(props.color);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        background: palette?.background ?? BRAND.background,
        padding: "250px 100px",
      }}
    >
      <StoryRecord
        record={props}
        cover={props.title.length > 40 ? 440 : 520}
        size={64}
        palette={palette}
      />
      <ImageFooter
        text={props.footer}
        size={40}
        avatar={props.avatar}
        palette={palette}
      />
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
            color={BRAND.salmon}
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
  palette?: RecordPalette;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
      <Sleeve
        record={props.record}
        cover={props.cover}
        background={props.palette?.background}
      />
      <RecordTitle
        record={props.record}
        size={props.size}
        palette={props.palette}
      />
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

export function RecordShareImage(props: RecordImageProps) {
  const palette = getRecordPalette(props.color);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        background: palette?.background ?? BRAND.background,
        padding: "0 70px",
      }}
    >
      <Sleeve record={props} cover={420} background={palette?.background} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 420,
          height: 470,
          marginLeft: 2,
        }}
      >
        <RecordTitle record={props} size={56} palette={palette} />
        <ImageFooter text={props.footer} size={40} palette={palette} />
      </div>
    </div>
  );
}

export function SplashImage(props: { width: number; height: number }) {
  const { width, height } = props;
  const unit = Math.min(width, height);
  const record = Math.round(Math.min(unit * 1.3, (height * 0.32) / 0.38));
  const title = Math.round(unit * 0.16);
  const recordTop = height - record * 0.38;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
        background: BRAND.background,
        paddingTop: Math.round((recordTop - title) / 2),
      }}
    >
      <Wordmark size={title} />
      <img
        src={recordDataUri(record, BRAND.wine)}
        width={record}
        height={record}
        alt=""
        style={{
          position: "absolute",
          left: (width - record) / 2,
          top: recordTop,
        }}
      />
    </div>
  );
}
