"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";

import { Vinylype } from "@/components/Vinyl";

import styles from "./styles.module.css";

interface SwiperProps {
  records: Vinylype[];
}

export default function Swiper({ records = [] }: SwiperProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < records.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const activeRecord = records[currentIndex];

  const getCardStyle = (index: number) => {
    const offset = index - currentIndex;
    const absOffset = Math.abs(offset);

    if (absOffset > 5) return { opacity: 0, pointerEvents: "none" };

    if (offset === 0) {
      return {
        zIndex: 100,
        transform: "translateY(0) scale(1)",
        opacity: 1,
      };
    } else if (offset > 0) {
      return {
        zIndex: 100 - offset,
        transform: `translateY(-${offset * 25}px) scale(${1 - offset * 0.04})`,
        opacity: 1 - offset * 0.05,
      };
    } else {
      return {
        zIndex: 100 - absOffset,
        transform: `translateY(${200 + absOffset * 12}px) rotateX(-80deg) scale(${1 - absOffset * 0.02})`,
        opacity: 1,
      };
    }
  };

  if (!records.length) return null;

  return (
    <div className={styles.wrapper}>
      <div className={styles.carouselContainer}>
        <button
          className={`${styles.arrowBtn} ${styles.prevBtn}`}
          onClick={handlePrev}
          disabled={currentIndex === 0}
        >
          <ChevronUp />
        </button>

        <div className={styles.content}>
          <div className={styles.stackArea}>
            {records.map((record, index) => (
              <div
                key={record.title || index}
                className={styles.card}
                style={getCardStyle(index) as React.CSSProperties}
                onClick={() => index > currentIndex && setCurrentIndex(index)}
              >
                {record.cover && (
                  <Image
                    src={record.cover}
                    alt={record.title}
                    className={styles.coverImage}
                    fill
                  />
                )}
              </div>
            ))}
          </div>

          {activeRecord && (
            <div className={styles.infoArea} key={activeRecord.title}>
              <p className={styles.artist}>{activeRecord.artist}</p>
              <h2 className={styles.title}>{activeRecord.title}</h2>
              <p className={styles.year}>{activeRecord.year}</p>
            </div>
          )}
        </div>

        <button
          className={`${styles.arrowBtn} ${styles.nextBtn}`}
          onClick={handleNext}
          disabled={currentIndex === records.length - 1}
        >
          <ChevronDown />
        </button>
      </div>
    </div>
  );
}
