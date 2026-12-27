"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ListFilter } from "lucide-react";

import { useI18n } from "@/components/I18n";

import { SortField, SortOrder } from "@/lib/utils";

import styles from "./styles.module.css";

export type ListView = "grid" | "list" | "shelf";

interface SortMenuProps {
  field: SortField;
  order: SortOrder;
  dateLabel: string;
  onChange?: (field: SortField, order: SortOrder) => void;
  view: ListView;
  onViewChange: (view: ListView) => void;
  isGrouped: boolean;
  onGroupChange?: (isGrouped: boolean) => void;
}

export default function SortMenu(props: SortMenuProps) {
  const { t } = useI18n();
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

  const fields: { value: SortField; label: string }[] = [
    { value: "artist", label: t.artist },
    { value: "title", label: t.title },
    { value: "year", label: t.year },
    { value: "genre", label: t.genre },
    { value: "date", label: props.dateLabel },
  ];

  const { onChange, onGroupChange } = props;
  const views: { value: ListView; label: string }[] = [
    { value: "grid", label: t.grid },
    { value: "list", label: t.list },
    { value: "shelf", label: t.shelf },
  ];

  const orders: { value: SortOrder; label: string }[] = [
    { value: "asc", label: t.ascending },
    { value: "desc", label: t.descending },
  ];

  function renderItem(
    label: string,
    checked: boolean,
    onSelect: () => void,
    role = "menuitemradio",
  ) {
    return (
      <button
        key={label}
        type="button"
        role={role}
        aria-checked={checked}
        className={styles.item}
        onClick={onSelect}
      >
        <span className={styles.check}>{checked && <Check aria-hidden />}</span>
        {label}
      </button>
    );
  }

  return (
    <div className={styles.container} ref={containerRef}>
      <button
        type="button"
        className={`${styles.trigger} ${isOpen ? styles.open : ""}`}
        aria-label={t.viewAndSort}
        title={t.viewAndSort}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <ListFilter aria-hidden />
      </button>

      {isOpen && (
        <div role="menu" aria-label={t.viewAndSort} className={styles.menu}>
          <p className={styles.label}>{t.viewAs}</p>
          {views.map((item) =>
            renderItem(item.label, props.view === item.value, () =>
              props.onViewChange(item.value),
            ),
          )}
          {onGroupChange && (
            <>
              <div className={styles.divider} role="separator" />
              {renderItem(
                t.groupByLetter,
                props.isGrouped,
                () => onGroupChange(!props.isGrouped),
                "menuitemcheckbox",
              )}
            </>
          )}
          {onChange && (
            <>
              <div className={styles.divider} role="separator" />
              <p className={styles.label}>{t.sortBy}</p>
              {fields.map((item) =>
                renderItem(item.label, props.field === item.value, () =>
                  onChange(item.value, props.order),
                ),
              )}
              <div className={styles.divider} role="separator" />
              {orders.map((item) =>
                renderItem(item.label, props.order === item.value, () =>
                  onChange(props.field, item.value),
                ),
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
