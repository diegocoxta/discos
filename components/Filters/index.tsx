"use client";

import Link, { useLinkStatus } from "next/link";
import {
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  Clock,
  Disc3,
  Folder as FolderIcon,
  Globe,
  Heart,
  LoaderCircle,
  MicVocal,
} from "lucide-react";

import { Folder } from "@/lib/types";
import { getCustomFolders, SidebarItem } from "@/lib/utils";

import GuitarsIcon from "./GuitarsIcon";
import styles from "./styles.module.css";

type Icon = React.ComponentType<{ className?: string }>;

// The sheet that holds them on phones (see components/Library).
export const FILTERS_SHEET_ID = "filtros";

interface FiltersProps {
  folders: Folder[];
  // The page being shown, as a path ("/" or "/folder/ID"). It comes from the
  // page: deriving it from usePathname left "Na coleção" unselected in
  // the prerendered home page.
  current?: string;
  // Artists, genres, release and acquisition years.
  groups: {
    artists: SidebarItem[];
    styles: SidebarItem[];
    released: SidebarItem[];
    years: SidebarItem[];
  };
  wishlistCount?: number;
}

type Item = {
  href: string;
  name: string;
  count?: number;
  icon?: Icon;
};

function renderCounter(count: number) {
  if (count > 999) return "1K+";
  return count.toString();
}

// A row's count, which turns into a spinner while its page loads. Pages
// already prefetched open without it.
function Counter(props: { count?: number }) {
  const { pending } = useLinkStatus();

  if (pending) {
    return <LoaderCircle aria-hidden className={styles.spinner} />;
  }

  if (props.count === undefined) return null;

  return <span className={styles.counter}>{renderCounter(props.count)}</span>;
}

// The Library of the Music app: the Mac sidebar from 768px, and on phones the
// rows of the Library tab, in a sheet opened from the page's top bar.
export default function Filters(props: FiltersProps) {
  const all = props.folders?.find(
    (folder) => folder.name.toLowerCase() === "all",
  );

  const allRecords: Item = {
    href: "/",
    name: "Todos",
    count: all?.count,
    icon: Disc3,
  };

  const recent: Item = {
    href: "/recentes",
    name: "Adicionados recentemente",
    icon: Clock,
  };

  const map: Item = { href: "/mapa", name: "Mapa", icon: Globe };

  // The wishlist and the folders made in Discogs.
  const lists: Item[] = [
    {
      href: "/wishlist",
      name: "Lista de desejos",
      count: props.wishlistCount,
      icon: Heart,
    },
    ...getCustomFolders(props.folders).map((folder) => ({
      href: `/folder/${folder.id}`,
      name: folder.name,
      count: folder.count,
      icon: FolderIcon,
    })),
  ];

  function renderItem(item: Item) {
    const active = props.current === item.href;

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          className={`${styles.item} ${active ? styles.active : ""}`}
          aria-current={active ? "page" : undefined}
        >
          {item.icon && <item.icon className={styles.icon} />}
          <span className={styles.name}>{item.name}</span>
          <Counter count={item.count} />
          <ChevronRight aria-hidden className={styles.trailing} />
        </Link>
      </li>
    );
  }

  // Shown like the playlist folders of the Music sidebar: a row with a
  // disclosure arrow that opens its items below it.
  const groups = [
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
  ].filter((group) => group.items.length > 0);

  // Sections work like the Library and Playlists of the Music sidebar: they
  // start open and collapse from their header.
  const sections = [
    {
      title: "Coleção",
      content: (
        <>
          {renderItem(allRecords)}
          {renderItem(recent)}
          {renderItem(map)}
          {groups.map((group) => (
            <li key={group.title}>
              <details
                className={styles.group}
                // A group opens by itself when the page shows one of its
                // items.
                open={group.items.some((item) => item.href === props.current)}
              >
                <summary className={styles.item}>
                  <ChevronRight aria-hidden className={styles.disclosure} />
                  <group.icon className={styles.icon} />
                  <span className={styles.name}>{group.title}</span>
                  <ChevronRight aria-hidden className={styles.trailing} />
                </summary>
                <ul className={`${styles.list} ${styles.children}`}>
                  {group.items.map(renderItem)}
                </ul>
              </details>
            </li>
          ))}
        </>
      ),
    },
    { title: "Listas", content: lists.map(renderItem) },
  ];

  return (
    <nav className={styles.container} aria-label="Navegação">
      {sections.map((section) => (
        <details key={section.title} className={styles.section} open>
          <summary className={styles.title}>
            {section.title}
            <ChevronRight aria-hidden className={styles.chevron} />
          </summary>
          <ul className={styles.list}>{section.content}</ul>
        </details>
      ))}
    </nav>
  );
}
