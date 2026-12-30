import Image from "next/image";

import styles from "./styles.module.css";

interface BoxSetProps {
  cover: string;
  alt: string;
  size?: number;
}

function getPredominantColor(image: HTMLImageElement) {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) return null;

  context.drawImage(image, 0, 0, size, size);

  const { data } = context.getImageData(0, 0, size, size);
  const pixels = Array.from({ length: size * size }, (_, index) =>
    data.slice(index * 4, index * 4 + 3),
  );
  const [group] = [
    ...Map.groupBy(pixels, (pixel) =>
      pixel.map((channel) => channel >> 6).join(),
    ).values(),
  ].toSorted((a, b) => b.length - a.length);
  const channels = [0, 1, 2].map((channel) =>
    Math.round(
      group.reduce((sum, pixel) => sum + pixel[channel], 0) / group.length,
    ),
  );

  return `rgb(${channels.join(" ")})`;
}

export default function BoxSet(props: BoxSetProps) {
  const { size = 300 } = props;

  return (
    <span className={styles.container}>
      <Image
        className={styles.front}
        src={props.cover}
        alt={props.alt}
        width={size}
        height={size}
        onLoad={({ currentTarget }) =>
          currentTarget.parentElement?.style.setProperty(
            "--box-color",
            getPredominantColor(currentTarget),
          )
        }
      />
    </span>
  );
}
