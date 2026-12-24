import type { Metadata } from "next";

import { getI18n } from "@/lib/i18n/server";

export { default } from "../page";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.shelf,
    description: t.shelfDescription,
  };
}
