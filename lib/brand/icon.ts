export const ICON_SIZES = [32, 192, 512];

export const BRAND = {
  background: "#1c1c1e",
  wine: "#781e0e",
  salmon: "#f08a76",
  record: "#0b0b0c",
  text: "#f5f5f7",
  secondary: "#a1a1a6",
  line: "#38383a",
};

type Rgb = [number, number, number];

function parseHex(color: string) {
  const hex = color
    .trim()
    .match(/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i)?.[1];
  if (!hex) return undefined;

  const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
  const [r, g, b, a = 255] = full
    .match(/../g)!
    .map((pair) => parseInt(pair, 16));

  return { rgb: [r, g, b] as Rgb, alpha: a / 255 };
}

function mix(
  color: { rgb: Rgb; alpha: number },
  base: Rgb,
  weight: number,
  backdrop: Rgb,
) {
  const alpha = weight * color.alpha + (1 - weight);

  return color.rgb.map(
    (value, index) =>
      weight * color.alpha * value +
      (1 - weight) * base[index] +
      (1 - alpha) * backdrop[index],
  ) as Rgb;
}

const toRgb = (rgb: Rgb) => `rgb(${rgb.map(Math.round).join(", ")})`;

export type RecordPalette = {
  background: string;
  accent: string;
  secondary: string;
  line: string;
};

export function getRecordPalette(color?: string): RecordPalette | undefined {
  const parsed = color && parseHex(color);
  const backdrop = parseHex(BRAND.background)!.rgb;
  if (!parsed) return undefined;

  const background = mix(parsed, [17, 17, 17], 0.45, backdrop);
  const accent = mix(parsed, [255, 255, 255], 0.55, background);
  const secondary = background.map((value) => value * 0.22 + 255 * 0.78) as Rgb;
  const line = background.map((value) => value * 0.82 + 255 * 0.18) as Rgb;

  return {
    background: toRgb(background),
    accent: toRgb(accent),
    secondary: toRgb(secondary),
    line: toRgb(line),
  };
}

export const RANKING_COLORS = [
  "#ff2d55",
  "#ff9500",
  "#ffcc00",
  "#34c759",
  "#00b8a9",
  "#0070c9",
  "#5856d6",
  "#af52de",
  "#a2845e",
  "#8e8e93",
];

function point(cx: number, cy: number, r: number, degrees: number) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${cx + r * Math.cos(radians)} ${cy + r * Math.sin(radians)}`;
}

function isLight(color?: string) {
  const parsed = color && parseHex(color);
  if (!parsed) return false;

  const [r, g, b] = parsed.rgb;

  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

function record(
  cx: number,
  cy: number,
  r: number,
  colors: { disc?: string; label: string; hole: string },
  detailed: boolean,
) {
  const parts = [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors.disc ?? BRAND.record}"/>`,
  ];

  if (detailed) {
    const stroke = isLight(colors.disc)
      ? `stroke="#000" stroke-opacity="0.18"`
      : `stroke="#fff" stroke-opacity="0.06"`;

    for (let groove = r * 0.44; groove < r * 0.97; groove += r * 0.045) {
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${groove}" fill="none" ${stroke} stroke-width="${r * 0.01}"/>`,
      );
    }
    for (const start of [20, 200]) {
      parts.push(
        `<path d="M ${cx} ${cy} L ${point(cx, cy, r, start)} A ${r} ${r} 0 0 1 ${point(cx, cy, r, start + 40)} Z" fill="#fff" fill-opacity="0.07"/>`,
      );
    }
  }

  parts.push(
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.985}" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="${Math.max(r * 0.02, 1)}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.36}" fill="${colors.label}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.05}" fill="${colors.hole}"/>`,
  );

  return parts.join("");
}

export function toDataUri(svg: string) {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function iconDataUri(
  size: number,
  options: { maskable?: boolean } = {},
) {
  const s = size;
  const radius = s <= 64 ? s * 0.22 : 0;
  const scale = options.maskable ? 0.8 : 1;
  const offset = (s * (1 - scale)) / 2;

  return toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">`,
      `<rect width="${s}" height="${s}" rx="${radius}" fill="${BRAND.wine}"/>`,
      `<g transform="translate(${offset} ${offset}) scale(${scale})">`,
      record(
        s * 0.43,
        s * 0.58,
        s * 0.22,
        { label: BRAND.salmon, hole: BRAND.wine },
        s >= 64,
      ),
      `<rect x="${s * 0.6}" y="${s * 0.17}" width="${s * 0.085}" height="${s * 0.63}" rx="${s * 0.0425}" fill="${BRAND.record}"/>`,
      `<circle cx="${s * 0.8}" cy="${s * 0.75}" r="${s * 0.05}" fill="${BRAND.text}"/>`,
      "</g></svg>",
    ].join(""),
  );
}

export function recordDataUri(size: number, label: string, color?: string) {
  const r = size / 2;
  const disc = color?.trim().match(/^[#\w(),.%\s-]+$/)
    ? color.trim()
    : undefined;

  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${record(r, r, r, { disc, label, hole: BRAND.background }, true)}</svg>`,
  );
}
