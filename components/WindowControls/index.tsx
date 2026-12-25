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

function toggleLayout() {
  const root = document.documentElement;

  if (root.dataset.layout === "full") {
    delete root.dataset.layout;
    savePreference("layout", null);
  } else {
    root.dataset.layout = "full";
    savePreference("layout", "full");
  }
}

function setSidebarHidden(isHidden: boolean) {
  const root = document.documentElement;

  if (isHidden) {
    root.dataset.sidebar = "hidden";
  } else {
    delete root.dataset.sidebar;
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
  const [isShelf] = useState(pathname === "/shelf");

  useLayoutEffect(() => {
    if (!isShelf) return;

    setSidebarHidden(true);
    return () => setSidebarHidden(readPreference("sidebar") === "hidden");
  }, [isShelf]);

  function toggleSidebar() {
    const isHidden = document.documentElement.dataset.sidebar !== "hidden";

    setSidebarHidden(isHidden);
    if (!isShelf) savePreference("sidebar", isHidden ? "hidden" : null);
  }

  return (
    <div className={styles.container}>
      <button
        type="button"
        className={styles.button}
        onClick={toggleSidebar}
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
        onClick={toggleLayout}
        aria-label={t.layout}
        title={t.layout}
      >
        <Maximize2 aria-hidden className={styles.whenContained} />
        <Minimize2 aria-hidden className={styles.whenFull} />
      </button>
    </div>
  );
}
