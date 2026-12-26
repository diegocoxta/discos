import {
  getAbout,
  getChanges,
  getChangesSummary,
  getCharts,
  getYears,
} from "@/lib/about";
import { loadAvatar } from "@/lib/brand/avatar";
import { createCachedImage, loadFonts, STORY_SIZE } from "@/lib/brand/images";
import { AboutStoryImage, ChartStoryImage } from "@/lib/brand/stories";
import { getProfile } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";

export const revalidate = false;

export const dynamicParams = false;

export async function generateStaticParams() {
  const [about, years] = await Promise.all([getAbout(false), getYears()]);
  const names = [...getCharts(about), ...years];

  return [DEFAULT_LOCALE].flatMap((lang) =>
    names.map((name) => ({ lang, name })),
  );
}

async function getChartStory(name: string, locale: Locale) {
  const about = await getAbout(false);
  const chart = getCharts(about).find((item) => item === name);
  if (!chart) return null;

  return {
    filename: chart,
    image: (
      <ChartStoryImage
        chart={chart}
        about={about}
        avatar={await loadAvatar()}
        locale={locale}
      />
    ),
  };
}

async function getChangesStory(year: string, locale: Locale) {
  const changes = await getChanges(year);
  if (!changes) return null;

  return {
    filename: `about-${changes.year}`,
    image: (
      <AboutStoryImage
        about={changes}
        name={(await getProfile(false))?.name}
        figures={getChangesSummary(changes, getDictionary(locale))}
        period={changes.year}
        avatar={await loadAvatar()}
        locale={locale}
      />
    ),
  };
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; name: string }> },
) {
  const { lang, name } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const story = /^[12]\d{3}$/.test(name)
    ? await getChangesStory(name, locale)
    : await getChartStory(name, locale);
  if (!story) return new Response(null, { status: 404 });

  return createCachedImage(story.image, {
    ...STORY_SIZE,
    fonts: await loadFonts(),
    headers: {
      "Content-Disposition": `inline; filename="${story.filename}-story.png"`,
    },
  });
}
