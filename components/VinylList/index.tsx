"use client";

import { Fragment, Suspense, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronsUp,
  GalleryHorizontalEnd,
  GalleryVerticalEnd,
  Shuffle,
} from "lucide-react";

import { useI18n } from "@/components/I18n";
import PageHeader from "@/components/PageHeader";
import SearchBox from "@/components/SearchBox";
import ShareLink from "@/components/ShareLink";
import Shelf from "@/components/Shelf";
import SortMenu, { type ListView } from "@/components/SortMenu";
import Skeleton from "@/components/Skeleton";

import {
  createVinylLink,
  getColorField,
  getLetter,
  getStatusField,
  groupByAcquisition,
  isInTransit,
  isPriority,
  PRIORITY,
  sortRecords,
} from "@/lib/utils";
import { pickRandom } from "@/lib/random";
import { Field, Instance, Want } from "@/lib/types";

import LetterIndex from "./components/LetterIndex";
import RecordCard, { RecordCardSkeleton } from "./components/RecordCard";
import RecordPanel from "./components/RecordPanel";
import useListQuery, {
  DEFAULT_QUERY,
  type ListQuery,
  searchFor,
  updateSort,
} from "./hooks/useListQuery";
import useListView, { useLetterGroups } from "./hooks/useListView";
import useOpenRecord, { recordKey } from "./hooks/useOpenRecord";
import searchRecords from "./search";

import styles from "./styles.module.css";

interface VinylListProps {
  list: Want[] | Instance[];
  customFields?: Field[];
  title: string;
  subtitle?: string;
  updatedAt?: string | null;
  story?: string;
  groupedAt?: number;
}

const GRID_GAP = 20;

function toggleShelfMode() {
  const root = document.documentElement;

  root.dataset.shelf = root.dataset.shelf === "crate" ? "row" : "crate";
}

function VinylListContent(props: VinylListProps & ListQuery) {
  const { t } = useI18n();
  const router = useRouter();
  const found = searchRecords(props.list, props.query);
  const statusField = getStatusField(props.customFields ?? []);
  const colorField = getColorField(props.customFields ?? []);
  const playable = found.filter((item) => !isInTransit(item, statusField));
  const isWishlist = props.list.length > 0 && !("instance_id" in props.list[0]);
  const sorted = sortRecords(found, props.sortField, props.sortOrder);
  const [view, setView] = useListView();
  const [isGrouped, setIsGrouped] = useLetterGroups();
  const sortField = props.groupedAt === undefined ? props.sortField : "date";
  const sections: {
    title?: string;
    letter?: string;
    isPriority?: boolean;
    records: (Want | Instance)[];
  }[] =
    props.groupedAt !== undefined
      ? groupByAcquisition(found, new Date(props.groupedAt), t)
      : isWishlist && sorted.some(isPriority)
        ? [
            {
              title: t.priorities,
              isPriority: true,
              records: sorted.filter(isPriority),
            },
            ...groupByLetter(sorted.filter((item) => !isPriority(item))),
          ].filter((section) => section.records.length > 0)
        : groupByLetter(sorted);
  const letters = [...new Set(sorted.flatMap((item) => getMark(item) ?? []))];
  const listRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(1);
  const record = useOpenRecord(found);

  function getMark(item: Want | Instance) {
    return isWishlist && isPriority(item)
      ? PRIORITY
      : getLetter(item, sortField);
  }

  function groupByLetter(records: (Want | Instance)[]) {
    if (!isGrouped) return [{ records }];

    return [...Map.groupBy(records, getMark)].map(([letter, group]) => ({
      title: letter,
      letter,
      records: group,
    }));
  }

  function changeView(next: ListView) {
    setView(next);
    if (next !== "shelf" && record.listPath === "/collection/shelf") {
      router.push(`/collection${window.location.search}`);
    }
  }

  useEffect(() => {
    const element = listRef.current;
    if (!element) return;

    const observer = new ResizeObserver(() => {
      const grid = element.querySelector("ul");
      if (grid) {
        setColumns(
          getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        );
      }
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [view]);

  function renderPanel(item: Want | Instance, notch: string) {
    return (
      <RecordPanel
        key="panel"
        ref={record.panelRef}
        record={item}
        customFields={props.customFields}
        tracklist={record.tracklist}
        notch={notch}
        onClose={record.close}
      />
    );
  }

  function renderRecords(records: (Want | Instance)[]) {
    const openIndex = records.findIndex(
      (item) => recordKey(item) === record.openKey,
    );
    const panelAfter =
      openIndex < 0
        ? -1
        : Math.min(
            records.length - 1,
            (Math.floor(openIndex / columns) + 1) * columns - 1,
          );
    const column = openIndex % columns;
    const notch =
      view === "list"
        ? "28px"
        : `calc((100% - ${(columns - 1) * GRID_GAP}px) / ${columns} * ${column + 0.5} + ${column * GRID_GAP}px)`;

    return (
      <ul className={styles.list}>
        {records.flatMap((item, index) => [
          <RecordCard
            key={recordKey(item)}
            record={item}
            statusField={statusField}
            colorField={colorField}
            recordKey={recordKey(item)}
            letter={getMark(item) ?? ""}
            isOpen={index === openIndex}
            onToggle={(event) => record.toggle(event, item)}
            onSearchArtist={(artist) => searchFor(artist, record.listPath)}
          />,
          index === panelAfter && renderPanel(records[openIndex], notch),
        ])}
      </ul>
    );
  }

  return (
    <section
      className={`${styles.container} ${view === "shelf" ? styles.shelf : ""}`}
    >
      <PageHeader
        title={props.title}
        subtitle={props.subtitle}
        updatedAt={props.updatedAt}
        share={
          props.story && (
            <ShareLink
              href={props.story}
              title={t.share}
              label={`${t.share}: ${props.title}`}
            />
          )
        }
      >
        <div className={styles.tools}>
          {view === "shelf" && (
            <button
              type="button"
              className={styles.tool}
              aria-label={t.shelfMode}
              title={t.shelfMode}
              onClick={toggleShelfMode}
            >
              <GalleryVerticalEnd aria-hidden className={styles.toCrate} />
              <GalleryHorizontalEnd aria-hidden className={styles.toRow} />
            </button>
          )}
          <button
            type="button"
            className={styles.tool}
            aria-label={t.random}
            title={t.random}
            disabled={playable.length === 0}
            onClick={() => router.push(createVinylLink(pickRandom(playable)))}
          >
            <Shuffle aria-hidden />
          </button>
          <SortMenu
            field={props.sortField}
            order={props.sortOrder}
            dateLabel={isWishlist ? t.addedDate : t.acquiredDate}
            onChange={props.groupedAt === undefined ? updateSort : undefined}
            view={view}
            onViewChange={changeView}
            isGrouped={isGrouped}
            onGroupChange={
              view !== "shelf" && letters.length > 1 ? setIsGrouped : undefined
            }
          />
        </div>
        <SearchBox
          placeholder={t.searchIn(props.title)}
          pathname={record.listPath}
        />
      </PageHeader>

      {found.length === 0 && (
        <p className={styles.empty}>
          {props.query !== "" ? t.noResultsFor(props.query) : t.noResults}
        </p>
      )}

      {view === "shelf" ? (
        found.length > 0 && (
          <>
            <Shelf
              key={`${props.query} ${props.sortField} ${props.sortOrder}`}
              records={sections.flatMap((section) => section.records)}
              sortField={sortField}
              openKey={record.openKey}
              onToggle={record.toggle}
            />
            {record.open && (
              <ul className={styles.list}>{renderPanel(record.open, "50%")}</ul>
            )}
          </>
        )
      ) : (
        <div ref={listRef} className={styles.sections}>
          {letters.length > 1 && (
            <LetterIndex letters={letters} order={props.sortOrder} />
          )}
          {sections.map((section, index) => (
            <Fragment key={section.title ?? "all"}>
              {!section.title && index > 0 && <hr className={styles.divider} />}
              {section.title && (
                <h2
                  className={styles.sectionTitle}
                  data-letter={section.letter}
                >
                  {section.isPriority && <ChevronsUp aria-hidden />}
                  {section.title}
                  {(section.isPriority || section.letter) && (
                    <span className={styles.counter}>
                      {section.records.length}
                    </span>
                  )}
                </h2>
              )}
              {renderRecords(section.records)}
            </Fragment>
          ))}
        </div>
      )}
    </section>
  );
}

function VinylListWithQuery(props: VinylListProps) {
  const query = useListQuery();

  return <VinylListContent {...props} {...query} />;
}

export default function VinylList(props: VinylListProps) {
  return (
    <Suspense fallback={<VinylListContent {...props} {...DEFAULT_QUERY} />}>
      <VinylListWithQuery {...props} />
    </Suspense>
  );
}

export function VinylListSkeleton() {
  const { t } = useI18n();

  return (
    <section
      className={styles.container}
      role="status"
      aria-label={t.loadingRecords}
    >
      <PageHeader
        title={<Skeleton className={styles.titleSkeleton} />}
        subtitle={<Skeleton className={styles.subtitleSkeleton} />}
      >
        <Skeleton className={styles.searchSkeleton} />
      </PageHeader>
      <ul className={styles.list}>
        {Array.from({ length: 12 }, (_, index) => (
          <RecordCardSkeleton key={index} />
        ))}
      </ul>
    </section>
  );
}
