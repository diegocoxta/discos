// The app icon and the record drawn in the share and splash images, as SVG
// so one drawing serves every size.

export const BRAND = {
  background: "#1c1c1e",
  wine: "#781e0e",
  salmon: "#f08a76",
  record: "#0b0b0c",
  text: "#f5f5f7",
  secondary: "#a1a1a6",
};

function point(cx: number, cy: number, r: number, degrees: number) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${cx + r * Math.cos(radians)} ${cy + r * Math.sin(radians)}`;
}

// Grooves and a soft sheen when there is room for them, then the label and
// the spindle hole.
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
    for (let groove = r * 0.44; groove < r * 0.97; groove += r * 0.045) {
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${groove}" fill="none" stroke="#fff" stroke-opacity="0.06" stroke-width="${r * 0.01}"/>`,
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

function toDataUri(svg: string) {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

// A "d." whose bowl is a record, after the "discos." title. Android crops
// its icons to a circle 80% wide, so the maskable one draws smaller.
export function iconDataUri(size: number, options: { maskable?: boolean } = {}) {
  const s = size;
  // Browser tabs show the square as it is, so small icons round their
  // corners; home screens round the big ones themselves.
  const radius = s <= 64 ? s * 0.22 : 0;
  const scale = options.maskable ? 0.8 : 1;
  const offset = (s * (1 - scale)) / 2;

  return toDataUri(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">`,
      `<rect width="${s}" height="${s}" rx="${radius}" fill="${BRAND.wine}"/>`,
      `<g transform="translate(${offset} ${offset}) scale(${scale})">`,
      // Grooves turn to noise below 64px.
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

// A record alone, in the record's own color when it has one. The color is
// the Color custom field, typed by hand, so only plain CSS colors get in.
export function recordDataUri(size: number, label: string, color?: string) {
  const r = size / 2;
  const disc = color?.trim().match(/^[#\w(),.%\s-]+$/) ? color.trim() : undefined;

  return toDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${record(r, r, r, { disc, label, hole: BRAND.background }, true)}</svg>`,
  );
}
