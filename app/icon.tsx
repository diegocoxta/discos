import { ImageResponse } from "next/og";

import { iconDataUri } from "@/lib/brand/icon";

// The favicon and the manifest's icons (see app/manifest.ts).
export function generateImageMetadata() {
  return [32, 192, 512].map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

export default async function Icon(props: { id: Promise<string> }) {
  const size = Number(await props.id);

  return new ImageResponse(
    <img src={iconDataUri(size)} width={size} height={size} alt="" />,
    { width: size, height: size },
  );
}
