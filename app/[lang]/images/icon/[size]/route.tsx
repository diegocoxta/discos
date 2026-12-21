import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { ICON_SIZES, iconDataUri } from "@/lib/brand/icon";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].flatMap((lang) =>
    ICON_SIZES.map((size) => ({ lang, size: String(size) })),
  );
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ size: string }> },
) {
  const size = Number((await props.params).size);
  if (!ICON_SIZES.includes(size)) notFound();

  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={iconDataUri(size)} width={size} height={size} alt="" />,
    { width: size, height: size },
  );
}
