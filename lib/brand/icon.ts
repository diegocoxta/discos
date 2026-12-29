export const ICON_SIZES = [32, 192, 512];
export const SMALL_ICON = 64;
export const MASKABLE_SCALE = 0.8;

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
  const isSmall = size <= SMALL_ICON;
  const scale = options.maskable ? MASKABLE_SCALE : isSmall ? 1.12 : 1;
  const offset = (512 * (1 - scale)) / 2;
  const lift = isSmall ? 0 : 44 * scale;
  const shine = isSmall ? [] : [0.5, 0.57, 0.64, 0.71, 0.78, 0.85, 0.92];

  return toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">`,
      `<defs><clipPath id="above"><rect width="512" height="364"/></clipPath>`,
      `<clipPath id="below"><rect y="364" width="512" height="148"/></clipPath>`,
      `<linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="256" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
      `<radialGradient id="slot"><stop stop-color="#000" stop-opacity="0.5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`,
      `<rect width="512" height="512" rx="${isSmall ? 112 : 0}" fill="${BRAND.accent}"/>`,
      `<g transform="translate(${offset} ${offset - lift}) scale(${scale})">`,
      `<g clip-path="url(#above)"><g transform="translate(512 0) scale(-1 1)">`,
      record(
        256,
        340,
        216,
        { label: BRAND.accentOnDark, hole: BRAND.accent },
        !isSmall,
      ),
      "</g>",
      ...shine.map(
        (ratio) =>
          `<path d="M ${point(256, 340, 216 * ratio, 255)} A ${216 * ratio} ${216 * ratio} 0 0 1 ${point(256, 340, 216 * ratio, 360)}" fill="none" stroke="url(#shine)" stroke-width="3"/>`,
      ),
      "</g>",
      `<ellipse cx="256" cy="364" rx="244" ry="20" fill="url(#slot)" clip-path="url(#below)"/>`,
      "</g></svg>",
    ].join(""),
  );
}

function cd(r: number, color = "#d4d6da") {
  const shine = [
    "#ffffff",
    "#ff78a0",
    "#ffd76e",
    "#6ee6aa",
    "#6eaaff",
    "#ffffff",
  ];
  const ring = (radius: number, width: number, stroke: string) =>
    `<circle cx="${r}" cy="${r}" r="${r * radius}" fill="none" stroke="${stroke}" stroke-width="${r * width}"/>`;

  return [
    `<mask id="hole"><circle cx="${r}" cy="${r}" r="${r}" fill="#fff"/><circle cx="${r}" cy="${r}" r="${r * 0.135}" fill="#000"/></mask>`,
    `<g mask="url(#hole)"><circle cx="${r}" cy="${r}" r="${r}" fill="${color}"/>`,
    ...[20, 200].flatMap((start) =>
      shine.map(
        (fill, index) =>
          `<path d="M ${r} ${r} L ${point(r, r, r, start + index * 12)} A ${r} ${r} 0 0 1 ${point(r, r, r, start + index * 12 + 12)} Z" fill="${fill}" fill-opacity="0.45"/>`,
      ),
    ),
    ring(0.23, 0.2, "#f1f2f4"),
    ring(0.335, 0.015, "#8e8e93"),
    ring(0.985, 0.03, "#f1f2f4"),
    "</g>",
  ].join("");
}

export function recordDataUri(
  size: number,
  label: string,
  color?: string,
  isCd?: boolean,
) {
  const r = size / 2;
  const disc = color?.trim().match(/^[#\w(),.%\s-]+$/)
    ? color.trim()
    : undefined;

  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${isCd ? cd(r, disc) : record(r, r, r, { disc, label, hole: BRAND.background }, true)}</svg>`,
  );
}
