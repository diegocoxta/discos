import { ImageResponse } from "next/og";

import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { loadAvatar } from "@/lib/brand/avatar";
import { RecordStoryImage, STORY_SIZE } from "@/lib/brand/images";
import { getRecordImage, RECORD_IMAGE_CACHE } from "@/lib/brand/record";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const [record, avatar] = await Promise.all([
    getRecordImage(slug, isLocale(lang) ? lang : DEFAULT_LOCALE, true),
    loadAvatar(),
  ]);

  if (!record) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  return new ImageResponse(
    <RecordStoryImage {...record.props} avatar={avatar} />,
    {
      ...STORY_SIZE,
      fonts: record.fonts,
      headers: {
        "Cache-Control": RECORD_IMAGE_CACHE,
        "Content-Disposition": `inline; filename="${slug.at(-1)?.replace(/[^\w-]/g, "") || "discos"}-story.png"`,
      },
    },
  );
}
