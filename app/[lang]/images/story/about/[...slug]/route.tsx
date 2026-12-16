import {
  formatPeriod,
  getAbout,
  getChanges,
  getChangesSummary,
  getCharts,
} from "@/lib/about";
import { loadAvatar } from "@/lib/brand/avatar";
import { createCachedImage, loadFonts, STORY_SIZE } from "@/lib/brand/images";
import { AboutStoryImage, ChartStoryImage } from "@/lib/brand/stories";
import { getDictionary } from "@/lib/i18n";
import {
  DEFAULT_LOCALE,
  INTL_LOCALES,
  isLocale,
  type Locale,
} from "@/lib/i18n/config";

export const revalidate = 86400;

export function generateStaticParams() {
  return [];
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

async function getChangesStory(
  year: string,
  month: string | undefined,
  locale: Locale,
) {
  const changes = await getChanges(year, month);
  if (!changes) return null;

  const intl = INTL_LOCALES[locale];

  return {
    filename: `about-${changes.period}`,
    image: (
      <AboutStoryImage
        about={changes}
        figures={getChangesSummary(changes, getDictionary(locale), intl)}
        period={formatPeriod(changes.period, intl)}
        avatar={await loadAvatar()}
        locale={locale}
      />
    ),
  };
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const path = slug.join("/");
  const period = path.match(/^([12]\d{3})(?:\/(0[1-9]|1[0-2]))?$/);
  const story = period
    ? await getChangesStory(period[1], period[2], locale)
    : await getChartStory(path, locale);
  if (!story) return new Response(null, { status: 404 });

  return createCachedImage(story.image, {
    ...STORY_SIZE,
    fonts: await loadFonts(),
    headers: {
      "Content-Disposition": `inline; filename="${story.filename}-story.png"`,
    },
  });
}
