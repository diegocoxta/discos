"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ListFilter } from "lucide-react";

import { SortField, SortOrder } from "@/lib/utils";

import styles from "./styles.module.css";

export type ListView = "grid" | "list";

interface SortMenuProps {
  field: SortField;
  order: SortOrder;
  dateLabel: string;
  // Without it the menu only switches the view, for lists in a fixed order.
  onChange?: (field: SortField, order: SortOrder) => void;
  view: ListView;
  onViewChange: (view: ListView) => void;
}

export default function SortMenu(props: SortMenuProps) {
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
    { value: "artist", label: "Artista" },
    { value: "title", label: "Título" },
    { value: "year", label: "Ano" },
    { value: "genre", label: "Gênero" },
    { value: "date", label: props.dateLabel },
  ];

  const onChange = props.onChange;
  const views: { value: ListView; label: string }[] = [
    { value: "grid", label: "Grade" },
    { value: "list", label: "Lista" },
  ];

  const orders: { value: SortOrder; label: string }[] = [
    { value: "asc", label: "Crescente" },
    { value: "desc", label: "Decrescente" },
  ];

  function renderItem(label: string, checked: boolean, onSelect: () => void) {
    return (
      <button
        key={label}
        type="button"
        role="menuitemradio"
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
        aria-label="Ver e ordenar"
        title="Ver e ordenar"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <ListFilter aria-hidden />
      </button>

      {isOpen && (
        <div role="menu" aria-label="Ver e ordenar" className={styles.menu}>
          <p className={styles.label}>Ver como</p>
          {views.map((item) =>
            renderItem(item.label, props.view === item.value, () =>
              props.onViewChange(item.value),
            ),
          )}
          {onChange && (
            <>
              <div className={styles.divider} role="separator" />
              <p className={styles.label}>Ordenar por</p>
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
