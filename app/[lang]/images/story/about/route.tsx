import { getAbout } from "@/lib/about";
import { loadAvatar } from "@/lib/brand/avatar";
import { createCachedImage, loadFonts, STORY_SIZE } from "@/lib/brand/images";
import { AboutStoryImage } from "@/lib/brand/stories";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";

export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const about = await getAbout(false);
  const [fonts, avatar] = await Promise.all([loadFonts(), loadAvatar()]);

  return createCachedImage(
    <AboutStoryImage
      about={about}
      avatar={avatar}
      locale={isLocale(lang) ? lang : DEFAULT_LOCALE}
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
