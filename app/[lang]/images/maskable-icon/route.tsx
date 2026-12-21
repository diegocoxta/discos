import { ImageResponse } from "next/og";

import { iconDataUri } from "@/lib/brand/icon";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

export function GET() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={iconDataUri(512, { maskable: true })}
      width={512}
      height={512}
      alt=""
    />,
    { width: 512, height: 512 },
  );
}
