import { createListStory } from "@/lib/brand/stories";
import { getCollection, getCustomFields, getFolders } from "@/lib/discogs";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, INTL_LOCALES, isLocale } from "@/lib/i18n/config";
import {
  getAcquisitionMonth,
  sortByAcquisition,
  WEEKS_FOLDER_ID,
} from "@/lib/utils";

const YEAR = 2027;

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

function countMondays(month: number) {
  const days = new Date(Date.UTC(YEAR, month + 1, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(YEAR, month, 1)).getUTCDay();
  const firstMonday = 1 + ((8 - firstWeekday) % 7);

  return Math.floor((days - firstMonday) / 7) + 1;
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ lang: string }> },
) {
  const { lang } = await props.params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const [{ folders }, collection, customFields] = await Promise.all([
    getFolders(revalidate),
    getCollection(WEEKS_FOLDER_ID, revalidate),
    getCustomFields(revalidate),
  ]);
  const folder = folders.find((item) => String(item.id) === WEEKS_FOLDER_ID);
  if (!folder) return new Response(null, { status: 404 });

  const releases = sortByAcquisition(
    collection.releases,
    customFields.fields.find((field) => field.name === "Acquisition Date")?.id,
  ).toReversed();

  const t = getDictionary(locale);
  const months = Array.from({ length: 12 }, (_, month) => {
    const name = `${YEAR}-${String(month + 1).padStart(2, "0")}`;

    return {
      label: new Date(name)
        .toLocaleDateString(INTL_LOCALES[locale], {
          timeZone: "UTC",
          month: "short",
        })
        .replace(".", ""),
      weeks: countMondays(month),
      records: releases.filter(
        (release) => getAcquisitionMonth(release) === name,
      ),
    };
  });
  const total = months.reduce((sum, { records }) => sum + records.length, 0);
  const weeks = months.reduce((sum, month) => sum + month.weeks, 0);

  return createListStory({
    title: t.weeksTitle(YEAR),
    subtitle: t.weeksSubtitle,
    note: t.recordsOf(total, weeks),
    locale,
    covers: months.flatMap((month) =>
      month.records
        .slice(0, month.weeks)
        .map((release) => release.basic_information.thumb),
    ),
    months: months.map(({ label, weeks, records }) => ({
      label,
      weeks,
      count: records.length,
    })),
    filename: "weeks",
  });
}
