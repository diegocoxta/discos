"use client";

import {
  Fragment,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Fuse from "fuse.js";
import { Shuffle, X } from "lucide-react";

import { SEARCH_PARAM, SearchBox } from "@/components/Header";
import { useI18n } from "@/components/I18n";
import SortMenu, { type ListView } from "@/components/SortMenu";
import Skeleton from "@/components/Skeleton";
import VinylDetails, { VinylDetailsSkeleton } from "@/components/VinylDetails";
import { savePreference } from "@/components/WindowControls";

import { getRecordDetails, type RecordDetails } from "@/lib/discogs";
import {
  cleanName,
  createVinylLink,
  groupByAcquisition,
  slug,
  SortField,
  SortOrder,
  sortRecords,
} from "@/lib/utils";
import { Instance, Want } from "@/lib/types";

import styles from "./styles.module.css";

interface VinylListProps {
  list: Want[] | Instance[];
  title: string;
  subtitle?: string;
  randomHref?: string;
  // Splits the list into sections by acquisition date, relative to this
  // time, instead of following the sort menu. It comes from the server, so
  // the page hydrates with the same sections it was rendered with.
  groupedAt?: number;
  // Shown between the toolbar and the records, except while searching.
  banner?: React.ReactNode;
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

// URL values are in Portuguese, like the rest of the site.
const SORT_PARAM = "ordenar";
const ORDER_PARAM = "ordem";
const SORT_FIELDS: Record<string, SortField> = {
  artista: "artist",
  titulo: "title",
  ano: "year",
  genero: "genre",
  data: "date",
};

function updateSort(field: SortField, order: SortOrder) {
  const url = new URL(window.location.href);
  const value = Object.keys(SORT_FIELDS).find(
    (key) => SORT_FIELDS[key] === field,
  );

  if (field === "artist") {
    url.searchParams.delete(SORT_PARAM);
  } else if (value) {
    url.searchParams.set(SORT_PARAM, value);
  }

  if (order === "asc") {
    url.searchParams.delete(ORDER_PARAM);
  } else {
    url.searchParams.set(ORDER_PARAM, order);
  }

  window.history.replaceState(null, "", url);
}

function searchArtist(name: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(SEARCH_PARAM, name);
  window.history.replaceState(null, "", url);
}

// Grid or list lives on <html> as data-view, set before the first paint by
// the script in app/[lang]/layout.tsx, and the CSS lays the records out from it, so
// a saved list never shows as a grid first.
const VIEW_EVENT = "viewchange";

function subscribeView(onChange: () => void) {
  window.addEventListener(VIEW_EVENT, onChange);
  return () => window.removeEventListener(VIEW_EVENT, onChange);
}

function getView(): ListView {
  return document.documentElement.dataset.view === "list" ? "list" : "grid";
}

function updateView(view: ListView) {
  const root = document.documentElement;

  if (view === "list") {
    root.dataset.view = "list";
    savePreference("view", "list");
  } else {
    delete root.dataset.view;
    savePreference("view", null);
  }

  window.dispatchEvent(new Event(VIEW_EVENT));
}

const GRID_GAP = 20;
const WIDE_SCREEN = "(min-width: 768px)";

function recordKey(record: Want | Instance) {
  return "instance_id" in record
    ? `${record.id}/${record.instance_id}`
    : `${record.id}`;
}

interface ContentProps extends VinylListProps {
  query: string;
  sortField: SortField;
  sortOrder: SortOrder;
}

function VinylListContent(props: ContentProps) {
  const { t } = useI18n();
  const found = search(props.list, props.query);
  const sections: { title?: string; records: (Want | Instance)[] }[] =
    props.groupedAt === undefined
      ? [
          {
            records: sortRecords(found, props.sortField, props.sortOrder),
          },
        ]
      : groupByAcquisition(found, new Date(props.groupedAt), t.list.sections);
  const isWishlist = props.list.length > 0 && !("instance_id" in props.list[0]);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLLIElement>(null);
  const view = useSyncExternalStore(
    subscribeView,
    getView,
    (): ListView => "grid",
  );
  const [columns, setColumns] = useState(1);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, RecordDetails | null>>(
    {},
  );

  useEffect(() => {
    const element = listRef.current;
    if (!element) return;

    // ResizeObserver also fires once when it starts observing.
    const observer = new ResizeObserver(() => {
      // Every section has the same columns; the first one may come and go
      // with the search.
      const grid = element.querySelector("ul");
      if (grid) {
        setColumns(
          getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        );
      }
    });
    observer.observe(element);

    return () => observer.disconnect();
    // The view changes the columns without resizing the list.
  }, [view]);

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

  function renderPanel(record: Want | Instance, notch: string) {
    const isCollection = "instance_id" in record;
    const loaded = openKey ? details[openKey] : undefined;

    return (
      <li key="panel" ref={panelRef} className={styles.panel}>
        <button
          type="button"
          className={styles.close}
          aria-label={t.close}
          onClick={() => setOpenKey(null)}
        >
          <X aria-hidden />
        </button>
        {loaded ? (
          <VinylDetails {...loaded} showStores={!isCollection} notch={notch} />
        ) : loaded === null ? (
          <div className={styles.loading}>
            <span className={styles.notch} style={{ left: notch }} />
            <p className={styles.loadingTitle}>
              {record.basic_information.title}
            </p>
            <p>
              {t.list.loadFailed}{" "}
              <Link href={createVinylLink(record)}>{t.list.openPage}</Link>
            </p>
          </div>
        ) : (
          <VinylDetailsSkeleton notch={notch} />
        )}
      </li>
    );
  }

  function renderRecords(records: (Want | Instance)[]) {
    const openIndex = records.findIndex(
      (record) => recordKey(record) === openKey,
    );
    // The panel goes right after the last record of the clicked row.
    const panelAfter =
      openIndex < 0
        ? -1
        : Math.min(
            records.length - 1,
            (Math.floor(openIndex / columns) + 1) * columns - 1,
          );
    const column = openIndex % columns;
    // In the list the notch points at the cover, 8px of row padding and half
    // of its 40px in.
    const notch =
      view === "list"
        ? "28px"
        : `calc((100% - ${(columns - 1) * GRID_GAP}px) / ${columns} * ${column + 0.5} + ${column * GRID_GAP}px)`;

    return (
      <ul className={styles.list}>
        {records.flatMap((record, index) => {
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
                      alt={t.list.cover(record.basic_information.title)}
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
                {/* Artist pages only list the collection, so a wishlist
                    artist searches the wishlist instead. */}
                {isCollection ? (
                  <Link
                    href={`/artist/${slug(artist)}`}
                    className={styles.artist}
                    title={t.list.artistRecords(artist)}
                  >
                    {artist}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={styles.artist}
                    onClick={() => searchArtist(artist)}
                    title={t.list.searchArtist(artist)}
                  >
                    {artist}
                  </button>
                )}
              </p>
              {record.basic_information.year > 0 && (
                <span className={styles.year}>
                  {record.basic_information.year}
                </span>
              )}
            </li>,
            index === panelAfter && renderPanel(records[openIndex], notch),
          ];
        })}
      </ul>
    );
  }

  return (
    <section>
      <header className={styles.toolbar} data-list-toolbar>
        <div className={styles.heading}>
          <h1 className={styles.pageTitle}>{props.title}</h1>
          {props.subtitle && (
            <p className={styles.subtitle}>{props.subtitle}</p>
          )}
        </div>
        <div className={styles.tools}>
          <Link
            href={props.randomHref ?? "/random"}
            // The random routes must never be prefetched (see AGENTS.md).
            prefetch={false}
            className={styles.shuffle}
            aria-label={t.list.random}
            title={t.list.random}
          >
            <Shuffle aria-hidden />
          </Link>
          <SortMenu
            field={props.sortField}
            order={props.sortOrder}
            dateLabel={isWishlist ? t.list.wishlistDate : t.list.acquiredDate}
            onChange={props.groupedAt === undefined ? updateSort : undefined}
            view={view}
            onViewChange={updateView}
          />
        </div>
        <SearchBox
          placeholder={t.search.list(props.title)}
          className={styles.search}
        />
      </header>

      {props.query === "" && props.banner}

      {found.length === 0 && (
        <p className={styles.empty}>
          {props.query !== ""
            ? t.list.noResultsFor(props.query)
            : t.list.noResults}
        </p>
      )}

      <div ref={listRef}>
        {sections.map((section) => (
          <Fragment key={section.title ?? "all"}>
            {section.title && (
              <h2 className={styles.sectionTitle}>{section.title}</h2>
            )}
            {renderRecords(section.records)}
          </Fragment>
        ))}
      </div>
    </section>
  );
}

function VinylListWithParams(props: VinylListProps) {
  const searchParams = useSearchParams();

  return (
    <VinylListContent
      {...props}
      query={searchParams.get(SEARCH_PARAM) ?? ""}
      sortField={SORT_FIELDS[searchParams.get(SORT_PARAM) ?? ""] ?? "artist"}
      sortOrder={searchParams.get(ORDER_PARAM) === "desc" ? "desc" : "asc"}
    />
  );
}

export default function VinylList(props: VinylListProps) {
  return (
    <Suspense
      fallback={
        <VinylListContent
          {...props}
          query=""
          sortField="artist"
          sortOrder="asc"
        />
      }
    >
      <VinylListWithParams {...props} />
    </Suspense>
  );
}

// Shown while a list page loads: its toolbar and a grid of covers, with
// placeholders where the text goes.
export function VinylListSkeleton() {
  const { t } = useI18n();

  return (
    <section role="status" aria-label={t.list.loading}>
      <div className={styles.toolbar} data-list-toolbar>
        <div className={styles.heading}>
          <Skeleton className={styles.titleSkeleton} />
          <Skeleton className={styles.subtitleSkeleton} />
        </div>
        <Skeleton className={styles.searchSkeleton} />
      </div>
      <ul className={styles.list}>
        {Array.from({ length: 12 }, (_, index) => (
          <li key={index} className={styles.item}>
            <Skeleton className={styles.coverSkeleton} />
            <Skeleton className={styles.textSkeleton} />
            <Skeleton className={`${styles.textSkeleton} ${styles.short}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}
