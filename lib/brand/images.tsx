/* eslint-disable @next/next/no-img-element -- these render to PNG, not HTML */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { BRAND, recordDataUri } from "./icon";

export const SHARE_SIZE = { width: 1200, height: 630 };

// Geist, as the renderer ships only its regular weight and the titles are
// bold, as on the site. Passing fonts replaces the default, so both go in.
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

// Covers and avatars go in as data, fetched (and cached) here: left to the
// image renderer, some drop when many are drawn at once.
export async function loadImage(url?: string) {
  if (!url) return undefined;

  try {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) return undefined;

    const type = response.headers.get("content-type") ?? "image/jpeg";
    const data = Buffer.from(await response.arrayBuffer()).toString("base64");
    return `data:${type};base64,${data}`;
  } catch {
    return undefined;
  }
}

function Wordmark(props: { size: number }) {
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
      <span>discos</span>
      <span style={{ color: BRAND.salmon }}>.</span>
    </div>
  );
}

function Cover(props: {
  src?: string;
  size: number;
  style?: React.CSSProperties;
}) {
  const style: React.CSSProperties = {
    borderRadius: Math.round(props.size * 0.02),
    boxShadow: "0 24px 48px rgba(0, 0, 0, 0.5)",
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

// The site: the owner, the record count and the newest covers in a fan.
export function SiteShareImage(props: {
  subtitle: string;
  count: string;
  avatar?: string;
  // Newest first.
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

// A record: its cover with the vinyl coming out of it, in the record's color.
export function RecordShareImage(props: {
  title: string;
  artist: string;
  meta: string;
  footer: string;
  cover?: string;
  color?: string;
}) {
  const cover = 420;
  const vinyl = 400;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        background: BRAND.background,
        padding: "0 70px",
      }}
    >
      <div
        style={{
          display: "flex",
          position: "relative",
          width: 640,
          height: cover,
        }}
      >
        <img
          src={recordDataUri(vinyl, BRAND.wine, props.color)}
          width={vinyl}
          height={vinyl}
          alt=""
          style={{
            position: "absolute",
            // Out of the sleeve by 160px, 60px short of the text.
            left: cover - vinyl / 2 - 40,
            top: (cover - vinyl) / 2,
          }}
        />
        <Cover
          src={props.cover}
          size={cover}
          style={{ position: "absolute", left: 0, top: 0 }}
        />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 420,
          height: 470,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              display: "flex",
              fontSize: props.title.length > 40 ? 46 : 56,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: BRAND.text,
              maxHeight: 200,
              overflow: "hidden",
            }}
          >
            {props.title}
          </div>
          <div style={{ display: "flex", fontSize: 36, color: BRAND.salmon }}>
            {props.artist}
          </div>
          <div
            style={{ display: "flex", fontSize: 26, color: BRAND.secondary }}
          >
            {props.meta}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Wordmark size={40} />
          <div
            style={{ display: "flex", fontSize: 24, color: BRAND.secondary }}
          >
            {props.footer}
          </div>
        </div>
      </div>
    </div>
  );
}

// The launch screen of the app on the iPhone home screen: the title over a
// record coming up from the bottom edge.
export function SplashImage(props: { width: number; height: number }) {
  const { width, height } = props;
  // Measured on the short side, so landscape iPads look the same.
  const unit = Math.min(width, height);
  // The top 38% of the record shows, label included. On iPads it shrinks so
  // that part stays under a third of the screen, clear of the title, which
  // is centered in the space above it.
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
