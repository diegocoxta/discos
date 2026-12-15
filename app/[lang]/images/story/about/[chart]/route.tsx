import { getAbout, getCharts } from "@/lib/about";
import { loadAvatar } from "@/lib/brand/avatar";
import { createCachedImage, loadFonts, STORY_SIZE } from "@/lib/brand/images";
import { ChartStoryImage } from "@/lib/brand/stories";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";

export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; chart: string }> },
) {
  const { lang, chart: name } = await props.params;
  const about = await getAbout(false);
  const chart = getCharts(about).find((item) => item === name);
  if (!chart) return new Response(null, { status: 404 });

  const [fonts, avatar] = await Promise.all([loadFonts(), loadAvatar()]);

  return createCachedImage(
    <ChartStoryImage
      chart={chart}
      about={about}
      avatar={avatar}
      locale={isLocale(lang) ? lang : DEFAULT_LOCALE}
    />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Content-Disposition": `inline; filename="${chart}-story.png"`,
      },
    },
  );
}
