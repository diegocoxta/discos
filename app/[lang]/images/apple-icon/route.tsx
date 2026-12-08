import { ImageResponse } from "next/og";

import { iconDataUri } from "@/lib/brand/icon";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={iconDataUri(180)} width={180} height={180} alt="" />,
    { width: 180, height: 180 },
  );
}
