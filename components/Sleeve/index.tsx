import { getImageProps } from "next/image";

import Vinyl, { VinylProps } from "@/components/Vinyl";

import styles from "./styles.module.css";

export default function Sleeve(props: VinylProps) {
  const { cover, color, size = 300 } = props;

  let src = "";

  if (cover) {
    const { props } = getImageProps({
      alt: "",
      src: cover,
      width: size,
      height: size,
      fetchPriority: "high",
    });

    src = props.src;
  }

  return (
    <div
      className={styles.container}
      style={{ width: `${size * 1.5}px`, height: `${size}px` }}
    >
      <div
        className={styles.sleeve}
        style={{
          backgroundImage: `url(${src})`,
          width: `${size}px`,
          height: `${size}px`,
        }}
      />
      <div
        className={styles.vinyl}
        style={{ transform: `translateX(${size * 0.5}px) rotate(-10deg)` }}
      >
        <Vinyl cover={cover} size={size - 20} color={color} />
      </div>
    </div>
  );
}
