"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useI18n } from "@/components/I18n";
import { recordKey } from "@/components/VinylList/hooks/useOpenRecord";

import { Instance, Want } from "@/lib/types";
import {
  cleanName,
  createVinylLink,
  getInitial,
  isPriority,
  type SortField,
} from "@/lib/utils";

import styles from "./styles.module.css";

const STEP = 60;
const VISIBLE = 9;
const SETTLE_DELAY = 120;
const SPIN_DURATION = 450;

interface ShelfProps {
  records: (Want | Instance)[];
  sortField: SortField;
  openKey: string | null;
  onToggle: (event: React.MouseEvent, record: Want | Instance) => void;
}

function getSize(element: HTMLElement) {
  return `${element.scrollWidth}x${element.scrollHeight}`;
}

function getLetter(record: Want | Instance, sortField: SortField) {
  if (isPriority(record)) return undefined;
  if (sortField === "title") return getInitial(record.basic_information.title);
  if (sortField !== "artist") return undefined;

  return getInitial(cleanName(record.basic_information.artists[0].name));
}

function scrollToIndex(
  scroller: HTMLElement,
  index: number,
  behavior?: ScrollBehavior,
) {
  scroller.scrollTo({ left: index * STEP, top: index * STEP, behavior });
}

function spinToIndex(scroller: HTMLElement, from: number, to: number) {
  const distance = to - from;

  if (Math.abs(distance) > VISIBLE) {
    scrollToIndex(scroller, to - Math.sign(distance) * VISIBLE, "instant");
  }
  scrollToIndex(scroller, to);
}

export default function Shelf(props: ShelfProps) {
  const { t } = useI18n();
  const records = props.records.map((record) => ({
    id: recordKey(record),
    href: createVinylLink(record),
    cover: record.basic_information.cover_image,
    artist: cleanName(record.basic_information.artists[0].name),
    title: record.basic_information.title,
    catno: record.basic_information.labels.find(
      (label) => label.catno.toLowerCase() !== "none",
    )?.catno,
    letter: getLetter(record, props.sortField),
  }));
  const [index, setIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const sizeRef = useRef<string>(undefined);
  const settleTimer = useRef<number>(undefined);

  const current = records[index];
  const first = Math.max(0, index - VISIBLE);
  const openIndex = records.findIndex((record) => record.id === props.openKey);
  const isLocked = openIndex >= 0;
  const letters = [
    ...new Set(records.flatMap((record) => record.letter ?? [])),
  ];

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const observer = new ResizeObserver(() => {
      sizeRef.current = getSize(scroller);
      if (
        indexRef.current > 0 &&
        scroller.scrollLeft + scroller.scrollTop === 0
      ) {
        scrollToIndex(scroller, indexRef.current, "instant");
      }
    });
    observer.observe(scroller);
    observer.observe(scroller.firstElementChild!);

    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer.current);
    };
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (openIndex < 0 || !scroller) return;

    const distance = openIndex - indexRef.current;
    const from =
      openIndex - Math.sign(distance) * Math.min(Math.abs(distance), VISIBLE);
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 1
      : SPIN_DURATION;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function spin(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const position = openIndex - (openIndex - from) * (1 - progress) ** 3;

      scrollToIndex(scroller, position, "instant");
      scroller.style.setProperty("--position", String(position));
      indexRef.current = Math.round(position);
      setIndex(indexRef.current);

      if (progress < 1) frame = requestAnimationFrame(spin);
    });

    return () => {
      cancelAnimationFrame(frame);
      scrollToIndex(scroller, openIndex, "instant");
    };
  }, [openIndex]);

  function onScroll(event: React.UIEvent<HTMLDivElement>) {
    const scroller = event.currentTarget;
    if (getSize(scroller) !== sizeRef.current) return;

    const position = (scroller.scrollLeft + scroller.scrollTop) / STEP;
    const nearest = Math.min(
      records.length - 1,
      Math.max(0, Math.round(position)),
    );

    scroller.style.setProperty("--position", String(position));
    indexRef.current = nearest;
    setIndex(nearest);

    window.clearTimeout(settleTimer.current);
    if (window.matchMedia("(pointer: fine)").matches) {
      settleTimer.current = window.setTimeout(() => {
        if (Math.abs(position - nearest) * STEP >= 1)
          scrollToIndex(scroller, nearest);
      }, SETTLE_DELAY);
    }
  }

  function onWheel(event: React.WheelEvent<HTMLDivElement>) {
    const scroller = event.currentTarget;

    if (
      !isLocked &&
      scroller.scrollWidth > scroller.clientWidth &&
      Math.abs(event.deltaY) > Math.abs(event.deltaX)
    ) {
      scroller.scrollBy({ left: event.deltaY, behavior: "instant" });
    }
  }

  function goToLetter(letter: string) {
    spinToIndex(
      scrollerRef.current!,
      indexRef.current,
      records.findIndex((record) => record.letter === letter),
    );
  }

  return (
    <div className={styles.container}>
      <Link
        href={current.href}
        prefetch={false}
        className={styles.caption}
        onClick={(event) => props.onToggle(event, props.records[index])}
        aria-expanded={current.id === props.openKey}
        data-record={current.id}
      >
        <span className={styles.title}>{current.title}</span>
        <span className={styles.artist}>{current.artist}</span>
        <span className={styles.count}>
          {index + 1} / {records.length}
        </span>
      </Link>
      {letters.length > 0 && (
        <div className={styles.letters}>
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              className={styles.letter}
              disabled={isLocked}
              aria-current={letter === current.letter || undefined}
              onClick={() => goToLetter(letter)}
            >
              {letter}
            </button>
          ))}
        </div>
      )}
      <div
        ref={scrollerRef}
        className={`${styles.scroller} ${isLocked ? styles.locked : ""}`}
        role="group"
        aria-label={t.shelf}
        tabIndex={0}
        onScroll={onScroll}
        onWheel={onWheel}
      >
        <div
          className={styles.track}
          style={
            {
              "--length": `${(records.length - 1) * STEP}px`,
            } as React.CSSProperties
          }
        >
          <div className={styles.stage} aria-hidden>
            <ul className={styles.records}>
              {records
                .slice(first, index + VISIBLE + 1)
                .map((record, position) => {
                  const recordIndex = first + position;
                  const cover = record.cover && (
                    <Image
                      src={record.cover}
                      alt=""
                      width={300}
                      height={300}
                      loading="eager"
                      draggable={false}
                    />
                  );

                  return (
                    <li
                      key={record.id}
                      className={`${styles.record} ${isLocked ? (recordIndex === openIndex ? styles.selected : styles.inert) : ""}`}
                      style={{ "--index": recordIndex } as React.CSSProperties}
                    >
                      <Link
                        href={record.href}
                        prefetch={false}
                        tabIndex={-1}
                        draggable={false}
                        className={styles.link}
                        onClick={(event) =>
                          props.onToggle(event, props.records[recordIndex])
                        }
                      >
                        <span className={`${styles.face} ${styles.left}`}>
                          {cover}
                        </span>
                        <span className={`${styles.face} ${styles.right}`}>
                          {cover}
                        </span>
                        <span className={styles.spine}>
                          {cover}
                          <span className={styles.label}>
                            <span className={styles.name}>
                              <b>{record.artist}</b> • {record.title}
                            </span>
                            <span>{record.catno}</span>
                          </span>
                        </span>
                        {record.letter &&
                          records[recordIndex - 1]?.letter !==
                            record.letter && (
                            <span className={styles.divider}>
                              {record.letter}
                            </span>
                          )}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
          {records.map((record, position) => (
            <span
              key={record.id}
              className={styles.stop}
              style={
                { "--offset": `${position * STEP}px` } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
