"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";

import { useI18n } from "@/components/I18n";

import { LOCALE_COOKIE, LOCALES, type Locale } from "@/lib/i18n/config";

import styles from "./styles.module.css";

const NAMES: Record<Locale, string> = {
  en: "English",
  pt: "Português",
  es: "Español",
};

function pick(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  window.location.reload();
}

interface LanguagePickerProps {
  className: string;
  align?: "start" | "end";
}

export default function LanguagePicker(props: LanguagePickerProps) {
  const { locale, t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={styles.container} ref={containerRef}>
      <button
        type="button"
        className={props.className}
        aria-label={t.language}
        title={t.language}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Languages aria-hidden />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={t.language}
          className={`${styles.menu} ${props.align === "start" ? styles.start : ""}`}
        >
          {LOCALES.map((item) => (
            <button
              key={item}
              type="button"
              role="menuitemradio"
              lang={item}
              aria-checked={item === locale}
              className={styles.item}
              onClick={() => (item === locale ? setIsOpen(false) : pick(item))}
            >
              <span className={styles.check}>
                {item === locale && <Check aria-hidden />}
              </span>
              {NAMES[item]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
