"use client";

import Link from "next/link";
import { useState } from "react";

import styles from "./styles.module.css";

export type Place = {
  href: string;
  name: string;
  records: string;
  count: number;
  d: string;
  x: number;
  y: number;
  radius: number;
  opacity: number;
};

interface PlacesProps {
  label: string;
  width: number;
  height: number;
  places: Place[];
}

export default function Places(props: React.PropsWithChildren<PlacesProps>) {
  const { width, height, places } = props;
  const [active, setActive] = useState<string | null>(null);
  const place = places.find((item) => item.href === active);

  return (
    <div className={styles.container}>
      <svg
        className={styles.map}
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-label={props.label}
      >
        {props.children}
        {places.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.place}
            aria-label={`${item.name} · ${item.records}`}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setActive(item.href);
            }}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(item.href)}
            onBlur={() => setActive(null)}
          >
            <path
              className={styles.country}
              d={item.d}
              style={{ fillOpacity: item.opacity }}
            />
            <circle
              className={styles.bubble}
              cx={item.x}
              cy={item.y}
              r={item.radius}
            />
            <text className={styles.count} x={item.x} y={item.y}>
              {item.count}
            </text>
          </Link>
        ))}
      </svg>
      {place && (
        <span
          className={styles.tooltip}
          style={{
            left: `${(place.x / width) * 100}%`,
            top: `${((place.y - place.radius) / height) * 100}%`,
          }}
          aria-hidden
        >
          <strong>{place.name}</strong>
          <span>{place.records}</span>
        </span>
      )}
    </div>
  );
}
