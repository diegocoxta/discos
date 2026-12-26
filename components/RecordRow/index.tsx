"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useI18n } from "@/components/I18n";
import { SEARCH_PARAM } from "@/components/SearchBox";
import RecordCard from "@/components/VinylList/components/RecordCard";
import RecordPanel from "@/components/VinylList/components/RecordPanel";
import useOpenRecord, {
  recordKey,
} from "@/components/VinylList/hooks/useOpenRecord";

import { Field, Instance, Want } from "@/lib/types";
import { getColorField, getStatusField } from "@/lib/utils";

import styles from "./styles.module.css";

interface RecordRowProps {
  title: string;
  href: string;
  records: (Want | Instance)[];
  customFields?: Field[];
}

function placeNotch(list: HTMLElement) {
  const cover = list.querySelector('[aria-expanded="true"]')?.parentElement;
  if (!cover) return;

  const { left, width } = cover.getBoundingClientRect();
  const row = list.parentElement!;
  const center = left + width / 2 - row.getBoundingClientRect().left;

  row.style.setProperty("--notch", `${center}px`);
}

export default function RecordRow(props: RecordRowProps) {
  const router = useRouter();
  const { t } = useI18n();
  const { panelRef, ...record } = useOpenRecord(props.records);
  const statusField = getStatusField(props.customFields ?? []);
  const colorField = getColorField(props.customFields ?? []);
  const listRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  function update(list: HTMLElement) {
    placeNotch(list);
    setAtStart(list.scrollLeft <= 1);
    setAtEnd(list.scrollLeft + list.clientWidth >= list.scrollWidth - 1);
  }

  function scroll(direction: 1 | -1) {
    const list = listRef.current;

    list?.scrollBy({
      left: direction * list.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const observer = new ResizeObserver(() => update(list));
    observer.observe(list);

    return () => observer.disconnect();
  }, [record.openKey]);

  if (props.records.length === 0) return null;

  return (
    <section className={styles.container}>
      <h2 className={styles.title}>
        <Link href={props.href} className={styles.link}>
          {props.title}
          <ChevronRight aria-hidden />
        </Link>
      </h2>
      <div className={styles.row}>
        <ul
          ref={listRef}
          className={styles.list}
          data-row
          onScroll={(event) => update(event.currentTarget)}
        >
          {props.records.map((item) => (
            <RecordCard
              key={recordKey(item)}
              record={item}
              statusField={statusField}
              colorField={colorField}
              recordKey={recordKey(item)}
              isOpen={recordKey(item) === record.openKey}
              onToggle={(event) => record.toggle(event, item)}
              onSearchArtist={(artist) =>
                router.push(
                  `${props.href}?${new URLSearchParams({ [SEARCH_PARAM]: artist })}`,
                )
              }
            />
          ))}
        </ul>
        <button
          type="button"
          className={`${styles.arrow} ${styles.previous}`}
          aria-label={t.previous}
          disabled={atStart}
          onClick={() => scroll(-1)}
        >
          <ChevronLeft aria-hidden />
        </button>
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          aria-label={t.next}
          disabled={atEnd}
          onClick={() => scroll(1)}
        >
          <ChevronRight aria-hidden />
        </button>
      </div>
      {record.open && (
        <ul className={styles.panel}>
          <RecordPanel
            ref={panelRef}
            record={record.open}
            customFields={props.customFields}
            tracklist={record.tracklist}
            notch="clamp(24px, var(--notch, 50%), 100% - 24px)"
            onClose={record.close}
          />
        </ul>
      )}
    </section>
  );
}
