import Image from "next/image";
import styles from "./styles.module.css";

export interface VinylProps {
  cover?: string;
  color?: string;
  size?: number;
}

export default function Vinyl(props: VinylProps) {
  const { cover, color, size = 300 } = props;

  return (
    <div
      className={styles.container}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: color || "#000",
      }}
    >
      <div className={styles.branding}>
        {cover && (
          <Image
            width={size}
            height={size}
            src={cover}
            alt=""
            className={styles.cover}
          />
        )}
        <div className={styles.hole} />
      </div>
    </div>
  );
}
