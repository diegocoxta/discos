import { ImageResponse } from "next/og";

import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { RecordStoryImage, STORY_SIZE } from "@/lib/brand/images";
import { getRecordImage, RECORD_IMAGE_CACHE } from "@/lib/brand/record";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const record = await getRecordImage(
    isLocale(lang) ? lang : DEFAULT_LOCALE,
    slug,
  );

  if (!record) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  return new ImageResponse(<RecordStoryImage {...record.props} />, {
    ...STORY_SIZE,
    fonts: record.fonts,
    headers: {
      "Cache-Control": RECORD_IMAGE_CACHE,
      "Content-Disposition": `inline; filename="${slug.at(-1)?.replace(/[^\w-]/g, "") || "discos"}-story.png"`,
    },
  });
}
