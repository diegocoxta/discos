"use client";

import { X } from "lucide-react";

import styles from "./styles.module.css";

interface SheetProps {
  // Buttons open it with popoverTarget={id}.
  id: string;
  label: string;
}

// On phones a sheet that slides up from the bottom, as in the Music app on
// iOS. From 768px its content is shown in place, as if it weren't there.
export default function Sheet(props: React.PropsWithChildren<SheetProps>) {
  return (
    <div
      id={props.id}
      popover="auto"
      className={styles.sheet}
      aria-label={props.label}
      onClick={(event) => {
        // Links navigate without reloading the page, which would keep the
        // sheet open over the new one.
        if ((event.target as Element).closest("a")) {
          event.currentTarget.hidePopover();
        }
      }}
    >
      <div className={styles.header}>
        <button
          type="button"
          className={styles.close}
          popoverTarget={props.id}
          popoverTargetAction="hide"
          aria-label="Fechar"
        >
          <X aria-hidden />
        </button>
      </div>
      {props.children}
    </div>
  );
}
