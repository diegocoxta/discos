import { NextResponse } from "next/server";
import { ImageResponse } from "next/og";

import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { RecordShareImage, SHARE_SIZE } from "@/lib/brand/images";
import { getRecordImage, RECORD_IMAGE_CACHE } from "@/lib/brand/record";

export async function GET(
  request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const record = await getRecordImage(locale, slug);

  if (!record) {
    const fallback = NextResponse.redirect(
      new URL(`/${locale}/images/opengraph-image`, request.url),
    );
    fallback.headers.set("Cache-Control", "no-store");
    return fallback;
  }

  return new ImageResponse(<RecordShareImage {...record.props} />, {
    ...SHARE_SIZE,
    fonts: record.fonts,
    headers: { "Cache-Control": RECORD_IMAGE_CACHE },
  });
}
