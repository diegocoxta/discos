"use client";

import { useId, useState } from "react";

import styles from "./styles.module.css";

interface TabsProps {
  label: string;
  tabs: { label: string; content: React.ReactNode }[];
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export default function Tabs(props: TabsProps) {
  const id = useId();
  const [current, setCurrent] = useState(0);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = STEPS[event.key];
    if (!step) return;

    const next = (current + step + props.tabs.length) % props.tabs.length;
    setCurrent(next);
    event.currentTarget
      .querySelectorAll<HTMLElement>('[role="tab"]')
      [next].focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-label={props.label}
        className={styles.tabs}
        onKeyDown={handleKeyDown}
      >
        {props.tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={index === current}
            tabIndex={index === current ? 0 : -1}
            className={styles.tab}
            onClick={() => setCurrent(index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {props.tabs.map((tab, index) => (
        <div
          key={tab.label}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== current}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
