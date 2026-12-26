"use client";

import { useLayoutEffect, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
} from "lucide-react";

import { useI18n, useLocalPathname } from "@/components/I18n";
import LanguagePicker from "@/components/LanguagePicker";

import styles from "./styles.module.css";

export function savePreference(key: string, value: string | null) {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {}
}

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  savePreference("theme", next);
}

function applyPreference(key: "sidebar" | "layout", value: string | null) {
  const root = document.documentElement;

  if (value) {
    root.dataset[key] = value;
  } else {
    delete root.dataset[key];
  }
}

export function ThemeButton(props: { className?: string }) {
  const { t } = useI18n();

  return (
    <button
      type="button"
      className={props.className ?? styles.button}
      onClick={toggleTheme}
      aria-label={t.theme}
      title={t.theme}
    >
      <Moon aria-hidden className={styles.whenLight} />
      <Sun aria-hidden className={styles.whenDark} />
    </button>
  );
}

export default function WindowControls() {
  const { t } = useI18n();
  const pathname = useLocalPathname();
  const [isShelf] = useState(pathname === "/collection/shelf");

  useLayoutEffect(() => {
    if (!isShelf) return;

    applyPreference("sidebar", "hidden");
    applyPreference("layout", "full");
    return () => {
      applyPreference("sidebar", readPreference("sidebar"));
      applyPreference("layout", readPreference("layout"));
    };
  }, [isShelf]);

  function togglePreference(key: "sidebar" | "layout", value: string) {
    const next = document.documentElement.dataset[key] ? null : value;

    applyPreference(key, next);
    if (!isShelf) savePreference(key, next);
  }

  return (
    <div className={styles.container}>
      <button
        type="button"
        className={styles.button}
        onClick={() => togglePreference("sidebar", "hidden")}
        aria-label={t.sidebar}
        title={t.sidebar}
      >
        <PanelLeftClose aria-hidden className={styles.whenSidebarShown} />
        <PanelLeftOpen aria-hidden className={styles.whenSidebarHidden} />
      </button>
      <span className={styles.spacer} />
      <LanguagePicker
        className={`${styles.button} ${styles.extra}`}
        align="start"
      />
      <ThemeButton className={`${styles.button} ${styles.extra}`} />
      <button
        type="button"
        className={`${styles.button} ${styles.extra}`}
        onClick={() => togglePreference("layout", "full")}
        aria-label={t.layout}
        title={t.layout}
      >
        <Maximize2 aria-hidden className={styles.whenContained} />
        <Minimize2 aria-hidden className={styles.whenFull} />
      </button>
    </div>
  );
}
