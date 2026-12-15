"use client";

import { Fragment, Suspense, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";

import { useI18n } from "@/components/I18n";
import PageHeader from "@/components/PageHeader";
import SearchBox from "@/components/SearchBox";
import ShareLink from "@/components/ShareLink";
import SortMenu from "@/components/SortMenu";
import Skeleton from "@/components/Skeleton";

import {
  createVinylLink,
  getStatusField,
  groupByAcquisition,
  isInTransit,
  sortRecords,
} from "@/lib/utils";
import { Field, Instance, Want } from "@/lib/types";

import RecordCard, {
  RecordCardSkeleton,
  STATUS_ICONS,
} from "./components/RecordCard";
import RecordPanel from "./components/RecordPanel";
import useListQuery, {
  DEFAULT_QUERY,
  type ListQuery,
  searchFor,
  updateSort,
} from "./hooks/useListQuery";
import useListView from "./hooks/useListView";
import useOpenRecord, { recordKey } from "./hooks/useOpenRecord";
import searchRecords from "./search";

import styles from "./styles.module.css";

interface VinylListProps {
  list: Want[] | Instance[];
  customFields?: Field[];
  title: string;
  subtitle?: string;
  story?: string;
  groupedAt?: number;
  banner?: React.ReactNode;
}

const GRID_GAP = 20;

function pickRandom<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function VinylListContent(props: VinylListProps & ListQuery) {
  const { t } = useI18n();
  const router = useRouter();
  const found = searchRecords(props.list, props.query);
  const statusField = getStatusField(props.customFields ?? []);
  const playable = found.filter((item) => !isInTransit(item, statusField));
  const sections: {
    title?: string;
    status?: string;
    description?: string;
    records: (Want | Instance)[];
  }[] =
    props.groupedAt === undefined
      ? [{ records: sortRecords(found, props.sortField, props.sortOrder) }]
      : groupByAcquisition(found, new Date(props.groupedAt), t, statusField);
  const isWishlist = props.list.length > 0 && !("instance_id" in props.list[0]);
  const listRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useListView();
  const [columns, setColumns] = useState(1);
  const record = useOpenRecord(found);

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
            recordKey={recordKey(item)}
            isOpen={index === openIndex}
            onToggle={(event) => record.toggle(event, item)}
            onSearchArtist={(artist) => searchFor(artist, record.listPath)}
          />,
          index === panelAfter && (
            <RecordPanel
              key="panel"
              ref={record.panelRef}
              record={records[openIndex]}
              customFields={props.customFields}
              tracklist={record.tracklist}
              notch={notch}
              onClose={record.close}
            />
          ),
        ])}
      </ul>
    );
  }

  return (
    <section>
      <PageHeader
        title={props.title}
        subtitle={props.subtitle}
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
          <button
            type="button"
            className={styles.shuffle}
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
            onViewChange={setView}
          />
        </div>
        <SearchBox
          placeholder={t.searchIn(props.title)}
          pathname={record.listPath}
        />
      </PageHeader>

      {props.query === "" && props.banner}

      {found.length === 0 && (
        <p className={styles.empty}>
          {props.query !== "" ? t.noResultsFor(props.query) : t.noResults}
        </p>
      )}

      <div ref={listRef}>
        {sections.map((section) => (
          <Fragment key={section.title ?? "all"}>
            {section.title && (
              <h2 className={styles.sectionTitle}>
                {section.status && STATUS_ICONS[section.status]}
                {section.title}
              </h2>
            )}
            {section.description && (
              <p className={styles.sectionDescription}>{section.description}</p>
            )}
            {renderRecords(section.records)}
          </Fragment>
        ))}
      </div>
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
    <section role="status" aria-label={t.loadingRecords}>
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
