export const ICON_SIZES = [32, 192, 512];

const BACKGROUND = "#1c1c1e";
const ACCENT = process.env.ACCENT_COLOR || "#781e0e";

if (!parseHex(ACCENT)) {
  throw new Error('ACCENT_COLOR must be a hex color, like "#781e0e"');
}

export const BRAND = {
  background: BACKGROUND,
  accent: ACCENT,
  accentOnDark: adaptAccent(BACKGROUND, 7),
  accentOnLight: adaptAccent("#ffffff", 4.5),
  onAccent: getContrast(ACCENT, "#ffffff") < 3 ? "#1d1d1f" : "#ffffff",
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

function getLuminance(color: string) {
  const [r, g, b] = parseHex(color)!.rgb.map((value) => {
    const channel = value / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrast(a: string, b: string) {
  const [dark, light] = [getLuminance(a), getLuminance(b)].sort(
    (x, y) => x - y,
  );

  return (light + 0.05) / (dark + 0.05);
}

function adaptAccent(background: string, minContrast: number) {
  const { rgb } = parseHex(ACCENT)!;
  const start = (Math.max(...rgb) + Math.min(...rgb)) / 2;
  const step = isLight(background) ? -1 : 1;
  let color = ACCENT;

  for (
    let lightness = start;
    getContrast(color, background) < minContrast;
    lightness += step
  ) {
    const range =
      Math.min(lightness, 255 - lightness) /
      (Math.min(start, 255 - start) || 1);
    const channels = rgb.map((value) =>
      Math.round(lightness + (value - start) * range)
        .toString(16)
        .padStart(2, "0"),
    );

    color = `#${channels.join("")}`;
  }

  return color;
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
      `<rect width="${s}" height="${s}" rx="${radius}" fill="${BRAND.accent}"/>`,
      `<g transform="translate(${offset} ${offset}) scale(${scale})">`,
      record(
        s * 0.43,
        s * 0.58,
        s * 0.22,
        { label: BRAND.accentOnDark, hole: BRAND.accent },
        s >= 64,
      ),
      `<rect x="${s * 0.6}" y="${s * 0.17}" width="${s * 0.085}" height="${s * 0.63}" rx="${s * 0.0425}" fill="${BRAND.record}"/>`,
      `<circle cx="${s * 0.8}" cy="${s * 0.75}" r="${s * 0.05}" fill="${BRAND.onAccent}"/>`,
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
