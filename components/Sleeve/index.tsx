import { getImageProps } from "next/image";

import AudioFile from "@/components/AudioFile";
import BoxSet from "@/components/BoxSet";
import Cassette from "@/components/Cassette";
import Vinyl, { VinylProps } from "@/components/Vinyl";

import type { Media } from "@/lib/utils";

import styles from "./styles.module.css";

interface SleeveProps extends VinylProps {
  media: Media;
  fileType?: string;
}

export default function Sleeve(props: SleeveProps) {
  const { cover, color, media, size = 300 } = props;

  if (media === "box" && cover) {
    return (
      <div style={{ width: `${size}px` }}>
        <BoxSet cover={cover} alt="" size={size} />
      </div>
    );
  }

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
      style={{
        width: `${media === "box" || media === "cover" ? size : size * 1.5}px`,
        height: `${size}px`,
      }}
    >
      <div
        className={styles.sleeve}
        style={{
          backgroundImage: `url(${src})`,
          width: `${size}px`,
          height: `${size}px`,
        }}
      />
      {media === "cassette" && (
        <div className={`${styles.media} ${styles.right}`}>
          <Cassette
            height={size - 20}
            color={color}
            accent="var(--accent-color)"
          />
        </div>
      )}
      {media === "file" && (
        <div className={`${styles.media} ${styles.right}`}>
          <AudioFile height={size - 20} type={props.fileType} />
        </div>
      )}
      {(media === "vinyl" || media === "cd") && (
        <div
          className={styles.media}
          style={{ transform: `translateX(${size * 0.5}px) rotate(-10deg)` }}
        >
          <Vinyl
            cover={cover}
            size={size - 20}
            color={color}
            isCd={media === "cd"}
          />
        </div>
      )}
    </div>
  );
}
