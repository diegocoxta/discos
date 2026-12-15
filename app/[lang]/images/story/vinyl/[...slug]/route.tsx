import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { loadAvatar } from "@/lib/brand/avatar";
import {
  createCachedImage,
  RecordStoryImage,
  STORY_SIZE,
} from "@/lib/brand/images";
import { getRecordImage } from "@/lib/brand/record";

export const revalidate = 604800;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const [record, avatar] = await Promise.all([
    getRecordImage(
      slug,
      isLocale(lang) ? lang : DEFAULT_LOCALE,
      revalidate,
      true,
    ),
    loadAvatar(),
  ]);
  if (!record) return new Response(null, { status: 404 });

  return createCachedImage(
    <RecordStoryImage {...record.props} avatar={avatar} />,
    {
      ...STORY_SIZE,
      fonts: record.fonts,
      headers: {
        "Content-Disposition": `inline; filename="${slug.at(-1)?.replace(/[^\w-]/g, "") || "discos"}-story.png"`,
      },
    },
  );
}
