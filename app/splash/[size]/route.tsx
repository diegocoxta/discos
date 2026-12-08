import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { loadFonts, SplashImage } from "@/lib/brand/images";
import { SPLASH_SCREENS } from "@/lib/brand/splash";

// Built once per screen; the list is in the layout's appleWebApp metadata.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SPLASH_SCREENS.map(({ size }) => ({ size }));
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ size: string }> },
) {
  const { size } = await props.params;
  const screen = SPLASH_SCREENS.find((item) => item.size === size);
  if (!screen) notFound();

  return new ImageResponse(
    <SplashImage width={screen.width} height={screen.height} />,
    { width: screen.width, height: screen.height, fonts: await loadFonts() },
  );
}
