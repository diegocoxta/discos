"use client";

import { useId } from "react";
import Link from "next/link";

import { Folder } from "@/lib/types";

import styles from "./styles.module.css";

interface FiltersProps {
  folders: Folder[];
  // The list being shown, as a path ("/" or "/folder/ID"). It comes from the
  // page: deriving it from usePathname left "Todos os discos" unselected in
  // the prerendered home page.
  current?: string;
}

function renderCounter(count: number) {
  if (count > 999) return "1K+";
  return count.toString();
}

export default function Filters(props: FiltersProps) {
  const titleId = useId();

  const all = props.folders?.find(
    (folder) => folder.name.toLowerCase() === "all",
  );

  const items = [
    { href: "/", name: "Todos os discos", count: all?.count },
    ...(props.folders ?? [])
      .filter(
        (folder) =>
          folder.count > 0 &&
          !["all", "uncategorized"].includes(folder.name.toLowerCase()),
      )
      .toSorted((a, b) => b.count - a.count)
      .map((folder) => ({
        href: `/folder/${folder.id}`,
        name: folder.name,
        count: folder.count,
      })),
  ];

  return (
    <nav className={styles.container} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        Listas
      </h2>
      <ul className={styles.list}>
        {items.map((item) => {
          const active = props.current === item.href;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`${styles.item} ${active ? styles.active : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <span className={styles.name}>{item.name}</span>
                {item.count !== undefined && (
                  <span className={styles.counter}>
                    {renderCounter(item.count)}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
