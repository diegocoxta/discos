import { useEffect, useRef, useState } from "react";

import Letters from "@/components/Letters";

import type { SortOrder } from "@/lib/utils";

import styles from "./styles.module.css";

const ALPHABET = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const READING_LINE = 64;

interface LetterIndexProps {
  letters: string[];
  order: SortOrder;
}

export default function LetterIndex(props: LetterIndexProps) {
  const [current, setCurrent] = useState<string>();
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<number>(undefined);
  const railRef = useRef<DOMRect>(undefined);
  const alphabet = [...new Set([...ALPHABET, ...props.letters])];
  if (props.order === "desc") alphabet.reverse();

  useEffect(() => {
    const list = containerRef.current?.parentElement;
    if (!list) return;

    function update() {
      if (window.scrollY === jumpRef.current) return;

      const rows = [...list!.querySelectorAll<HTMLElement>("[data-letter]")];
      const row = rows.findLast(
        (item) => item.getBoundingClientRect().top <= READING_LINE,
      );
      setCurrent((row ?? rows[0])?.dataset.letter);
    }

    const observer = new ResizeObserver(update);
    jumpRef.current = undefined;
    observer.observe(list);
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [props.letters]);

  function goToLetter(letter: string) {
    containerRef.current?.parentElement
      ?.querySelector(`[data-letter="${letter}"]`)
      ?.scrollIntoView();
    jumpRef.current = window.scrollY;
    setCurrent(letter);
  }

  function selectAt(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

    const { top, height } = railRef.current!;
    const position = (event.clientY - top) / height;
    const letter = alphabet[Math.floor(position * alphabet.length)];

    if (letter !== current && props.letters.includes(letter)) {
      goToLetter(letter);
    }
  }

  return (
    <div
      ref={containerRef}
      className={`${styles.container} ${isDragging ? styles.dragging : ""}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        railRef.current =
          event.currentTarget.firstElementChild!.getBoundingClientRect();
        setIsDragging(true);
        selectAt(event);
      }}
      onPointerMove={selectAt}
      onLostPointerCapture={() => setIsDragging(false)}
    >
      <Letters
        letters={alphabet}
        current={current}
        className={styles.letters}
        isDisabled={(letter) => !props.letters.includes(letter)}
        onSelect={goToLetter}
      />
    </div>
  );
}
