"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Fuse from "fuse.js";

import { SEARCH_PARAM } from "@/components/Header";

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

function VinylListContent(props: VinylListProps & { query: string }) {
  const list = search(props.list, props.query);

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

      <ul className={styles.list}>
        {list.map((record) => {
          const isCollection = "instance_id" in record;
          const artist = cleanName(record.basic_information.artists[0].name);

          return (
            <li
              key={isCollection ? record.instance_id : record.id}
              className={styles.item}
            >
              <Link href={createVinylLink(record)} className={styles.link}>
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
            </li>
          );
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
