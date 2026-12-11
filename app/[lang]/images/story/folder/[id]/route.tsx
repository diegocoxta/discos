import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { loadAvatar } from "@/lib/brand/avatar";
import { loadFonts, loadImage, STORY_SIZE } from "@/lib/brand/images";
import { FOLDER_STORY_COVERS, FolderStoryImage } from "@/lib/brand/stories";
import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, INTL_LOCALES, isLocale } from "@/lib/i18n/config";
import { getFolderTitle, sortByAcquisition } from "@/lib/utils";

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string; id: string }> },
) {
  const { lang, id } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const data = await Promise.all([
    getCollection(id),
    getCustomFields(),
    getFolders(),
  ]).catch((error) => {
    console.error(error);
    return null;
  });

  if (!data) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  const [collection, customFields, folders] = data;
  const folder = folders.folders.find((item) => String(item.id) === id);
  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  );
  if (!folder || releases.length === 0) notFound();

  const [fonts, avatar, covers] = await Promise.all([
    loadFonts(),
    loadAvatar(),
    Promise.all(
      releases
        .slice(0, FOLDER_STORY_COVERS)
        .map((release) => loadImage(release.basic_information.cover_image)),
    ),
  ]);

  return new ImageResponse(
    <FolderStoryImage
      title={getFolderTitle(folder.name, t, INTL_LOCALES[locale])}
      note={t.records(releases.length)}
      footer={t.appDescription}
      covers={covers}
      avatar={avatar}
    />,
    {
      ...STORY_SIZE,
      fonts,
      headers: {
        "Cache-Control": "public, max-age=900, s-maxage=900",
        "Content-Disposition": `inline; filename="folder-${id}-story.png"`,
      },
    },
  );
}
