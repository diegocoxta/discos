import styles from "./styles.module.css";

interface CassetteProps {
  height: number;
  accent: string;
  color?: string;
}

export const CASSETTE_RATIO = 0.64;

export default function Cassette(props: CassetteProps) {
  return (
    <svg
      className={styles.container}
      width={props.height * CASSETTE_RATIO}
      height={props.height}
      viewBox="0 0 64 100"
      aria-hidden
    >
      <g transform="translate(64 0) rotate(90)">
        <rect width="100" height="64" rx="4" fill={props.color || "#2b2b2e"} />
        <rect
          x="0.5"
          y="0.5"
          width="99"
          height="63"
          rx="3.5"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.2"
        />
        <rect x="7" y="6" width="86" height="42" rx="2.5" fill="#f3eee2" />
        <path
          d="M13 11.5H87M13 16H87"
          stroke="#000"
          strokeOpacity="0.25"
          strokeWidth="0.6"
        />
        <rect x="7" y="38" width="86" height="5" fill={props.accent} />
        <rect x="22" y="20" width="56" height="16" rx="8" fill="#1a1a1c" />
        <path d="M42 22H58V34H42Z" fill="#5a4636" />
        {[31, 69].map((x) => (
          <g key={x} transform={`translate(${x} 28)`}>
            <circle r="6" fill="#f5f5f7" />
            <path
              className={styles.reel}
              d="M0 -5V5M-4.33 -2.5L4.33 2.5M-4.33 2.5L4.33 -2.5"
              stroke="#1a1a1c"
              strokeWidth="1.6"
            />
            <circle r="2.6" fill="#f5f5f7" />
          </g>
        ))}
        <path d="M20 64L23 52H77L80 64Z" fill="#000" fillOpacity="0.28" />
        <g fill="#000" fillOpacity="0.5">
          <circle cx="32" cy="59" r="1.8" />
          <circle cx="68" cy="59" r="1.8" />
          <circle cx="4" cy="60" r="1.2" />
          <circle cx="96" cy="60" r="1.2" />
        </g>
      </g>
    </svg>
  );
}
