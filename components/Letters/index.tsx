"use client";

import { useI18n } from "@/components/I18n";

import styles from "./styles.module.css";

interface LettersProps {
  letters: string[];
  current?: string;
  className: string;
  isDisabled: (letter: string) => boolean;
  onSelect: (letter: string) => void;
}

export default function Letters(props: LettersProps) {
  const { t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.goToLetter}
      className={`${styles.letters} ${props.className}`}
    >
      {props.letters.map((letter) => (
        <button
          key={letter}
          type="button"
          className={styles.letter}
          disabled={props.isDisabled(letter)}
          aria-current={letter === props.current || undefined}
          onClick={() => props.onSelect(letter)}
        >
          {letter}
        </button>
      ))}
    </div>
  );
}
