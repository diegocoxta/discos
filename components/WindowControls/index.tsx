"use client";

import {
  Maximize2,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
} from "lucide-react";

import styles from "./styles.module.css";

// The theme, sidebar and layout state live as data attributes on <html>, set
// before the first paint by the script in app/layout.tsx, so the icons are
// swapped with CSS and no state has to be hydrated.
export function savePreference(key: string, value: string | null) {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Private browsing can block storage; the choice then lasts the visit.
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

function toggleSidebar() {
  const root = document.documentElement;

  if (root.dataset.sidebar === "hidden") {
    delete root.dataset.sidebar;
    savePreference("sidebar", null);
  } else {
    root.dataset.sidebar = "hidden";
    savePreference("sidebar", "hidden");
  }
}

export function ThemeButton(props: { className?: string }) {
  return (
    <button
      type="button"
      className={props.className ?? styles.button}
      onClick={toggleTheme}
      aria-label="Alternar entre tema claro e escuro"
      title="Alternar entre tema claro e escuro"
    >
      <Moon aria-hidden className={styles.whenLight} />
      <Sun aria-hidden className={styles.whenDark} />
    </button>
  );
}

// The top row of the desktop sidebar, where the Music app has the window
// buttons. With the sidebar hidden, only its toggle stays, over the page.
export default function WindowControls() {
  return (
    <div className={styles.container}>
      <button
        type="button"
        className={styles.button}
        onClick={toggleSidebar}
        aria-label="Mostrar ou ocultar a barra lateral"
        title="Mostrar ou ocultar a barra lateral"
      >
        <PanelLeftClose aria-hidden className={styles.whenSidebarShown} />
        <PanelLeftOpen aria-hidden className={styles.whenSidebarHidden} />
      </button>
      <span className={styles.spacer} />
      <ThemeButton className={`${styles.button} ${styles.extra}`} />
      <button
        type="button"
        className={`${styles.button} ${styles.extra}`}
        onClick={toggleLayout}
        aria-label="Alternar entre janela centralizada e largura total"
        title="Alternar entre janela centralizada e largura total"
      >
        <Maximize2 aria-hidden className={styles.whenContained} />
        <Minimize2 aria-hidden className={styles.whenFull} />
      </button>
    </div>
  );
}
