import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { getAbout, getCharts } from "@/lib/about";
import { loadAvatar } from "@/lib/brand/avatar";
import { loadFonts, STORY_SIZE } from "@/lib/brand/images";
import { ChartStoryImage } from "@/lib/brand/stories";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; chart: string }> },
) {
  const { lang, chart: name } = await props.params;
  const about = await getAbout(false).catch((error) => {
    console.error(error);
    return null;
  });

  if (!about) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  const chart = getCharts(about).find((item) => item === name);
  if (!chart) notFound();

  const [fonts, avatar] = await Promise.all([loadFonts(), loadAvatar()]);

  return new ImageResponse(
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
        "Cache-Control": "public, max-age=900, s-maxage=900",
        "Content-Disposition": `inline; filename="${chart}-story.png"`,
      },
    },
  );
}
