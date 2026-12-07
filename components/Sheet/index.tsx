"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import { useI18n, useLocalPathname } from "@/components/I18n";

import styles from "./styles.module.css";

interface SheetProps {
  // Buttons open it with popoverTarget={id}.
  id: string;
  label: string;
}

// On phones a sheet that slides up from the bottom, as in the Music app on
// iOS. From 768px its content is shown in place, as if it weren't there.
export default function Sheet(props: React.PropsWithChildren<SheetProps>) {
  const pathname = useLocalPathname();
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);

  // Closes once a link inside has opened its page, so the row shows that it
  // is loading until then.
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

        // The page shown doesn't change, so the effect above won't run.
        if (link && new URL(link.href).pathname === pathname) {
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
          aria-label={t.close}
        >
          <X aria-hidden />
        </button>
      </div>
      {props.children}
    </div>
  );
}
