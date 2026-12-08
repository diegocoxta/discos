import { ImageResponse } from "next/og";

import { iconDataUri } from "@/lib/brand/icon";

// The Android icon, in the manifest: drawn smaller so the circle it is
// cropped to leaves it whole.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={iconDataUri(512, { maskable: true })} width={512} height={512} alt="" />,
    { width: 512, height: 512 },
  );
}
