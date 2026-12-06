"use client";

import { useId } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  Disc3,
  Folder as FolderIcon,
  MicVocal,
} from "lucide-react";

import { Folder } from "@/lib/types";
import { getCustomFolders, SidebarItem } from "@/lib/utils";

import GuitarsIcon from "./GuitarsIcon";
import styles from "./styles.module.css";

type Icon = React.ComponentType<{ className?: string }>;

interface FiltersProps {
  folders: Folder[];
  // The list being shown, as a path ("/" or "/folder/ID"). It comes from the
  // page: deriving it from usePathname left "Todos os discos" unselected in
  // the prerendered home page.
  current?: string;
  // Artists, genres, release and acquisition years, shown below the lists
  // on desktop.
  groups?: {
    artists: SidebarItem[];
    styles: SidebarItem[];
    released: SidebarItem[];
    years: SidebarItem[];
  };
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

  const customFolders = getCustomFolders(props.folders);
  const items = customFolders.length
    ? [
        {
          href: "/",
          name: "Todos os discos",
          count: all?.count,
          icon: Disc3,
        },
        ...customFolders.map((folder) => ({
          href: `/folder/${folder.id}`,
          name: folder.name,
          count: folder.count,
          icon: FolderIcon,
        })),
      ]
    : [];

  // Icons only show on desktop, like the Apple Music sidebar.
  function renderList(
    list: { href: string; name: string; count?: number; icon?: Icon }[],
    sectionIcon?: Icon,
  ) {
    return (
      <ul className={styles.list}>
        {list.map((item) => {
          const active = props.current === item.href;
          const ItemIcon = item.icon ?? sectionIcon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`${styles.item} ${active ? styles.active : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {ItemIcon && <ItemIcon className={styles.icon} />}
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
    );
  }

  if (!props.groups) {
    if (!items.length) return null;

    return (
      <nav className={styles.container} aria-labelledby={titleId}>
        <h2 id={titleId} className={styles.title}>
          Listas
        </h2>
        {renderList(items)}
      </nav>
    );
  }

  const sections = [
    { title: "Listas", items, open: true },
    { title: "Artistas", items: props.groups.artists, icon: MicVocal },
    { title: "Gêneros", items: props.groups.styles, icon: GuitarsIcon },
    {
      title: "Ano de lançamento",
      items: props.groups.released,
      icon: CalendarDays,
    },
    {
      title: "Ano de aquisição",
      items: props.groups.years,
      icon: CalendarPlus,
    },
  ].filter((section) => section.items.length > 0);

  return (
    <nav className={styles.container} aria-label="Filtros">
      {sections.map((section) => (
        <details
          key={section.title}
          className={styles.section}
          // A section opens by itself when the page shows one of its items.
          open={
            section.open ||
            section.items.some((item) => item.href === props.current)
          }
        >
          <summary className={styles.title}>
            {section.title}
            <ChevronRight aria-hidden className={styles.chevron} />
          </summary>
          {renderList(section.items, section.icon)}
        </details>
      ))}
    </nav>
  );
}
