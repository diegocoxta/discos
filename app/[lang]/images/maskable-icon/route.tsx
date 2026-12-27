import { createIcon } from "@/lib/brand/images";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [DEFAULT_LOCALE].map((lang) => ({ lang }));
}

export function GET() {
  return createIcon(512, { maskable: true });
}
