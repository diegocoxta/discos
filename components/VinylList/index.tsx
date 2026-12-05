"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Fuse from "fuse.js";
import { X } from "lucide-react";

import { SEARCH_PARAM } from "@/components/Header";
import VinylDetails from "@/components/VinylDetails";

import { getRecordDetails, type RecordDetails } from "@/lib/discogs";
import { cleanName, createVinylLink, formatDate } from "@/lib/utils";
import { Instance, Want } from "@/lib/types";

import styles from "./styles.module.css";

interface VinylListProps {
  list: Want[] | Instance[];
  title: string;
  subtitle?: string;
  // Shown under the title on phones, where the sidebar is hidden.
  lists?: React.ReactNode;
}

function search(
  list: (Want | Instance)[],
  searchQuery: string,
): (Want | Instance)[] {
  if (!searchQuery.trim()) return list;

  const fuse = new Fuse(list, {
    includeScore: true,
    threshold: 0.3,
    ignoreLocation: true,
    useExtendedSearch: true,
    keys: [
      { name: "basic_information.title", weight: 0.4 },
      { name: "basic_information.artists.name", weight: 0.3 },
      { name: "basic_information.genres", weight: 0.1 },
      { name: "basic_information.styles", weight: 0.1 },
      { name: "basic_information.year", weight: 0.1 },
    ],
  });

  const results = fuse.search(searchQuery);

  return results.map((result) => result.item);
}

function searchArtist(name: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(SEARCH_PARAM, name);
  window.history.replaceState(null, "", url);
}

const GRID_GAP = 20;
const WIDE_SCREEN = "(min-width: 768px)";

function recordKey(record: Want | Instance) {
  return "instance_id" in record
    ? `${record.id}/${record.instance_id}`
    : `${record.id}`;
}

function VinylListContent(props: VinylListProps & { query: string }) {
  const list = search(props.list, props.query);
  const listRef = useRef<HTMLUListElement>(null);
  const panelRef = useRef<HTMLLIElement>(null);
  const [columns, setColumns] = useState(1);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [details, setDetails] = useState<
    Record<string, RecordDetails | null>
  >({});

  useEffect(() => {
    const element = listRef.current;
    if (!element) return;

    // ResizeObserver also fires once when it starts observing.
    const observer = new ResizeObserver(() =>
      setColumns(
        getComputedStyle(element).gridTemplateColumns.split(" ").length,
      ),
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!openKey) return;

    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenKey(null);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openKey]);

  function toggle(
    event: React.MouseEvent<HTMLAnchorElement>,
    record: Want | Instance,
  ) {
    // Phones, new tabs and modified clicks keep following the link.
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !window.matchMedia(WIDE_SCREEN).matches
    ) {
      return;
    }

    event.preventDefault();

    const key = recordKey(record);

    if (openKey === key) {
      setOpenKey(null);
      return;
    }

    setOpenKey(key);

    if (!(key in details)) {
      getRecordDetails(
        String(record.id),
        "instance_id" in record ? String(record.instance_id) : undefined,
      ).then((result) =>
        setDetails((previous) => ({ ...previous, [key]: result })),
      );
    }
  }

  const openIndex = list.findIndex((record) => recordKey(record) === openKey);
  // The panel goes right after the last record of the clicked row.
  const panelAfter =
    openIndex < 0
      ? -1
      : Math.min(
          list.length - 1,
          (Math.floor(openIndex / columns) + 1) * columns - 1,
        );
  const column = openIndex % columns;
  const notch = `calc((100% - ${(columns - 1) * GRID_GAP}px) / ${columns} * ${column + 0.5} + ${column * GRID_GAP}px)`;

  function renderPanel() {
    const record = list[openIndex];
    const isCollection = "instance_id" in record;
    const loaded = openKey ? details[openKey] : undefined;

    return (
      <li key="panel" ref={panelRef} className={styles.panel}>
        <button
          type="button"
          className={styles.close}
          aria-label="Fechar"
          onClick={() => setOpenKey(null)}
        >
          <X aria-hidden />
        </button>
        {loaded ? (
          <VinylDetails
            {...loaded}
            showStores={!isCollection}
            notch={notch}
          />
        ) : (
          <div className={styles.loading}>
            <span className={styles.notch} style={{ left: notch }} />
            <p className={styles.loadingTitle}>
              {record.basic_information.title}
            </p>
            <p>
              {loaded === null ? (
                <>
                  Não foi possível carregar este disco.{" "}
                  <Link href={createVinylLink(record)}>Abrir a página</Link>
                </>
              ) : (
                "Carregando…"
              )}
            </p>
          </div>
        )}
      </li>
    );
  }

  return (
    <section>
      <header className={styles.heading}>
        <h1 className={styles.pageTitle}>{props.title}</h1>
        {props.subtitle && <p className={styles.subtitle}>{props.subtitle}</p>}
      </header>

      {props.lists && <div className={styles.lists}>{props.lists}</div>}

      {list.length === 0 && (
        <p className={styles.empty}>
          {props.query !== ""
            ? `Nenhum resultado para "${props.query}"`
            : "Nenhum resultado."}
        </p>
      )}

      <ul className={styles.list} ref={listRef}>
        {list.flatMap((record, index) => {
          const isCollection = "instance_id" in record;
          const artist = cleanName(record.basic_information.artists[0].name);
          const isOpen = index === openIndex;

          return [
            <li key={recordKey(record)} className={styles.item}>
              <Link
                href={createVinylLink(record)}
                className={`${styles.link} ${isOpen ? styles.selected : ""}`}
                onClick={(event) => toggle(event, record)}
                aria-expanded={isOpen}
              >
                <span className={styles.cover}>
                  {record.basic_information.cover_image && (
                    <Image
                      src={record.basic_information.cover_image}
                      alt={`Capa do disco ${record.basic_information.title}`}
                      width={300}
                      height={300}
                      sizes="(width < 768px) 50vw, 220px"
                    />
                  )}
                </span>
                <span className={styles.title}>
                  {record.basic_information.title}
                </span>
              </Link>
              <p className={styles.meta}>
                <button
                  type="button"
                  className={styles.artist}
                  onClick={() => searchArtist(artist)}
                  title={`Buscar por ${artist}`}
                >
                  {artist}
                </button>
                {isCollection && record.basic_information.year > 0 && (
                  <span className={styles.year}>
                    {record.basic_information.year}
                  </span>
                )}
              </p>
              <p className={styles.date}>
                {isCollection ? "Adquirido em" : "Na lista desde"}{" "}
                {formatDate(record.date_added)}
              </p>
            </li>,
            index === panelAfter && renderPanel(),
          ];
        })}
      </ul>
    </section>
  );
}

function VinylListWithParams(props: VinylListProps) {
  const searchParams = useSearchParams();

  return (
    <VinylListContent
      {...props}
      query={searchParams.get(SEARCH_PARAM) ?? ""}
    />
  );
}

export default function VinylList(props: VinylListProps) {
  return (
    <Suspense fallback={<VinylListContent {...props} query="" />}>
      <VinylListWithParams {...props} />
    </Suspense>
  );
}
