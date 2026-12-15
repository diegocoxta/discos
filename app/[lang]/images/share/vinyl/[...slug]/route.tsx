import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import {
  createCachedImage,
  RecordShareImage,
  SHARE_SIZE,
} from "@/lib/brand/images";
import { getRecordImage } from "@/lib/brand/record";

export const revalidate = false;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const record = await getRecordImage(
    slug,
    isLocale(lang) ? lang : DEFAULT_LOCALE,
    revalidate,
  );
  if (!record) return new Response(null, { status: 404 });

  return createCachedImage(<RecordShareImage {...record.props} />, {
    ...SHARE_SIZE,
    fonts: record.fonts,
  });
}
