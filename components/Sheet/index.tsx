"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import { useI18n, useLocalPathname } from "@/components/I18n";

import useDragToClose from "./hooks/useDragToClose";
import styles from "./styles.module.css";

interface SheetProps {
  id: string;
  label: string;
  actions?: React.ReactNode;
}

export default function Sheet(props: React.PropsWithChildren<SheetProps>) {
  const pathname = useLocalPathname();
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);

  useDragToClose(ref);

  useEffect(() => {
    ref.current?.hidePopover();
  }, [pathname]);

  return (
    <div
      ref={ref}
      id={props.id}
      popover="auto"
      className={styles.sheet}
      aria-label={props.label}
      onClick={(event) => {
        const link = (event.target as Element).closest("a");

        if (link && new URL(link.href).pathname === pathname) {
          event.currentTarget.hidePopover();
        }
      }}
    >
      <div className={styles.grabber} aria-hidden />
      <div className={styles.header}>
        {props.actions}
        <button
          type="button"
          className={styles.close}
          popoverTarget={props.id}
          popoverTargetAction="hide"
          aria-label={t.close}
        >
          <X aria-hidden />
        </button>
      </div>
      {props.children}
    </div>
  );
}
