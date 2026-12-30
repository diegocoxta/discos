import styles from "./styles.module.css";

interface AudioFileProps {
  height: number;
  type?: string;
}

const WAVE = [8, 18, 30, 14, 36, 22, 10];

export default function AudioFile(props: AudioFileProps) {
  return (
    <svg
      className={styles.container}
      width={props.height * 0.64}
      height={props.height}
      viewBox="0 0 64 100"
      aria-hidden
    >
      <path
        d="M4 0H46L64 18V96A4 4 0 0 1 60 100H4A4 4 0 0 1 0 96V4A4 4 0 0 1 4 0Z"
        fill="#f5f5f7"
      />
      <path d="M46 0V14A4 4 0 0 0 50 18H64Z" fill="#c7c7cc" />
      <path
        d={WAVE.map(
          (size, index) => `M${23 + index * 5} ${48 - size / 2}v${size}`,
        ).join("")}
        stroke="var(--accent-color)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {props.type && (
        <text
          x="38"
          y="86"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="#6e6e73"
        >
          {props.type}
        </text>
      )}
    </svg>
  );
}
