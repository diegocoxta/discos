"use client";

import { useState } from "react";

import styles from "./styles.module.css";

export type GrowthPoint = { month: string; added: number; total: number };

function formatMonth(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    month: "short",
    year: "numeric",
  });
}

function records(count: number) {
  return `${count} ${count === 1 ? "disco" : "discos"}`;
}

// A round top for the axis with at most four steps (0, 25, 50, 75, 100).
function getTicks(max: number) {
  const step =
    [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(
      (candidate) => max / candidate <= 4,
    ) ?? Math.ceil(max / 4);
  const top = Math.max(step, Math.ceil(max / step) * step);

  return Array.from({ length: top / step + 1 }, (_, index) => index * step);
}

// The running total of the collection month by month, as an area with a
// line on top. The plot is SVG stretched to its box; the text, the end
// marker and the hover layer are HTML laid over it by percentage, so they
// keep their size at any width.
export default function GrowthChart(props: { points: GrowthPoint[] }) {
  const points = props.points;
  const [active, setActive] = useState<number | null>(null);

  if (points.length === 0) return null;

  const ticks = getTicks(points.at(-1)!.total);
  const top = ticks.at(-1)!;
  const x = (index: number) =>
    points.length === 1 ? 50 : (index / (points.length - 1)) * 100;
  const y = (total: number) => 100 - (total / top) * 100;

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${x(index)},${y(point.total)}`,
    )
    .join(" ");
  const last = points.length - 1;
  const years = points.flatMap((point, index) =>
    index === 0 || point.month.endsWith("-01")
      ? [{ year: point.month.slice(0, 4), index }]
      : [],
  );

  function pick(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setActive(Math.min(last, Math.max(0, Math.round(ratio * last))));
  }

  function move(event: React.KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

    if (event.key in steps) {
      event.preventDefault();
      setActive(
        Math.min(last, Math.max(0, (active ?? last) + steps[event.key])),
      );
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  const point = active === null ? undefined : points[active];

  return (
    <figure className={styles.container}>
      <div className={styles.chart}>
        <div className={styles.yAxis} aria-hidden>
          {ticks.map((tick) => (
            <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }}>
              {tick}
            </span>
          ))}
        </div>

        <div
          className={styles.plot}
          tabIndex={0}
          role="group"
          aria-label="Crescimento da coleção. Use as setas para ver cada mês."
          onPointerMove={pick}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(last)}
          onBlur={() => setActive(null)}
          onKeyDown={move}
        >
          {ticks.map((tick) => (
            <span
              key={tick}
              className={styles.gridline}
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}

          <svg
            className={styles.marks}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              className={styles.area}
              d={`${line} L${x(last)},100 L${x(0)},100 Z`}
            />
            <path className={styles.line} d={line} />
          </svg>

          <span
            className={styles.dot}
            style={{ left: `${x(last)}%`, top: `${y(points[last].total)}%` }}
          />
          {point === undefined && (
            <span
              className={styles.endLabel}
              style={{ top: `${y(points[last].total)}%` }}
            >
              {points[last].total}
            </span>
          )}

          {point && active !== null && (
            <>
              <span
                className={styles.crosshair}
                style={{ left: `${x(active)}%` }}
              />
              <span
                className={styles.dot}
                style={{ left: `${x(active)}%`, top: `${y(point.total)}%` }}
              />
              <span
                className={styles.tooltip}
                data-side={x(active) > 50 ? "left" : undefined}
                style={{ left: `${x(active)}%` }}
                aria-live="polite"
              >
                <strong>{formatMonth(point.month)}</strong>
                <span>{records(point.total)}</span>
                <span className={styles.added}>
                  {point.added > 0 ? `+${point.added} no mês` : "Nenhum no mês"}
                </span>
              </span>
            </>
          )}
        </div>

        <div className={styles.xAxis} aria-hidden>
          {years.map(({ year, index }) => (
            <span key={year} style={{ left: `${x(index)}%` }}>
              {year}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
