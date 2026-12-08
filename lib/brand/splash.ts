const SCREENS = [
  [440, 956, 3],
  [430, 932, 3],
  [428, 926, 3],
  [414, 896, 3],
  [414, 896, 2],
  [414, 736, 3],
  [402, 874, 3],
  [393, 852, 3],
  [390, 844, 3],
  [375, 812, 3],
  [375, 667, 2],
  [320, 568, 2],
  [1032, 1376, 2],
  [1024, 1366, 2],
  [834, 1210, 2],
  [834, 1194, 2],
  [820, 1180, 2],
  [810, 1080, 2],
  [768, 1024, 2],
  [744, 1133, 2],
] as const;

export interface SplashScreen {
  size: string;
  width: number;
  height: number;
  media: string;
}

export const SPLASH_SCREENS: SplashScreen[] = SCREENS.flatMap(
  ([width, height, ratio]) =>
    (width >= 744 ? ["portrait", "landscape"] : ["portrait"]).map(
      (orientation) => {
        const pixels =
          orientation === "portrait"
            ? [width * ratio, height * ratio]
            : [height * ratio, width * ratio];

        return {
          size: `${pixels[0]}x${pixels[1]}`,
          width: pixels[0],
          height: pixels[1],
          media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})`,
        };
      },
    ),
);
