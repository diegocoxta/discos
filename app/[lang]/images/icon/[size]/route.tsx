import { notFound } from "next/navigation";

import { ICON_SIZES } from "@/lib/brand/icon";
import { createIcon } from "@/lib/brand/images";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].flatMap((lang) =>
    ICON_SIZES.map((size) => ({ lang, size: String(size) })),
  );
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ size: string }> },
) {
  const size = Number((await props.params).size);
  if (!ICON_SIZES.includes(size)) notFound();

  return createIcon(size);
}
