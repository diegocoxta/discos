import { getAbout, getSummary } from "@/lib/about";
import { loadAvatar } from "@/lib/brand/avatar";
import { createCachedImage, loadFonts, STORY_SIZE } from "@/lib/brand/images";
import { AboutStoryImage } from "@/lib/brand/stories";
import { getProfile } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const about = await getAbout(false);
  const [total, ...summary] = getSummary(about, t);
  const [fonts, avatar, profile] = await Promise.all([
    loadFonts(),
    loadAvatar(),
    getProfile(false),
  ]);

  return createCachedImage(
    <AboutStoryImage
      about={about}
      name={profile?.name}
      figures={[
        total,
        { label: t.differentArtists, value: about.artistCount },
        ...summary,
      ]}
      avatar={avatar}
      locale={locale}
    />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Content-Disposition": 'inline; filename="about-story.png"',
      },
    },
  );
}
